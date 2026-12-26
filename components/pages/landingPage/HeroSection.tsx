import ButtonComp from "@/components/button";
import PriceCards from "./PriceCards";

export default function HeroSection() {
  return (
    <section className="relative flex h-[68vh] min-h-[430px] max-h-[680px] w-full items-end justify-start overflow-hidden transform-3d sm:h-[88vh] sm:min-h-125 sm:max-h-200 sm:items-center">
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        poster="/thumb.jpg"
        className="absolute inset-0 w-full h-full object-cover brightness-65 z-0 pointer-events-none">
        <source src="/videos/hero-bg.mp4" type="video/mp4" />
        <source src="/videos/hero-bg.webm" type="video/webm" />
      </video>
      <div className="relative items-start flex w-full flex-col gap-4 px-5 pb-6 text-end sm:gap-6 sm:px-8 sm:pb-0 lg:px-20">
        <h2 className="text-[32px] font-black leading-[1.2] text-white sm:text-[44px] lg:text-[62px]">
          أناقة الذهب بين يديك
        </h2>
        <p className="text-sm text-secondary text-start sm:text-[18px]">
          تشكيلة فاخرة من الخواتم والغوايش والأطقم — مصنوعة بإتقان ومدموغة
          رسمياً،
          <br className="hidden sm:block" /> بأسعار تتحدّث مع سعر الذهب لحظة
          بلحظة.
        </p>
        <PriceCards />
        <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
          <ButtonComp
            text="تسوّق الآن"
            link="/products"
            redirect
            icon="/icons/shopping-cart.svg"
            className="w-full cursor-pointer rounded-2xl bg-primary px-6 py-3.5 text-[15px] font-bold text-white sm:w-max! sm:px-7.5 sm:py-4"
          />
          <ButtonComp
            text="زيارة المعرض"
            link="/products"
            redirect
            className="hidden w-max cursor-pointer rounded-2xl bg-white/14 px-7.5 py-4 text-[15px] font-bold text-white backdrop-blur-[2px] sm:flex"
          />
        </div>
      </div>
    </section>
  );
}
