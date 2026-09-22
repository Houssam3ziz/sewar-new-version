import { Checkbox } from "@/components/ui/checkbox";
import { filterCategoriesTabs } from "@/constants/filterTabs";
import { ICheckCategory } from "@/interfaces/FilteInterface";

export default function CheckCategory(props: ICheckCategory) {
  const handleCheck = (val: string) => {
    props.setFilter((prev) => ({
      ...prev,
      catgories: prev.catgories.includes(val)
        ? prev.catgories.filter((cat) => cat !== val)
        : [...prev.catgories, val],
    }));
  };

  return (
    <div className="flex flex-col gap-3 border-b-2 border-b-border pb-3">
      <h3 className="font-bold text-[13.5px]">التصنيف</h3>
      <div className="flex flex-col gap-2">
        {filterCategoriesTabs.map((category, index: number) => (
          <div className="flex items-center justify-between" key={index}>
            <div className="flex items-center gap-3 ">
              <Checkbox
                checked={props.filter.catgories.includes(category.value)}
                onCheckedChange={() => handleCheck(category.value)}
                className="p-2.5 font-bold rounded-sm border-border cursor-pointer border-2 "
              />
              <p
                className={`${props.filter.catgories.includes(category.value) ? "font-medium" : "text-secondary"}`}>
                {category.label}
              </p>
            </div>
            <p>٦٤</p>
          </div>
        ))}
      </div>
    </div>
  );
}
