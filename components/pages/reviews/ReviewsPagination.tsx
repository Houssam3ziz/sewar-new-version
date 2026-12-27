"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArabicPagination } from "@/components/pagination";

/** Page numbers for /reviews: writes `?page=` and lets the server page re-read GET /reviews. */
export default function ReviewsPagination({
  currentPage,
  totalPages,
}: {
  currentPage: number;
  totalPages: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  return (
    <ArabicPagination
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={(page) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("page", String(page));
        router.push(`${pathname}?${params}`);
      }}
    />
  );
}
