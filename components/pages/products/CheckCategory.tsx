import { Checkbox } from "@/components/ui/checkbox";
import type { StorefrontCategory } from "@/interfaces/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";

export default function CheckCategory({
  categories,
  selectedCategories,
  onChange,
}: {
  categories: StorefrontCategory[];
  selectedCategories: string[];
  onChange: (categories: string[]) => void;
}) {
  const toggleCategory = (slug: string) => {
    onChange(
      selectedCategories.includes(slug)
        ? selectedCategories.filter((category) => category !== slug)
        : [...selectedCategories, slug],
    );
  };

  return (
    <div className="flex flex-col gap-3 border-b-2 border-b-border pb-3">
      <h3 className="font-bold text-[13.5px]">التصنيف</h3>
      <div className="flex flex-col gap-2">
        {categories.map((category) => (
          <div
            className="flex items-center justify-between"
            key={category.slug}>
            <div className="flex items-center gap-3">
              <Checkbox
                checked={selectedCategories.includes(category.slug)}
                onCheckedChange={() => toggleCategory(category.slug)}
                className="p-2.5 font-bold rounded-sm border-border cursor-pointer border-2"
              />
              <p
                className={`${
                  selectedCategories.includes(category.slug)
                    ? "font-medium"
                    : "text-secondary"
                }`}>
                {category.name}
              </p>
            </div>
            <p>{covertToArabicNumber(category.product_count)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
