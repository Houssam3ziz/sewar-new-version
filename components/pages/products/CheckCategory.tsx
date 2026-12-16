import { Checkbox } from "@/components/ui/checkbox";
import { ICheckCategory } from "@/interfaces/FilteInterface";
import { getCategories } from "@/services/categories";
import { useQuery } from "@tanstack/react-query";

export default function CheckCategory(props: ICheckCategory) {
  const handleCheck = (val: string) => {
    props.setFilter((prev) => ({
      ...prev,
      catgories: prev.catgories.includes(val)
        ? prev.catgories.filter((cat) => cat !== val)
        : [...prev.catgories, val],
    }));
  };

  const {
    data: categories,
    isLoading: loadingCategories,
    isSuccess: isSuccessCateg,
    error: categoryError,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  return (
    <div className="flex flex-col gap-3 border-b-2 border-b-border pb-3">
      <h3 className="font-bold text-[13.5px]">التصنيف</h3>
      {isSuccessCateg && (
        <div className="flex flex-col gap-2">
          {categories?.categories?.map(
            (categ: { name: string; slug: string }) => (
              <div
                className="flex items-center justify-between"
                key={categ.slug}>
                <div className="flex items-center gap-3 ">
                  <Checkbox
                    checked={props.filter.catgories.includes(categ.slug)}
                    onCheckedChange={() => handleCheck(categ.slug)}
                    className="p-2.5 font-bold rounded-sm border-border cursor-pointer border-2 "
                  />
                  <p
                    className={`${props.filter.catgories.includes(categ.slug) ? "font-medium" : "text-secondary"}`}>
                    {categ.name}
                  </p>
                </div>
                <p>٦٤</p>
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}
