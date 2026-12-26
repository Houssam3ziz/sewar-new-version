import { getStorefrontApiClient, StorefrontApiError } from "@/config/storefrontApiClient";
import type { ReviewSummaryResponse, ReviewsResponse } from "@/interfaces/services/reviews";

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
