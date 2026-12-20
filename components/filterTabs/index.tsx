"use client";

import { ITabsComp } from "@/interfaces/filterTabsInterface";

export default function FilterTabs(props: ITabsComp) {
  return (
    <div className={props.parentStyling}>
      {props.options.map((option, index: number) => (
        <button
          onClick={() => {
            props.setState(option.value);
            if (props.setPage) {
              props.setPage(1);
            }
          }}
          key={index}
          className={`${props.generalStyling} ${props.state === option.value ? `${props.activeStyling}` : `${props.idleStyling}`}`}>
          {option.label}
        </button>
      ))}
    </div>
  );
}
