"use client";

import ButtonComp from "@/components/button";
import { TextField } from "@/components/TextField";

export default function EmailSub() {
  return (
    <div className="mx-5 my-12 flex flex-col items-stretch justify-between gap-5 rounded-3xl bg-bDeep px-5 py-8 sm:mx-8 sm:px-8 sm:py-10 lg:mx-20 lg:my-26 lg:flex-row lg:items-center lg:px-12 lg:py-14">
      <div className="flex flex-col gap-1">
        <h5 className="text-2xl font-bold text-white sm:text-[28px]">تنبيه سعر الذهب</h5>
        <p className="text-sm text-secondary">
          وصّلك سعر الذهب كل صباح، وأول من يعرف بالعروض والتشكيلات الجديدة
        </p>
      </div>
      <form className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
        <TextField
          onChange={() => {}}
          placeholder="بريدك الإلكتروني"
          className="min-w-0 rounded-lg bg-bg sm:min-w-56"
          parent_classname="bg-white/14 rounded-xl text-white"
          type="email"
          required
        />
        <ButtonComp
          text="اشترك"
          className="cursor-pointer rounded-xl bg-primary px-7 py-3 text-[15px] font-semibold text-white"
          type="submit"
        />
      </form>
    </div>
  );
}
