import type { Metadata } from "next";
import OrderConfirmation from "@/components/pages/orderConfirmation";

export const metadata: Metadata = {
  title: "تفاصيل الطلب",
  robots: { index: false, follow: false },
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  const { number } = await params;
  return <OrderConfirmation orderNumber={decodeURIComponent(number)} />;
}
