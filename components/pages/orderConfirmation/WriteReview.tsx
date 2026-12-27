"use client";

import { useRef, useState } from "react";
import { CircleCheck, Star } from "lucide-react";
import type { ReviewDimension } from "@/interfaces/services/reviews";
import { createReviewAttempt, submitReview, type ReviewAttempt } from "@/services/reviews";
import { covertToArabicNumber } from "@/utils/formatters";

type Rating = 1 | 2 | 3 | 4 | 5;

const TEXT_MIN = 10;
const TEXT_MAX = 1000;

const ratingLabels: Record<Rating, string> = {
  1: "وحشة",
  2: "مش قد كده",
  3: "كويسة",
  4: "حلوة جداً",
  5: "ممتازة",
};

const dimensions: { key: ReviewDimension; label: string }[] = [
  { key: "quality", label: "جودة القطعة" },
  { key: "packaging", label: "التغليف" },
  { key: "delivery", label: "التوصيل" },
  { key: "service", label: "خدمة العملاء" },
];

function Stars({
  value,
  onChange,
  size = 26,
  label,
}: {
  value: Rating | null;
  onChange: (value: Rating) => void;
  size?: number;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex items-center gap-1" dir="ltr">
      {([1, 2, 3, 4, 5] as Rating[]).map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${covertToArabicNumber(star)} من ٥`}
          onClick={() => onChange(star)}
          className="rounded-md p-0.5 transition hover:scale-110"
        >
          <Star
            aria-hidden="true"
            size={size}
            strokeWidth={1.6}
            className={value !== null && star <= value ? "fill-primary text-primary" : "text-border"}
          />
        </button>
      ))}
    </div>
  );
}

/**
 * «اكتب تقييم» for one delivered line (WEB-API §10.10 POST /reviews).
 * The parent re-reads the order on success, so `can_review` turns false.
 */
export default function WriteReview({
  orderNumber,
  productSlug,
  productName,
  onReviewed,
}: {
  orderNumber: string;
  productSlug: string;
  productName: string;
  /** `alreadyReviewed` when the server answered review_exists. */
  onReviewed: (alreadyReviewed: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState<Rating | null>(null);
  const [text, setText] = useState("");
  const [recommend, setRecommend] = useState(true);
  const [details, setDetails] = useState<Partial<Record<ReviewDimension, Rating>>>({});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const attemptRef = useRef<{ attempt: ReviewAttempt; reusable: boolean } | null>(null);

  const trimmed = text.trim();
  const textTooShort = trimmed.length > 0 && trimmed.length < TEXT_MIN;

  const submit = async () => {
    if (pending) return;
    if (!rating) {
      setError("اختار عدد النجوم الأول.");
      return;
    }
    if (textTooShort) {
      setError(`اكتب ${covertToArabicNumber(TEXT_MIN)} حروف على الأقل، أو سيب الخانة فاضية.`);
      return;
    }
    const body = {
      product_slug: productSlug,
      order_number: orderNumber,
      rating,
      ...(trimmed ? { text: trimmed } : {}),
      recommend,
      ratings: details,
    };
    const next = createReviewAttempt(body);
    const previous = attemptRef.current;
    const attempt = previous?.reusable && previous.attempt.bodyJson === next.bodyJson ? previous.attempt : next;
    attemptRef.current = { attempt, reusable: false };
    setPending(true);
    setError(null);
    const result = await submitReview(attempt);
    setPending(false);

    if (result.ok) {
      attemptRef.current = null;
      onReviewed(false);
      return;
    }
    attemptRef.current = { attempt, reusable: result.reuseAttempt };
    if (result.kind === "review_exists") {
      onReviewed(true);
      return;
    }
    setError(result.message);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-white px-3.5 text-xs font-bold text-theme transition hover:border-primary"
      >
        <Star aria-hidden="true" size={14} strokeWidth={1.8} />
        اكتب تقييم
      </button>
    );
  }

  return (
    <form
      className="mt-3 space-y-4 rounded-2xl bg-bg p-4"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="space-y-1.5">
        <p className="text-sm font-bold text-textprimary">قيّم {productName}</p>
        <div className="flex flex-wrap items-center gap-3">
          <Stars value={rating} onChange={setRating} label="تقييمك للقطعة" />
          {rating && <span className="text-xs font-bold text-theme">{ratingLabels[rating]}</span>}
        </div>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-bold text-textprimary">رأيك (اختياري)</span>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value.slice(0, TEXT_MAX))}
          rows={3}
          maxLength={TEXT_MAX}
          placeholder="القطعة كانت زي الصور؟ الوزن والعيار مظبوطين؟"
          className={`w-full resize-y rounded-xl border bg-white px-3.5 py-2.5 text-sm text-textprimary outline-none transition focus:border-primary ${
            textTooShort ? "border-danger" : "border-border"
          }`}
        />
        <span className="flex justify-between text-[11px] text-secondary">
          <span>{textTooShort ? `${covertToArabicNumber(TEXT_MIN)} حروف على الأقل` : ""}</span>
          <span dir="ltr">
            {covertToArabicNumber(trimmed.length)} / {covertToArabicNumber(TEXT_MAX)}
          </span>
        </span>
      </label>

      <label className="flex items-center gap-2 text-xs font-bold text-textprimary">
        <input
          type="checkbox"
          checked={recommend}
          onChange={(event) => setRecommend(event.target.checked)}
          className="size-4 accent-primary"
        />
        أنصح بيها
      </label>

      <details className="group">
        <summary className="cursor-pointer text-xs font-bold text-theme">تقييمات تفصيلية (اختياري)</summary>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {dimensions.map((dimension) => (
            <div key={dimension.key} className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2">
              <span className="text-xs text-textprimary">{dimension.label}</span>
              <Stars
                size={18}
                value={details[dimension.key] ?? null}
                onChange={(value) => setDetails((current) => ({ ...current, [dimension.key]: value }))}
                label={dimension.label}
              />
            </div>
          ))}
        </div>
      </details>

      {error && (
        <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-2.5 text-xs font-bold text-danger">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="submit"
          disabled={pending}
          className="h-10 rounded-full bg-primary px-5 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "بنبعت التقييم..." : "ابعت التقييم"}
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
          className="h-10 rounded-full px-4 text-sm font-bold text-secondary"
        >
          إلغاء
        </button>
        <span className="text-[11px] text-secondary">التقييم بيظهر بعد مراجعة المتجر.</span>
      </div>
    </form>
  );
}

/** Shown in place of the form once sent (the order's can_review is then false). */
export function ReviewSentNote({ alreadyReviewed }: { alreadyReviewed: boolean }) {
  return (
    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-success">
      <CircleCheck aria-hidden="true" size={14} />
      {alreadyReviewed ? "قيّمت القطعة دي قبل كده." : "شكراً! تقييمك هيظهر بعد المراجعة."}
    </p>
  );
}
