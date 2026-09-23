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

    if (currentPage > 3) {
      pages.push("ellipsis");
    }

    // الصفحات القريبة من الصفحة الحالية
    for (
      let page = Math.max(2, currentPage - 1);
      page <= Math.min(totalPages - 1, currentPage + 1);
      page++
    ) {
      if (!pages.includes(page)) {
        pages.push(page);
      }
    }

    if (currentPage < totalPages - 2) {
      pages.push("ellipsis");
    }

    // دائماً إظهار الصفحة الأخيرة
    if (totalPages > 1 && !pages.includes(totalPages)) {
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <Pagination dir="rtl" className="my-8">
      <PaginationContent className="gap-2">
        {/* زر السابق (السهم الأيمن في RTL) */}
        <div
          onClick={(e) => {
            e.preventDefault();
            if (currentPage > 1) onPageChange(currentPage - 1);
          }}
          className={`rounded-xl border border-neutral-200 rotate-180 h-full flex items-center justify-center aspect-square transition-all cursor-pointer ${
            currentPage === 1
              ? "pointer-events-none opacity-40 bg-neutral-50"
              : "hover:bg-neutral-100 bg-white"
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
                <PaginationEllipsis />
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
                className={`rounded-xl transition-all cursor-pointer font-medium w-10 h-10 flex items-center justify-center ${
                  isCurrent
                    ? "bg-[#120f0d] text-white border-transparent hover:bg-[#120f0d] hover:text-white shadow-sm"
                    : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100"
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
          className={`rounded-xl border border-neutral-200 h-full flex items-center justify-center aspect-square transition-all cursor-pointer ${
            currentPage === totalPages
              ? "pointer-events-none opacity-40 bg-neutral-50"
              : "hover:bg-neutral-100 bg-white"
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
