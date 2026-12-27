import Link from "next/link";
import { Star } from "lucide-react";
import { Suspense } from "react";
import type { ReviewSummary, ReviewsResponse } from "@/interfaces/services/reviews";
import { getReviewSummary, getReviews } from "@/services/reviews";
import { covertToArabicNumber } from "@/utils/formatters";
import { cn } from "@/lib/utils";
import ReviewCard from "./ReviewCard";
import ReviewSummaryBar from "./ReviewSummaryBar";
import ReviewsPagination from "./ReviewsPagination";

const PER_PAGE = 12;
const ratings = [5, 4, 3, 2, 1] as const;

/** /reviews: GET /reviews/summary on top, then GET /reviews paginated with a 5..1 rating filter (WEB-API §10.10). */
export default async function ReviewsPage({
  page,
  rating,
}: {
  page: number;
  rating?: 1 | 2 | 3 | 4 | 5;
}) {
  let summary: ReviewSummary | null = null;
  let list: ReviewsResponse | null = null;

  const [summaryResult, listResult] = await Promise.allSettled([
    getReviewSummary(),
    getReviews({ page, perPage: PER_PAGE, rating }),
  ]);
  if (summaryResult.status === "fulfilled") summary = summaryResult.value.review_summary;
  else console.error("Failed to fetch review summary:", summaryResult.reason);
  if (listResult.status === "fulfilled") list = listResult.value;
  else console.error("Failed to fetch reviews:", listResult.reason);

  const filterHref = (value?: number) => (value ? `/reviews?rating=${value}` : "/reviews");

  return (
    <div className="px-4 pb-12 sm:px-8 lg:px-20">
      <div className="pb-5 pt-8 sm:pb-7 sm:pt-12">
        <h1 className="text-xl font-black sm:text-[34px]">عملاؤنا بيقولوا إيه</h1>
        <p className="text-xs text-secondary sm:text-[15px]">
          تقييمات حقيقية من عملاء استلموا طلباتهم
        </p>
      </div>

      {summary && summary.count > 0 && <ReviewSummaryBar summary={summary} />}

      {summary && summary.count > 0 && (
        <nav aria-label="فلترة بالتقييم" className="mt-6 flex flex-wrap gap-2 sm:mt-8 sm:gap-3">
          <Link
            href={filterHref()}
            aria-current={rating === undefined ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-bold",
              rating === undefined ? "bg-primary text-white" : "bg-bg text-textprimary hover:text-theme",
            )}>
            الكل ({covertToArabicNumber(summary.count)})
          </Link>
          {ratings.map((value) => {
            const count = summary.distribution?.[String(value) as "1"] ?? 0;
            const active = rating === value;
            return count > 0 || active ? (
              <Link
                key={value}
                href={filterHref(value)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-1 rounded-full px-4 py-2 text-sm font-bold",
                  active ? "bg-primary text-white" : "bg-bg text-textprimary hover:text-theme",
                )}>
                {covertToArabicNumber(value)}
                <Star aria-label="نجوم" className="size-3.5 fill-current" />
                <span className={cn("text-xs font-medium", active ? "text-white/80" : "text-secondary")}>
                  ({covertToArabicNumber(count)})
                </span>
              </Link>
            ) : (
              <span
                key={value}
                aria-disabled="true"
                className="flex cursor-not-allowed items-center gap-1 rounded-full bg-bg px-4 py-2 text-sm font-bold text-secondary opacity-50">
                {covertToArabicNumber(value)}
                <Star aria-label="نجوم" className="size-3.5 fill-current" />
                <span className="text-xs font-medium">(٠)</span>
              </span>
            );
          })}
        </nav>
      )}

      {!list ? (
        <p className="py-12 text-center text-sm text-secondary" role="alert">
          تعذر تحميل التقييمات حالياً. جرّب تاني.
        </p>
      ) : list.reviews.length === 0 ? (
        <p className="py-12 text-center text-sm text-secondary" role="status">
          {rating
            ? "مفيش تقييمات بالعدد ده من النجوم."
            : page > 1
              ? "مفيش تقييمات في الصفحة دي."
              : "لسه مفيش تقييمات منشورة."}
        </p>
      ) : (
        <>
          <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8 xl:grid-cols-3">
            {list.reviews.map((review) => (
              <ReviewCard key={review.id} review={review} serverTime={list.server_time} />
            ))}
          </section>
          <div className="mt-6">
            <Suspense fallback={null}>
              <ReviewsPagination
                currentPage={list.meta.current_page}
                totalPages={list.meta.last_page}
              />
            </Suspense>
          </div>
        </>
      )}
    </div>
  );
}
