import ButtonComp from "@/components/button";
import Image from "next/image";
import React from "react";

export default function EmptyCart({
  isDrawer = false,
}: {
  isDrawer?: boolean;
}) {
  return (
    <div className="flex justify-center gap-5 items-center w-full py-16 border border-border rounded-2xl flex-col">
      <Image src="/icons/inner.svg" alt="cart" width={84} height={84} />
      <h1 className="font-black text-2xl">سلتك لسه فاضية</h1>
      <p className="text-sm text-center text-secondary">
        اختار من تشكيلتنا واضفها للسلة — الأسعار بتتحسب لحظياً بسعر الذهب
        النهاردة،
        <br /> والمصنعية بتبان لوحدها في كل قطعة.
      </p>
      <div className="flex gap-3 items-center">
        <ButtonComp
          text="ابدأ التسوق"
          link="/asd"
          redirect
          icon="/icons/shopping-cart.svg"
          className="text-white text-[15px] font-bold cursor-pointer bg-primary w-max rounded-2xl px-7.5 py-4"
        />
        <ButtonComp
          text="تسوّق بالعيار"
          link="/asd"
          redirect
          icon="/icons/ranking-dark.svg"
          className="text-textprimary text-[15px] bg-bg backdrop-blur-[2px] font-bold cursor-pointer w-max rounded-2xl px-7.5 py-4"
        />
      </div>
    </div>
  );
}
