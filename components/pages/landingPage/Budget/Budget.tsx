"use client";

import { Activity, useState } from "react";
import SelectionComp from "./SelectionComp";
// import { BudgetInput } from "./Trial";
import { TextField } from "@/components/TextField";
// import { covertToArabicNumber } from "@/utils/formatters";
import ButtonComp from "@/components/button";
import { budgetInfo, budgetLimit, selections } from "@/constants/budget";
import Image from "next/image";

export default function Budget() {
  const [view, setView] = useState("enagement");
  const [value, setValue] = useState<number | string>(50);
  return (
    <div className="mt-5 bg-bg px-5 py-10 sm:px-8 sm:py-14 lg:px-20 lg:py-18">
      <div className="flex w-full flex-col gap-3 rounded-2xl bg-bDeep px-5 py-6 sm:px-8">
        <h3 className="text-2xl font-black text-white sm:text-3xl">
          ميزانيتك كام؟ وإحنا نقوللك تجيب إيه
        </h3>
        <h4 className="text-secondary max-w-140 text-sm">
          اكتب المبلغ اللي معاك، والموقع يرشّحلك باقة شبكة كاملة أو تركيبة سبائك
          جوه ميزانيتك بالظبط — بسعر الذهب دلوقتي.
        </h4>
        <SelectionComp
          selections={selections}
          selection={view}
          setSelection={setView}
          className=""
        />
        <Activity mode={view === "enagement" ? "visible" : "hidden"}>
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-bold text-white">ميزانيتك</h3>
            <form className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <TextField
                  type="number"
                  required
                  min={1}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="relative min-w-0 rounded-2xl! bg-white py-3 text-2 text-2xl font-black tracking-wide tabular-nums dir-rtl sm:min-w-96"
                />
                <p className="absolute left-4 bg-white text-sm font-bold bottom-3 text-secondary">
                  ج.م
                </p>
              </div>
              <ButtonComp
                type="submit"
                text="رشّحلي"
                icon="/icons/magicpen.svg"
                className="h-[stretch] w-full rounded-2xl bg-primary px-5 py-4 text-sm font-bold text-white sm:w-auto"
              />
            </form>
            <div className="flex flex-wrap items-center gap-2 border-b-2 border-b-white/16 pb-5">
              {budgetLimit.map((bLimit, index: number) => (
                <button
                  onClick={() => setValue(bLimit.amount)}
                  className={`rounded-full px-3 py-3 text-xs font-bold ${bLimit.amount === value ? "bg-white/90 text-black" : "bg-white/12 text-white"}`}
                  type="button"
                  key={index}>
                  {bLimit.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              {budgetInfo.map((info, index: number) => (
                <h2 key={index} className="flex items-center gap-2">
                  <div className="w-6 h-6 p-1 bg-white/12 rounded-lg relative">
                    <Image
                      alt={info.info}
                      width={16}
                      height={16}
                      src={info.icon}
                    />
                  </div>
                  <p className="text-white/80 text-xs">{info.info}</p>
                </h2>
              ))}
            </div>
          </div>
        </Activity>
        <Activity mode={view === "investment" ? "visible" : "hidden"}>
          <div className="text-white">investment</div>
        </Activity>
      </div>
    </div>
  );
}
