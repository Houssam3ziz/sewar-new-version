import ButtonComp from "@/components/button";
import PriceCards from "./PriceCards";

export default function HeroSection() {
  return (
    <section className="relative w-full h-[88vh] min-h-125 max-h-200 flex items-center justify-start transform-3d overflow-hidden">
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        // poster="/images/hero-fallback.webp"
        className="absolute inset-0 w-full h-full object-cover brightness-65 z-0 pointer-events-none">
        <source src="/videos/hero-bg.mp4" type="video/mp4" />
        <source src="/videos/hero-bg.webm" type="video/webm" />
      </video>
      <div className="px-20 flex flex-col relative gap-6">
        <h2 className="text-[62px] font-black text-white leading-[1.15]">
          أناقة الذهب بين يديك
        </h2>
        <p className="text-secondary text-[18px]">
          تشكيلة فاخرة من الخواتم والغوايش والأطقم — مصنوعة بإتقان ومدموغة
          رسمياً،
          <br /> بأسعار تتحدّث مع سعر الذهب لحظة بلحظة.
        </p>
        <PriceCards />
        <div className="flex gap-3 items-center">
          <ButtonComp
            text="تسوّق الآن"
            link="/asd"
            redirect
            icon="/icons/shopping-cart.svg"
            className="text-white text-[15px] font-bold cursor-pointer bg-primary w-max rounded-2xl px-7.5 py-4"
          />
          <ButtonComp
            text="زيارة المعرض"
            link="/asd"
            redirect
            className="text-white text-[15px] bg-white/14 backdrop-blur-[2px] font-bold cursor-pointer w-max rounded-2xl px-7.5 py-4"
          />
        </div>
      </div>
    </section>
  );
}
