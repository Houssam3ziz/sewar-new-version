import { Switch } from "@/components/ui/switch";
import { ICheckCategory, specsTypes } from "@/interfaces/FilteInterface";

export default function Specs(props: ICheckCategory) {
  const handleCheckChange = ({
    val,
    key,
  }: {
    val: boolean;
    key: specsTypes;
  }) => {
    props.setFilter((prev) => ({
      ...prev,
      specs: { ...prev.specs, [key]: val },
    }));
  };
  return (
    <div className="flex flex-col gap-3 pb-3">
      <h3 className="font-bold text-[13.5px]">خصائص</h3>
      <div className="flex flex-col gap-4">
        {specsConstant.map((spec, index) => (
          <div className="flex justify-between items-center" key={index}>
            <p className="font-medium text-sm text-secondary">{spec.label}</p>
            <Switch
              checked={props.filter.specs[spec.key as specsTypes]}
              onCheckedChange={(val) =>
                handleCheckChange({
                  val,
                  key: spec.key as specsTypes,
                })
              }
              dir="ltr"
              className="data-[state=checked]:bg-[#d4af37] cursor-pointer data-[state=unchecked]:bg-neutral-200"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

const specsConstant = [
  { label: "متاح للتسليم الفوري", value: false, key: "discount" },
  { label: "عليه خصم مصنعية", value: false, key: "instatntDelivery" },
  { label: "مرصّع بأحجار", value: false, key: "stones" },
];
