export default function Transparency() {
  return (
    <section className="relative mt-5 overflow-hidden bg-[#120f0d] py-12 text-white dir-rtl sm:py-16 lg:py-20">
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-100 w-100 rounded-full bg-[#d4af37]/10 blur-2xl" />

      <div className="relative z-10 mx-auto px-5 text-center sm:px-8 lg:px-20">
        <h2 className="text-2xl font-black sm:text-[34px]">السعر مكشوف من الأول</h2>
        <p className="text-sm text-secondary sm:text-[15px]">
          سعر أي قطعة = وزنها × سعر جرام عيارها اليوم + المصنعية. مفيش أرقام
          مخفية.
        </p>
        <div className="mt-6 grid w-full grid-cols-1 gap-3 sm:mt-8 sm:gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative flex w-full flex-col justify-between rounded-3xl bg-white/10 p-5 text-right backdrop-blur-sm sm:p-6">
              <div className="flex flex-col gap-1">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-lg font-bold text-black">
                  {step.num}
                </div>
                <h3 className="text-xl font-bold">{step.title}</h3>
                <p className=" text-xs text-neutral-400 leading-relaxed">
                  {step.desc}
                </p>
                <div className="text-lg font-bold text-primary">
                  {step.value}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const steps = [
  {
    num: "١",
    title: "وزن القطعة",
    desc: "بالجرام، مكتوب على كل منتج",
    value: "٣,٢٠ جم",
  },
  {
    num: "٢",
    title: "× سعر الجرام",
    desc: "سعر عيار القطعة اليوم، بيتحدّث لحظياً",
    value: "× ٥,٦٨٤ ج.م",
  },
  {
    num: "٣",
    title: "+ المصنعية",
    desc: "أجر الصنايعي على القطعة، وبيختلف حسب التصميم",
    value: "+ ج.م",
  },
];
