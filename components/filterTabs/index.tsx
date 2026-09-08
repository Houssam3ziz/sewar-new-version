"use client";

import { ITabsComp } from "@/interfaces/filterTabsInterface";

export default function FilterTabs(props: ITabsComp<string>) {
  return (
    <div className="flex duration-700 flex-wrap gap-4 pb-10">
      {props.options.map((option, index: number) => (
        <button
          onClick={() => props.setState(option)}
          key={index}
          className={`font-bold text-sm rounded-full cursor-pointer bg-bg px-4 py-2 ${props.state === option && "bg-primary text-white"}`}>
          {option}
        </button>
      ))}
    </div>
  );
}
