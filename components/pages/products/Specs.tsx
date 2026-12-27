import { Switch } from "@/components/ui/switch";

/** `GET /products` 0/1 flags (WEB-API §10.2) shown as the «خصائص» toggles. */
export const productFlags = [
  "instant_delivery",
  "has_making_discount",
  "has_stones",
] as const;
export type ProductFlag = (typeof productFlags)[number];

const specsConstant: { label: string; key: ProductFlag }[] = [
  { label: "متاح للتسليم الفوري", key: "instant_delivery" },
  { label: "عليه خصم مصنعية", key: "has_making_discount" },
  { label: "مرصّع بأحجار", key: "has_stones" },
];

export default function Specs(props: {
  flags: Record<ProductFlag, boolean>;
  setFlag: (flag: ProductFlag, value: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-[13.5px] font-bold text-textprimary">خصائص</h3>
      <div className="flex flex-col">
        {specsConstant.map((spec) => (
          <label
            className="flex cursor-pointer items-center justify-between py-1.5"
            key={spec.key}>
            <span className="text-[12.5px] font-medium text-secondary">
              {spec.label}
            </span>
            <Switch
              checked={props.flags[spec.key]}
              onCheckedChange={(val) => props.setFlag(spec.key, val)}
              dir="ltr"
              className="cursor-pointer data-checked:bg-primary data-unchecked:bg-border"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
