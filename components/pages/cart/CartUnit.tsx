import { useState } from "react";
import ControllerSet from "./ControllerSet";
import { covertToArabicNumber } from "@/utils/formatters";
import Image from "next/image";

export default function CartUnit() {
  const [count, setCount] = useState(0);
  return (
    <div className="border shadow border-b rounded-2xl py-5 px-4 flex flex-col gap-4">
      {data.map((set, index: number) => (
        <div
          key={index}
          className="flex not-last:pb-4 not-last:border-b justify-between">
          <div className="flex gap-3 items-center">
            <div className="w-24 h-24 rounded-xl bg-bg flex justify-center items-center ">
              <Image
                alt=""
                src="/placeholders/bangles.svg"
                width={80}
                height={80}
              />
            </div>
            <div className="flex gap-2 flex-col">
              <h3 className="font-bold text-sm text-textprimary">{set.name}</h3>
              <div className="flex gap-1 items-center">
                <p className="bg-bg text-xs py-1 px-2 rounded-full text-secondary">
                  عيار {covertToArabicNumber(set.karat)}
                </p>
                <p className="bg-bg text-xs py-1 px-2 rounded-full text-secondary">
                  {covertToArabicNumber(set.weight)} جرام
                </p>
                {set.discountTag && (
                  <p className="bg-[#DCA60D29] text-theme font-bold text-xs rounded-full px-3 py-1">
                    {set.discountTag}
                  </p>
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-5 items-center">
            <div className="flex flex-col items-end">
              <h5 className="font-black text-lg">
                {covertToArabicNumber(set.price)}{" "}
                <span className="font-medium text-xs text-secondary">ج.م</span>
              </h5>
              <p className="text-secondary text-xs">
                ذهب{" "}
                {covertToArabicNumber(set.goldPrice) +
                  covertToArabicNumber(set.makingFee)}{" "}
                مصناعية
              </p>
            </div>
            <ControllerSet
              count={count}
              setCount={setCount}
              handleRemove={() => {}}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

const data = [
  {
    id: "1",
    name: "غويشة كليوباترا",
    image: "/images/cleopatra-bangle.png",
    karat: 21,
    weight: 18.6,
    price: 134620,
    goldPrice: 123448,
    makingFee: 11172,
    quantity: 1,
    discountTag: "خصم ١٥% على المصنعية",
  },
  {
    id: "2",
    name: "خاتم سوليتير كلاسيك",
    image: "/images/solitaire-ring.png",
    karat: 18,
    weight: 3.2,
    price: 24850,
    goldPrice: 18189,
    makingFee: 6661,
    quantity: 1,
    discountTag: null,
  },
  {
    id: "3",
    name: "طقم زفاف كامل",
    image: "/images/wedding-set.png",
    karat: 21,
    weight: 42.3,
    price: 305170,
    goldPrice: 280745,
    makingFee: 24425,
    quantity: 1,
    discountTag: "خصم ١٥% على المصنعية",
  },
];
