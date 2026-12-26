import type { Metadata } from "next";
import TrackOrder from "@/components/pages/track";

export const metadata: Metadata = {
  title: "تتبع الطلب",
  description: "تابع حالة طلبك وتفاصيل الشحن.",
};

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ number?: string | string[] }>;
}) {
  const { number } = await searchParams;
  return <TrackOrder initialNumber={typeof number === "string" ? number : ""} />;
}
