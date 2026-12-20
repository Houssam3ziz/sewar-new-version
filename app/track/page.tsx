import type { Metadata } from "next";
import TrackOrder from "@/components/pages/track";

export const metadata: Metadata = {
  title: "تتبع الطلب",
  description: "تابع حالة طلبك وتفاصيل الشحن.",
};

export default function TrackOrderPage() {
  return <TrackOrder />;
}
