import ButtonComp from "@/components/button";
import SectionHeading from "./SectionHeading";
import Image from "next/image";
import type { Review, ReviewSummary } from "@/interfaces/services/reviews";
import { getLatestReviews, getReviewSummary } from "@/services/reviews";
import { covertToArabicNumber } from "@/utils/formatters";

const oneDecimal = new Intl.NumberFormat("ar-EG", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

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

  const stats = summary
    ? [
        summary.recommend_pct !== null && { label: "بيوصّوا بينا لغيرهم", value: `${covertToArabicNumber(summary.recommend_pct)}٪` },
        summary.dimensions?.quality != null && { label: "تقييم جودة القطع", value: oneDecimal.format(summary.dimensions.quality) },
        summary.avg_delivery_hours !== null && { label: "متوسط وقت التوصيل", value: `${covertToArabicNumber(summary.avg_delivery_hours)} س` },
      ].filter((stat): stat is { label: string; value: string } => Boolean(stat))
    : [];
  const desktopColumns = ["lg:grid-cols-2", "lg:grid-cols-3", "lg:grid-cols-4", "lg:grid-cols-5"][stats.length];
  const filledStars = summary ? Math.round(summary.average) : 0;

  return (
    <div className="px-5 sm:px-8 lg:px-20">
      <SectionHeading
        title="عملاؤنا بيقولوا إيه"
        // No reviews page yet: shown but disabled.
        btn={{ link: "", btntxt: "كل التقييمات", disabled: true }}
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
          <section className="relative mt-5 overflow-hidden rounded-2xl bg-linear-[166deg] from-bDeep from-10% via-bDeep via-87% to-primary px-4 py-5 text-white sm:rounded-[22px] sm:ps-8 sm:pe-7 sm:py-6">
            <div className={`grid w-full grid-cols-2 items-center gap-3 ${desktopColumns} lg:place-items-center lg:justify-between`}>
              <div className="col-span-2 flex items-center gap-3 justify-self-start lg:col-span-1 lg:gap-5">
                <h2 className="text-3xl font-black sm:text-[44px]">{oneDecimal.format(summary.average)}</h2>
                <div className="flex flex-col gap-1">
                  <div className="flex gap-1" role="img" aria-label={`متوسط التقييم ${oneDecimal.format(summary.average)} من ٥`}>
                    {Array.from({ length: 5 }).map((_, index: number) => (
                      <div className="w-3.75 h-3.75" key={index}>
                        <Image alt="" width={15} height={15} src={index < filledStars ? "/icons/star.svg" : "/icons/star-hollow.svg"} />
                      </div>
                    ))}
                  </div>
                  <p className="text-xs font-medium text-white/80">من {covertToArabicNumber(summary.count)} تقييم موثّق</p>
                </div>
              </div>
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="col-span-1 flex w-full grow flex-col items-center justify-center border-e border-e-white/16 lg:col-span-1">
                  <h3 className="font-bold text-[20px] leading-[1.2]">{stat.value}</h3>
                  <p className="text-[12px] font-medium text-white/80">{stat.label}</p>
                </div>
              ))}
              {/* Writing a review needs a delivered order (POST /reviews): not built yet. */}
              <ButtonComp
                icon="/icons/edit.svg"
                text="اكتب تقييمك"
                disabled
                className="col-span-2 w-full cursor-not-allowed justify-self-end rounded-full bg-white px-5 py-3 text-sm font-bold text-black opacity-50 lg:col-span-1 lg:w-auto lg:py-4"
                reverseIcon
              />
            </div>
          </section>
          {reviews.length > 0 && (
            <section className="mt-6 grid grid-cols-1 gap-4 lg:mt-10 lg:grid-cols-2 lg:gap-8 xl:grid-cols-3">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="border border-border bg-white shadow-[0_4px_18px_rgba(42,33,26,0.05)] rounded-[22px] pb-3 pt-5.5 px-5 flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <div className="flex gap-3 items-center">
                      <div className="flex justify-center items-center bg-bg w-5 h-5 p-6 rounded-full ">
                        <h5 className="text-theme font-bold text-[17px]">{Array.from(review.author.trim())[0] ?? ""}</h5>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex gap-1 items-center">
                          <h5 className="text-sm font-bold">{review.author}</h5>
                          {review.verified && <Image alt="مشتري موثّق" src="/icons/verify.svg" width={15} height={15} />}
                        </div>
                        <p className="text-xs text-secondary">
                          {[review.city, timeAgo(review.created_at, serverTime)].filter(Boolean).join(" . ")}
                        </p>
                      </div>
                    </div>
                    <div className="bg-bg rounded-full py-2 px-3 flex gap-1 items-center">
                      <Image alt="" src="/icons/star-hollow.svg" width={15} height={15} />
                      <p className="text-theme text-[12px] font-bold">{oneDecimal.format(review.rating)}</p>
                    </div>
                  </div>
                  {review.text && (
                    <h5 className="text-sm text-textprimary border-b pb-5 border-b-border">{review.text}</h5>
                  )}
                  {review.product && (
                    <div className="flex gap-2">
                      <Image alt="" src="/icons/bag.svg" width={15} height={15} />
                      <p className="text-[12px] font-medium text-secondary">اشترى: {review.product.name}</p>
                    </div>
                  )}
                </div>
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}

/** «النهاردة», «امبارح», «٣ أيام», «أسبوع» … measured against the API's server_time. */
function timeAgo(createdAt: string, serverTime: string | null): string {
  const created = new Date(createdAt).getTime();
  const now = serverTime ? new Date(serverTime).getTime() : Number.NaN;
  if (Number.isNaN(created) || Number.isNaN(now)) return "";
  const days = Math.max(0, Math.floor((now - created) / 86_400_000));
  if (days === 0) return "النهاردة";
  if (days === 1) return "امبارح";
  if (days === 2) return "يومين";
  if (days < 7) return `${covertToArabicNumber(days)} أيام`;
  if (days < 14) return "أسبوع";
  if (days < 21) return "أسبوعين";
  if (days < 30) return "٣ أسابيع";
  if (days < 60) return "شهر";
  if (days < 90) return "شهرين";
  if (days < 365) return `${covertToArabicNumber(Math.floor(days / 30))} شهور`;
  return days < 730 ? "سنة" : "أكتر من سنة";
}
