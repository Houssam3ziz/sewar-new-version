"use client";

import { ICard } from "@/interfaces/cardInterface";
import { covertToArabicNumber } from "@/utils/formatters";
import Image from "next/image";
import Link from "next/link";

export default function CardComp(props: ICard) {
  return (
    <div className="flex relative h-full overflow-clip w-full flex-col rounded-3xl border-2 border-border">
      {/* 1. SIBLING: Heart Icon positioned absolutely outside the Link */}
      {props.favIcon && (
        <button
          type="button"
          onClick={() => props.onToggleFav?.(props.id)} // Replace with your favorite handler
          className="absolute top-4 inset-e-3.5 z-10 bg-white cursor-pointer rounded-full p-2.5 shadow-sm">
          <Image
            alt="fav"
            src="/icons/fav.svg"
            width={20}
            height={20}
            className="bg-white"
          />
        </button>
      )}

      {/* 2. MAIN CLICKABLE CARD AREA */}

      <div className="flex flex-col w-full h-full">
        <Link href={props.link}>
          {props.image && (
            <div className="w-full">
              <Image
                alt={props.name}
                src={props.image}
                priority
                width="50"
                height="50"
                quality={100}
                loading="eager"
                className="w-full aspect-square object-cover"
              />
            </div>
          )}
        </Link>

        {/* Badges remain inside the Link */}
        <div className="w-full absolute px-3.5 py-4 inset-0 flex justify-between h-max pointer-events-none">
          <div className="flex gap-3">
            {props.is_best_seller && (
              <div className="self-start bg-primary font-bold text-[11.5px] px-3 text-white py-1.5 rounded-full">
                الأكثر مبيعاً
              </div>
            )}
            {props.is_featured && (
              <div className="self-start bg-primary font-bold text-[11.5px] px-3 text-white py-1.5 rounded-full">
                جديد
              </div>
            )}
          </div>
        </div>

        <div className="px-4.5 h-full py-4 flex flex-col justify-between bg-white">
          <div>
            <div>
              <h3 className="font-bold text-lg">
                <Link href={props.link}>{props.name}</Link>
              </h3>
              {props.karat && props.weight && (
                <div className="flex gap-2 mb-5 mt-2 items-center">
                  <p className="font-medium text-sm text-secondary bg-bg px-3 py-1 rounded-full">
                    عيار {covertToArabicNumber(props?.karat)}
                  </p>
                  <p className="font-medium text-sm text-secondary bg-bg px-3 py-1 rounded-full">
                    {covertToArabicNumber(props?.weight)} جم
                  </p>
                </div>
              )}
            </div>
            {props.classification && (
              <p className="text-secondary text-sm">
                {covertToArabicNumber(props.stock_quantity!)}
              </p>
            )}
          </div>

          <div className="flex justify-between">
            <div>
              {props.price && (
                <>
                  <h5 className="font-black text-xl">
                    {covertToArabicNumber(props.price)}{" "}
                    <span className="font-normal text-sm">ج.م</span>
                  </h5>
                  <p className="text-secondary text-xs">بسعر ذهب اليوم</p>
                </>
              )}
            </div>

            {/* Cart Icon 1 (Uses preventDefault since it's inside the flex row) */}
            {props.cartIcon && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  props.onAddToCart?.(props.id); // Replace with your cart handler
                }}
                className="w-10 h-10 cursor-pointer bg-primary rounded-2xl p-2.5 self-center">
                <Image
                  alt="shopping cart"
                  src="/icons/shopping-cart.svg"
                  width={50}
                  height={50}
                  className="object-contain"
                />
              </button>
            )}
          </div>

          {/* Cart Icon 2 (Uses preventDefault since it's at the bottom of the flex column) */}
          {props.cartIconTypeTwo && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                props.onAddToCart?.(props.id); // Replace with your cart handler
              }}
              className="flex mt-5 py-3 items-center gap-2 bg-bg rounded-xl cursor-pointer w-full justify-center">
              <Image
                alt="shopping cart"
                src="/icons/shopping-cart-black.svg"
                width={20}
                height={20}
                className="object-contain"
              />
              <p className="font-bold">أضف للسلة</p>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
