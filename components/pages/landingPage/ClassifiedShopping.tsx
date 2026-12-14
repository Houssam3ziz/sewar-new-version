// import CardComp from "@/components/card";
import SectionHeading from "./SectionHeading";
import { ICategory } from "@/interfaces/services/category";

export default async function ClassifiedShopping() {
  let categories: ICategory[] = [];

  try {
    const data = await fetch("https://sewaradmin.cloud/api/categories");

    if (!data.ok) {
      throw new Error(`HTTP error! status: ${data.status}`);
    }

    categories = await data.json();
  } catch (error) {
    console.error("Failed to fetch categories:", error);
  }

  return (
    <div className="px-20">
      <SectionHeading
        title="تسوق حسب التصنيف"
        dsec="كل قطعة موزونة ومدموغة — اختار النوع اللي يناسبك"
        btn={{ link: "/", btntxt: "كل التصنيفات" }}
      />
      {categories.length === 0 ? (
        <div className="text-white/70 text-sm">
          تعذر تحميل التصنيفات حالياً.
        </div>
      ) : (
        <div className="grid gap-5 smallGrid">
          {categories.slice(0, 5).map((categ, index) => (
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
      )}
    </div>
  );
}
