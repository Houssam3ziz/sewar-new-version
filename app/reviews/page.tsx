import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReviewsPage from "@/components/pages/reviews";
import { getStoreOrNull } from "@/services/store";

export const metadata: Metadata = { title: "تقييمات العملاء" };

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function Reviews(props: PageProps<"/reviews">) {
  const store = await getStoreOrNull();
  if (!store?.features?.reviews) notFound();

  const query = await props.searchParams;
  const page = Math.max(1, Math.floor(Number(first(query.page)) || 1));
  const ratingParam = Number(first(query.rating));
  const rating = [1, 2, 3, 4, 5].includes(ratingParam)
    ? (ratingParam as 1 | 2 | 3 | 4 | 5)
    : undefined;

  return <ReviewsPage page={page} rating={rating} />;
}
