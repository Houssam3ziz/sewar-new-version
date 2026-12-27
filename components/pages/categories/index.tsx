import NavGuide from "@/components/NavGuide";
import type { INavGuide } from "@/interfaces/navGuideInterface";
import type { StorefrontCategory } from "@/interfaces/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";
import CategoryCard from "./CategoryCard";

const route: INavGuide = {
  previousLinks: [{ label: "الرئيسية", link: "/" }],
  currentLink: { label: "التصنيفات", link: "/categories" },
};

export default function Categories({
  categories,
  hasError,
}: {
  categories: StorefrontCategory[];
  hasError: boolean;
}) {
  return (
    <div>
      <div className="flex flex-col bg-bg px-5 pt-5.5 pb-5 sm:px-8 lg:px-20 lg:pt-8.5 lg:pb-7.5">
        <NavGuide {...route} />
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 lg:mt-2.5">
          <div className="flex min-w-0 items-baseline gap-2.5 sm:gap-3">
            <h1 className="text-[22px] leading-[1.4] font-black text-textprimary sm:text-[32px] sm:leading-[1.25]">
              التصنيفات
            </h1>
            {categories.length > 0 && (
              <p className="text-xs font-medium text-secondary sm:text-sm">
                {covertToArabicNumber(categories.length)} تصنيف
              </p>
            )}
          </div>
          <p className="hidden text-[13px] text-secondary sm:block">
            كل قطعة موزونة ومدموغة — اختار النوع اللي يناسبك
          </p>
        </div>
      </div>

      <section className="px-4 py-5 sm:px-8 sm:py-8 lg:px-20 lg:py-10">
        {categories.length === 0 ? (
          <div
            className="rounded-2xl border border-border bg-white px-4 py-12 text-center text-sm text-secondary"
            role="status">
            {hasError
              ? "تعذر تحميل التصنيفات دلوقتي. جرّب تاني."
              : "لسه مفيش تصنيفات"}
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
            {categories.map((category) => (
              <li key={category.slug}>
                <CategoryCard category={category} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
