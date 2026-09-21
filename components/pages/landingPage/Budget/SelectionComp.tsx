"use client";

import ButtonComp from "@/components/button";
import { IselectionComp } from "@/interfaces/SelectionInterface";
import { Fragment } from "react/jsx-runtime";

export default function SelectionComp(props: IselectionComp<string>) {
  return (
    <div className="flex gap-1 border-2 p-1 overflow-hidden border-white/20 bg-white/10 w-max rounded-full">
      {props.selections.map(
        (
          selection: { label: string; value: string; icon?: string },
          index: number,
        ) => (
          <Fragment key={index}>
            <ButtonComp
              icon={selection.icon}
              onClick={() => props.setSelection(selection.value)}
              className={`w-max px-5.5 py-3 rounded-full font-bold text-sm ${selection.value === props.selection ? "bg-linear-to-r from-[#B8860B] to-[#F0C94A] text-white" : "text-white/70"}`}
              text={selection.label}
            />
          </Fragment>
        ),
      )}
    </div>
  );
}
