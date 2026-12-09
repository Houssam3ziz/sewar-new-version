// import CardComp from "@/components/card";
import SectionHeading from "./SectionHeading";
import { ICategory } from "@/interfaces/services/category";
import { getCategories } from "@/services/server/categories";

export default async function ClassifiedShopping() {
  const categories = await getCategories();

  // Hide the section rather than break the landing page when the API is unavailable.
  if (!categories.length) return null;

  return (
    <div className="px-20">
      <SectionHeading
        title="تسوق حسب التصنيف"
        dsec="كل قطعة موزونة ومدموغة — اختار النوع اللي يناسبك"
        btn={{ link: "/", btntxt: "كل التصنيفات" }}
      />
      <div className="grid gap-5 smallGrid">
        {categories.slice(0, 5).map((categ: ICategory, index: number) => (
          <div className="w-full" key={index}>
            {/* <CardComp
              title={categ.name}
              count={"10"}
              image={categ.image}
              link={categ.slug}
              classification
            /> */}
          </div>
        ))}
      </div>
    </div>
  );
}
