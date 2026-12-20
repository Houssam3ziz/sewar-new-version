import ButtonComp from "@/components/button";
import SectionHeading from "./SectionHeading";
import Image from "next/image";

export default function Reviews() {
  return (
    <div className="px-5 sm:px-8 lg:px-20">
      <SectionHeading
        title="عملاؤنا بيقولوا إيه"
        btn={{ link: "/", btntxt: "كل التقييمات" }}
        dsec="تقييمات حقيقية من عملاء استلموا طلباتهم"
      />
      <section className="relative mt-5 overflow-hidden rounded-2xl bg-[#120f0d] px-4 py-5 text-white dir-rtl sm:px-8 sm:py-6">
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-100 w-100 rounded-full bg-[#d4af37]/10 blur-2xl" />
        <div className="grid w-full grid-cols-2 items-center gap-3 lg:grid-cols-5 lg:place-items-center lg:justify-between">
          <div className="col-span-2 flex items-center gap-3 justify-self-start lg:col-span-1 lg:gap-5">
            <h2 className="text-3xl font-black sm:text-[44px]">٤٫٩</h2>
            <div className="flex flex-col gap-1">
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, index: number) => (
                  <div className="w-3.75 h-3.75" key={index}>
                    <Image
                      alt="rating"
                      width={15}
                      height={15}
                      src="/icons/star.svg"
                    />
                  </div>
                ))}
              </div>
              <p className="text-xs font-medium">من ٦٢٤ تقييم موثّق</p>
            </div>
          </div>
          {stats.map((stat, index: number) => (
            <div
              key={index}
              className="col-span-1 flex w-full grow flex-col items-center justify-center border-e border-e-white/16 lg:col-span-1">
              <h3 className="font-bold text-[20px]">{stat.value}</h3>
              <p className="text-[12px] font-medium text-secondary">
                {stat.label}
              </p>
            </div>
          ))}
          <ButtonComp
            icon="/icons/edit.svg"
            text="اكتب تقييمك"
            className="col-span-2 w-full cursor-pointer justify-self-end rounded-full bg-white px-5 py-3 text-sm font-bold text-black lg:col-span-1 lg:w-auto lg:py-4"
            link="/"
            reverseIcon
          />
        </div>
      </section>
      <section className="mt-6 grid grid-cols-1 gap-4 lg:mt-10 lg:grid-cols-2 lg:gap-8 xl:grid-cols-3">
        {reviewsCards.map((review, index: number) => (
          <div
            key={index}
            className="border border-border shadow-xl rounded-2xl pb-3 pt-5.5 px-5 flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <div className="flex gap-3 items-center">
                <div className="flex justify-center items-center bg-bg w-5 h-5 p-6 rounded-full ">
                  <h5 className="text-theme font-bold text-[17px]">
                    {review.author.slice(0, 1)}
                  </h5>
                </div>
                <div className="flex flex-col">
                  <div className="flex gap-1 items-center">
                    <h5 className="text-sm font-bold">{review.author}</h5>
                    <Image
                      alt={review.author}
                      src="/icons/verify.svg"
                      width={15}
                      height={15}
                    />
                  </div>
                  <p className="text-xs text-secondary">
                    {review.location} . {review.time}
                  </p>
                </div>
              </div>
              <div className="bg-bg rounded-full py-2 px-3 flex gap-1 items-center">
                <Image
                  alt={review.author}
                  src="/icons/star-hollow.svg"
                  width={15}
                  height={15}
                />
                <p className="text-theme text-[12px] font-bold">
                  {review.rating}
                </p>
              </div>
            </div>
            <h5 className="text-sm text-[#2A211A] border-b-2 pb-5 border-b-border">
              {review.comment}
            </h5>
            <div className="flex gap-2">
              <Image
                alt={review.author}
                src="/icons/bag.svg"
                width={15}
                height={15}
              />
              <p className="text-[12px] font-medium text-secondary">
                اشترى: {review.purchasedItem}
              </p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

const stats = [
  { label: "بيوصّوا بينا لغيرهم", value: "٩٨٪" },
  { label: "مطابقة الوزن والعيار", value: "٤٫٩٧" },
  { label: "متوسط وقت الشحن", value: "٤٨ س" },
];

const reviewsCards = [
  {
    author: "منى ف.",
    location: "القاهرة",
    time: "٣ أيام",
    rating: "٥٫٠",
    isVerified: true,
    comment:
      "الوزن والعيار مكتوبين على كل قطعة، والسعر طلع زي الموقع بالضبط من غير أي زيادة. تعامل محترم جداً.",
    purchasedItem: "طقم ٢١ عيار",
  },
  {
    author: "أحمد م.",
    location: "الإسكندرية",
    time: "أسبوع",
    rating: "٥٫٠",
    isVerified: true,
    comment:
      "اشتريت غويشة هدية، الشحن وصل في يومين ومعاها شهادة الدمغة. تجربة مريحة وهتعامل تاني أكيد.",
    purchasedItem: "غويشة مصري ٢١",
  },
  {
    author: "سارة ع.",
    location: "المنصورة",
    time: "أسبوعين",
    rating: "٥٫٠",
    isVerified: true,
    comment:
      "استبدلت الخاتم بمقاس أكبر من غير أي مشاكل وبنفس سعر اليوم، خدمة العملاء ردت في دقايق.",
    purchasedItem: "خاتم سوليتير ١٨",
  },
];
