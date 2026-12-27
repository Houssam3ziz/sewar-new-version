import { IFilterComp } from "@/interfaces/FilteInterface";
import { covertToArabicNumber } from "@/utils/formatters";
import { Slider } from "@/components/ui/slider";
import { useDebounceState } from "@/utils/hooks";
import { useEffect, useState } from "react";

export default function SliderFilter(props: IFilterComp<number[]>) {
  const { filter, setFilter } = props;
  const [range, setRange] = useState(filter);
  const [value, setValue] = useState<number[]>(filter);
  const debounceVal = useDebounceState({ value, timeOut: 1000 });
  const handleChangeRange = ({ val }: { val: number[] }) => {
    setValue(val);
    setRange(val);
  };
  useEffect(() => {
    const debouncedRange = Array.isArray(debounceVal) ? debounceVal : value;
    if (
      debouncedRange[0] !== filter[0] ||
      debouncedRange[1] !== filter[1]
    ) {
      setFilter(debouncedRange);
    }
  }, [debounceVal, filter, setFilter, value]);

  return (
    <div className="flex flex-col gap-3.5 border-b border-border pb-4.5">
      <div className="flex items-center justify-between">
        <h3 className="text-[13.5px] font-bold text-textprimary">
          {props.label}
        </h3>
        <p className="text-[11.5px] font-medium text-theme">
          {covertToArabicNumber(range[0])} — {covertToArabicNumber(range[1])}
        </p>
      </div>
      <Slider
        value={range}
        max={props.max}
        step={props.step}
        className="mx-auto w-full cursor-pointer"
        dir="ltr"
        onValueChange={(val) => handleChangeRange({ val: val as number[] })}
      />
    </div>
  );
}
