import SectionHeading from "./SectionHeading";
import type { Review, ReviewSummary } from "@/interfaces/services/reviews";
import { getLatestReviews, getReviewSummary } from "@/services/reviews";
import ReviewCard from "@/components/pages/reviews/ReviewCard";
import ReviewSummaryBar from "@/components/pages/reviews/ReviewSummaryBar";

/** Landing reviews: GET /reviews/summary + latest GET /reviews (WEB-API §10.10). Rendered only when features.reviews is on. */
export default async function Reviews() {
  let summary: ReviewSummary | null = null;
  let reviews: Review[] = [];
  let serverTime: string | null = null;
  let hasError = false;

  try {
    const [summaryResponse, reviewsResponse] = await Promise.all([getReviewSummary(), getLatestReviews(3)]);
    summary = summaryResponse.review_summary;
    reviews = reviewsResponse.reviews;
    serverTime = reviewsResponse.server_time;
  } catch (error) {
    console.error("Failed to fetch reviews:", error);
    hasError = true;
  }

  return (
    <div className="px-5 pb-12 sm:px-8 sm:pb-18 lg:px-20">
      <SectionHeading
        title="عملاؤنا بيقولوا إيه"
        btn={summary && summary.count > 0 ? { link: "/reviews", btntxt: "كل التقييمات" } : undefined}
        dsec="تقييمات حقيقية من عملاء استلموا طلباتهم"
      />
      {hasError || !summary ? (
        <p className="py-8 text-center text-sm text-secondary" role="status">
          تعذر تحميل التقييمات حالياً.
        </p>
      ) : summary.count === 0 ? (
        <p className="py-8 text-center text-sm text-secondary" role="status">
          لسه مفيش تقييمات منشورة.
        </p>
      ) : (
        <>
          <ReviewSummaryBar summary={summary} />
          {reviews.length > 0 && (
            <section className="mt-6 grid grid-cols-1 gap-4 lg:mt-10 lg:grid-cols-2 lg:gap-8 xl:grid-cols-3">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} serverTime={serverTime} />
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
