"use client";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination";
import { IArabicPagination } from "@/interfaces/paginationInterface";
import { covertToArabicNumber } from "@/utils/formatters";
import Image from "next/image";

export function ArabicPagination({
  currentPage,
  totalPages,
  onPageChange,
}: IArabicPagination) {
  // حساب أرقام الصفحات المعروضة بشكل متجاوب
  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];

    // دائماً إظهار الصفحة الأولى
    pages.push(1);

    // الصفحات القريبة من الصفحة الحالية (٣ صفحات على الأقل في البداية والنهاية)
    const start = Math.max(2, Math.min(currentPage - 1, totalPages - 2));
    const end = Math.min(totalPages - 1, Math.max(currentPage + 1, 3));

    if (start > 2) {
      pages.push("ellipsis");
    }

    for (let page = start; page <= end; page++) {
      pages.push(page);
    }

    if (end < totalPages - 1) {
      pages.push("ellipsis");
    }

    // دائماً إظهار الصفحة الأخيرة
    if (totalPages > 1 && !pages.includes(totalPages)) {
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <Pagination dir="rtl" className="mt-3.5 mb-8">
      <PaginationContent className="gap-2">
        {/* زر السابق (السهم الأيمن في RTL) */}
        <div
          onClick={(e) => {
            e.preventDefault();
            if (currentPage > 1) onPageChange(currentPage - 1);
          }}
          role="button"
          aria-label="الصفحة السابقة"
          aria-disabled={currentPage === 1}
          className={`flex size-10.5 rotate-180 cursor-pointer items-center justify-center rounded-[13px] border border-border transition-all ${
            currentPage === 1
              ? "pointer-events-none bg-bg opacity-40"
              : "bg-white hover:bg-bg"
          }`}>
          <Image
            alt="next"
            src="/icons/chevron-left-black.svg"
            width={8}
            height={8}
          />
        </div>
        {/* أرقام الصفحات */}
        {getPageNumbers().map((page, index) => {
          if (page === "ellipsis") {
            return (
              <PaginationItem key={`ellipsis-${index}`}>
                <PaginationEllipsis className="size-10.5 rounded-[13px] border border-border bg-white text-textprimary" />
              </PaginationItem>
            );
          }
          const isCurrent = page === currentPage;

          return (
            <PaginationItem key={page}>
              <PaginationLink
                onClick={(e) => {
                  e.preventDefault();
                  onPageChange(page);
                }}
                isActive={isCurrent}
                className={`flex size-10.5 cursor-pointer items-center justify-center rounded-[13px] border text-[13.5px] font-bold transition-all ${
                  isCurrent
                    ? "border-transparent bg-textprimary text-white hover:bg-textprimary hover:text-white"
                    : "border-border bg-white text-textprimary hover:bg-bg"
                }`}>
                {covertToArabicNumber(page)}
              </PaginationLink>
            </PaginationItem>
          );
        })}
        <div
          onClick={(e) => {
            e.preventDefault();
            if (currentPage < totalPages) onPageChange(currentPage + 1);
          }}
          role="button"
          aria-label="الصفحة التالية"
          aria-disabled={currentPage === totalPages}
          className={`flex size-10.5 cursor-pointer items-center justify-center rounded-[13px] border border-border transition-all ${
            currentPage === totalPages
              ? "pointer-events-none bg-bg opacity-40"
              : "bg-white hover:bg-bg"
          }`}>
          <Image
            alt="next"
            src="/icons/chevron-left-black.svg"
            width={8}
            height={8}
          />
        </div>
      </PaginationContent>
    </Pagination>
  );
}
