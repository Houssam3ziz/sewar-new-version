import type { Metadata } from "next";
import OrderConfirmation from "@/components/pages/orderConfirmation";
import { getStoreOrNull } from "@/services/store";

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
  const store = await getStoreOrNull();
  return (
    <OrderConfirmation
      orderNumber={decodeURIComponent(number)}
      returnsPolicy={store?.returns ?? null}
      reviewsEnabled={store?.features?.reviews ?? false}
    />
  );
}
