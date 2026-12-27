import { getStorefrontApiClient, StorefrontApiError, toStorefrontApiError } from "@/config/storefrontApiClient";
import type {
  CreateReviewBody,
  CreateReviewResponse,
  ReviewSummaryResponse,
  ReviewsResponse,
} from "@/interfaces/services/reviews";
import { createIdempotencyKey } from "@/services/orders";

/** GET /reviews/summary — public, store-wide. */
export async function getReviewSummary(): Promise<ReviewSummaryResponse> {
  const response = await getStorefrontApiClient().get<ReviewSummaryResponse>("reviews/summary");
  if (!response.data?.review_summary || typeof response.data.review_summary.count !== "number") {
    throw new StorefrontApiError({ message: "تعذر قراءة ملخص التقييمات.", status: response.status, code: "invalid_reviews_response" });
  }
  return response.data;
}

/** GET /reviews — public; approved reviews, newest first. Read-only. */
export async function getLatestReviews(perPage = 3): Promise<ReviewsResponse> {
  const response = await getStorefrontApiClient().get<ReviewsResponse>("reviews", { params: { page: 1, per_page: perPage } });
  if (!Array.isArray(response.data?.reviews)) {
    throw new StorefrontApiError({ message: "تعذر قراءة التقييمات.", status: response.status, code: "invalid_reviews_response" });
  }
  return response.data;
}

/** GET /reviews — public, paginated (WEB-API §10.10): `rating` 1–5 filter, `per_page` max 50, newest first. */
export async function getReviews({
  page = 1,
  perPage = 10,
  rating,
}: {
  page?: number;
  perPage?: number;
  rating?: 1 | 2 | 3 | 4 | 5;
} = {}): Promise<ReviewsResponse> {
  const response = await getStorefrontApiClient().get<ReviewsResponse>("reviews", {
    params: { page, per_page: perPage, ...(rating ? { rating } : {}) },
  });
  if (!Array.isArray(response.data?.reviews) || typeof response.data.meta?.last_page !== "number") {
    throw new StorefrontApiError({ message: "تعذر قراءة التقييمات.", status: response.status, code: "invalid_reviews_response" });
  }
  return response.data;
}

export interface ReviewAttempt {
  readonly idempotencyKey: string;
  readonly bodyJson: string;
}

/** One key per «ابعت التقييم» press; reused only on network retries. */
export function createReviewAttempt(body: CreateReviewBody): ReviewAttempt {
  const text = body.text?.trim();
  const ratings = Object.fromEntries(
    Object.entries(body.ratings ?? {}).filter(([, value]) => value !== undefined),
  );
  return Object.freeze({
    idempotencyKey: createIdempotencyKey(),
    bodyJson: JSON.stringify({
      product_slug: body.product_slug,
      order_number: body.order_number,
      rating: body.rating,
      ...(text ? { text } : {}),
      recommend: body.recommend ?? true,
      ...(Object.keys(ratings).length > 0 ? { ratings } : {}),
    }),
  });
}

export type ReviewFailureKind =
  | "review_exists"
  | "review_not_allowed"
  | "feature_disabled"
  | "unauthenticated"
  | "validation"
  | "rate_limited"
  | "network"
  | "unknown";

export type ReviewResult =
  | { ok: true; review: CreateReviewResponse["review"] }
  | { ok: false; kind: ReviewFailureKind; message: string; reuseAttempt: boolean; retryAfterSeconds: number | null };

/** POST /reviews — customer only (bearer), optional Idempotency-Key (WEB-API §10.10). */
export async function sendReview(attempt: ReviewAttempt): Promise<CreateReviewResponse["review"]> {
  const response = await getStorefrontApiClient().post<unknown>("reviews", attempt.bodyJson, {
    headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.idempotencyKey },
    transformRequest: [(data: unknown) => data],
  });
  const data = response.data as Partial<CreateReviewResponse> | null;
  if (!data?.review || typeof data.review.id !== "number") {
    throw new StorefrontApiError({
      message: "تعذر قراءة التقييم الوارد من الخادم.",
      status: response.status,
      code: "invalid_review_response",
      responseBody: response.data,
    });
  }
  return data.review;
}

const reviewMessages: Record<ReviewFailureKind, string> = {
  review_exists: "قيّمت القطعة دي قبل كده.",
  review_not_allowed: "التقييم متاح بس للقطع اللي اتسلّمت في طلباتك.",
  feature_disabled: "التقييمات مش متاحة دلوقتي.",
  unauthenticated: "سجّل دخولك الأول علشان تكتب تقييم.",
  validation: "راجع التقييم وجرّب تاني.",
  rate_limited: "بعت تقييمات كتير في وقت قصير. استنى شوية وجرّب تاني.",
  network: "تعذر الاتصال بالخادم. اتأكد من الإنترنت وجرّب تاني.",
  unknown: "حصلت مشكلة. جرّب تاني.",
};

function classifyReviewError(raw: unknown): Extract<ReviewResult, { ok: false }> {
  const error = toStorefrontApiError(raw);
  const base = { ok: false as const, retryAfterSeconds: error.retryAfterSeconds };
  const fail = (kind: ReviewFailureKind, reuseAttempt = false, message = reviewMessages[kind]) => ({
    ...base,
    kind,
    message,
    reuseAttempt,
  });

  if (error.status === null || error.code === "retry_same_request" || error.code === "idempotency_request_in_progress") {
    return fail("network", true);
  }
  if (error.code === "review_exists" || error.status === 409) return fail("review_exists");
  if (error.code === "review_not_allowed") return fail("review_not_allowed");
  if (error.code === "feature_disabled" || error.status === 403) return fail("feature_disabled");
  if (error.status === 401) return fail("unauthenticated");
  if (error.status === 429) return fail("rate_limited");
  if (error.status === 422) {
    return fail("validation", false, Object.values(error.fieldErrors).flat()[0] ?? reviewMessages.validation);
  }
  return fail("unknown");
}

/** Sends one review; network failures resend the SAME key and body, at most 3 sends. */
export async function submitReview(
  attempt: ReviewAttempt,
  sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
): Promise<ReviewResult> {
  for (let sendNumber = 1; ; sendNumber += 1) {
    try {
      return { ok: true, review: await sendReview(attempt) };
    } catch (raw) {
      const failure = classifyReviewError(raw);
      if (!failure.reuseAttempt || sendNumber >= 3) return failure;
      await sleep(Math.max(1, failure.retryAfterSeconds ?? sendNumber) * 1000);
    }
  }
}
