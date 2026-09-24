import { IControllerSet } from "@/interfaces/controllerSet";
import { covertToArabicNumber } from "@/utils/formatters";
import Image from "next/image";
import React from "react";

export default function ControllerSet({
  handleRemove,
  setCount,
  count,
}: IControllerSet) {
  const handleIncrease = () => {
    setCount((prev) => prev + 1);
  };
  const handleDecrease = () => {
    setCount((prev) => Math.max(prev - 1, 1));
  };

  return (
    <div className="flex gap-5">
      <div className="flex justify-evenly items-center gap-4 rounded-xl bg-bg p-2">
        <div
          onClick={handleIncrease}
          className="p-3 bg-white flex cursor-pointer rounded-lg aspect-square items-center justify-center">
          <Image alt="remove" src="/icons/inc.svg" width={8} height={8} />
        </div>
        <div className="">{covertToArabicNumber(count)}</div>
        <div
          onClick={handleDecrease}
          className="p-3 bg-white flex cursor-pointer rounded-lg aspect-square items-center justify-center">
          <Image alt="remove" src="/icons/dec.svg" width={8} height={8} />
        </div>
      </div>
      <div
        onClick={() => handleRemove()}
        className="bg-bg rounded-xl flex items-center justify-center cursor-pointer py-2 px-4">
        <Image alt="remove" src="/icons/trash.svg" width={20} height={17} />
      </div>
    </div>
  );
}
