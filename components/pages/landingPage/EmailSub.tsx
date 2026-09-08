"use client";

import ButtonComp from "@/components/button";
import { TextField } from "@/components/TextField";

export default function EmailSub() {
  return (
    <div className="mx-20 my-26 bg-bDeep rounded-3xl flex items-center justify-between px-12 py-14">
      <div className="flex flex-col gap-1">
        <h5 className="text-[28px] text-white font-bold">تنبيه سعر الذهب</h5>
        <p className="text-sm text-secondary">
          وصّلك سعر الذهب كل صباح، وأول من يعرف بالعروض والتشكيلات الجديدة
        </p>
      </div>
      <form className="flex items-center gap-2">
        <TextField
          onChange={() => {}}
          placeholder="بريدك الإلكتروني"
          className="bg-bg rounded-lg min-w-56"
          parent_classname="bg-white/14 rounded-xl text-white"
          type="email"
          required
        />
        <ButtonComp
          text="اشترك"
          className="bg-primary rounded-xl text-white py-2 px-7 text-[15px] font-semibold cursor-pointer"
          type="submit"
        />
      </form>
    </div>
  );
}
