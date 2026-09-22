import { ICheckCategory } from "@/interfaces/FilteInterface";
import { Slider } from "@/components/ui/slider";
import { covertToArabicNumber } from "@/utils/formatters";
import { Fragment } from "react/jsx-runtime";

export default function WeightAndPrice(props: ICheckCategory) {
  const handleChangeRange = ({ val, key }: { val: number[]; key: string }) => {
    props.setFilter((prev) => ({
      ...prev,
      [key]: val as number[],
    }));
  };

  return (
    <Fragment>
      <div className="flex flex-col gap-3 border-b-2 border-b-border pb-3">
        <div className="flex justify-between items-baseline">
          <h3 className="font-bold text-[13.5px]">الوزن (جرام)</h3>
          <p className="text-theme text-sm font-medium">
            {covertToArabicNumber(props.filter.weight[0])} -
            {covertToArabicNumber(props.filter.weight[1])}
          </p>
        </div>
        <Slider
          value={props.filter.weight}
          max={100}
          step={1}
          className="mx-auto cursor-pointer w-full"
          dir="ltr"
          onValueChange={(val) =>
            handleChangeRange({ val: val as number[], key: "weight" })
          }
        />
      </div>
      <div className="flex flex-col gap-3 border-b-2 border-b-border pb-3">
        <div className="flex justify-between items-baseline">
          <h3 className="font-bold text-[13.5px]">السعر (ج.م)</h3>
          <p className="text-theme text-sm font-medium">
            {covertToArabicNumber(props.filter.price[0])} -
            {covertToArabicNumber(props.filter.price[1])}
          </p>
        </div>
        <Slider
          value={props.filter.price}
          max={100000}
          step={1}
          className="mx-auto cursor-pointer  w-full"
          dir="ltr"
          onValueChange={(val) =>
            handleChangeRange({ val: val as number[], key: "price" })
          }
        />
      </div>
    </Fragment>
  );
}
