export default function Transparency() {
  return (
    <section className="relative overflow-hidden bg-[#120f0d] mt-5 py-20 text-white dir-rtl">
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-100 w-100 rounded-full bg-[#d4af37]/10 blur-2xl" />

      <div className="relative z-10 mx-auto px-20 text-center">
        <h2 className="text-[34px] font-black">السعر مكشوف من الأول</h2>
        <p className="text-[15px] text-secondary">
          سعر أي قطعة = وزنها × سعر جرام عيارها اليوم + المصنعية. مفيش أرقام
          مخفية.
        </p>
        <div className="mt-8 w-full grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative flex w-full flex-col justify-between rounded-3xl bg-white/10 p-6 text-right backdrop-blur-sm">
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
