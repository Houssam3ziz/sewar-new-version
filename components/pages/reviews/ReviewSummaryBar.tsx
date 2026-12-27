import ButtonComp from "@/components/button";
import Image from "next/image";
import type { ReviewSummary } from "@/interfaces/services/reviews";
import { covertToArabicNumber } from "@/utils/formatters";
import { oneDecimal } from "./ReviewCard";

/**
 * Dark rating bar (Figma home 482:5191): average, count, then the store's stats.
 * `dimensions` keys are quality/packaging/delivery/service, so the second stat stays
 * «تقييم جودة القطع» (the API has no weight/karat-match dimension).
 */
export default function ReviewSummaryBar({ summary }: { summary: ReviewSummary }) {
  const stats = [
    summary.recommend_pct !== null && { label: "بيوصّوا بينا لغيرهم", value: `${covertToArabicNumber(summary.recommend_pct)}٪` },
    summary.dimensions?.quality != null && { label: "تقييم جودة القطع", value: oneDecimal.format(summary.dimensions.quality) },
    summary.avg_delivery_hours !== null && { label: "متوسط وقت التوصيل", value: `${covertToArabicNumber(summary.avg_delivery_hours)} س` },
  ].filter((stat): stat is { label: string; value: string } => Boolean(stat));
  const desktopColumns = ["lg:grid-cols-2", "lg:grid-cols-3", "lg:grid-cols-4", "lg:grid-cols-5"][stats.length];
  const filledStars = Math.round(summary.average);

  return (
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
        {/* POST /reviews needs a delivered order_number: reviews are written from «طلباتي». */}
        <div className="col-span-2 flex flex-col items-stretch gap-1 justify-self-end lg:col-span-1 lg:items-center">
          <ButtonComp
            icon="/icons/edit.svg"
            text="اكتب تقييمك"
            link="/account/orders"
            className="w-full cursor-pointer rounded-full bg-white px-5 py-3 text-sm font-bold text-black lg:w-auto lg:py-4"
            reverseIcon
          />
          <p className="text-center text-[11px] text-white/70">التقييم بيتكتب من طلب اتسلّم</p>
        </div>
      </div>
    </section>
  );
}
