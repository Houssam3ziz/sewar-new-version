"use client";

import { ITabsComp } from "@/interfaces/filterTabsInterface";

export default function FilterTabs(props: ITabsComp<string>) {
  return (
    <div className={props.parentStyling}>
      {props.options.map((option, index: number) => (
        <button
          onClick={() => props.setState(option.value)}
          key={index}
          className={`${props.generalStyling} ${props.state === option.label ? `${props.activeStyling}` : `${props.idleStyling}`}`}>
          {option.label}
        </button>
      ))}
    </div>
  );
}
