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
    <div className="flex flex-col gap-3 border-b border-border pb-4">
      <h3 className="text-[13.5px] font-bold text-textprimary">التصنيف</h3>
      <div className="flex flex-col">
        {categories.map((category) => {
          const checked = selectedCategories.includes(category.slug);
          return (
            <label
              className="flex cursor-pointer items-center justify-between py-1.25"
              key={category.slug}>
              <span className="flex items-center gap-2.25">
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => toggleCategory(category.slug)}
                  className="size-4.75 cursor-pointer rounded-[6px] border-[1.4px] border-border bg-white shadow-none data-checked:border-primary data-checked:bg-primary data-checked:text-white"
                />
                <span
                  className={`text-[13px] font-medium ${
                    checked ? "text-textprimary" : "text-secondary"
                  }`}>
                  {category.name}
                </span>
              </span>
              <span className="text-[11.5px] font-medium text-secondary/60">
                {covertToArabicNumber(category.product_count)}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
