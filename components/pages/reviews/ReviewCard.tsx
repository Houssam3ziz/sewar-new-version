import Image from "next/image";
import Link from "next/link";
import type { Review } from "@/interfaces/services/reviews";
import { covertToArabicNumber } from "@/utils/formatters";

export const oneDecimal = new Intl.NumberFormat("ar-EG", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** One review card (Figma home 482:5229), shared by the home section and /reviews. */
export default function ReviewCard({
  review,
  serverTime,
}: {
  review: Review;
  serverTime: string | null;
}) {
  return (
    <div className="border border-border bg-white shadow-[0_4px_18px_rgba(42,33,26,0.05)] rounded-[22px] pb-3 pt-5.5 px-5 flex flex-col gap-3">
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
          <p className="text-[12px] font-medium text-secondary">
            اشترى:{" "}
            {review.product.slug ? (
              <Link className="hover:text-theme" href={`/products/${encodeURIComponent(review.product.slug)}`}>
                {review.product.name}
              </Link>
            ) : (
              review.product.name
            )}
          </p>
        </div>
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
