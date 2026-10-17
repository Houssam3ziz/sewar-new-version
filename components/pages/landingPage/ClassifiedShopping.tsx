// import CardComp from "@/components/card";
import SectionHeading from "./SectionHeading";
import { ICategory } from "@/interfaces/services/category";

export default async function ClassifiedShopping() {
  const data = await fetch("https://sewaradmin.cloud/api/categories");
  if (!data.ok) throw new Error();

  const categories = await data.json();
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
