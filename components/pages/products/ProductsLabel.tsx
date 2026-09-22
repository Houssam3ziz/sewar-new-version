import { covertToArabicNumber } from "@/utils/formatters";

export default function ProductsLabel(props: { label: string; count: number }) {
  return (
    <div className="flex justify-between items-center">
      <div className="flex items-baseline gap-3">
        <h1 className="font-black text-textprimary text-[32px]">
          {props.label}
        </h1>
        <p className="text-secondary font-medium text-sm">
          {covertToArabicNumber(props.count)} قطعة
        </p>
      </div>
      <p className="text-secondary">الأسعار بتتحدّث مع سعر الذهب لحظة بلحظة</p>
    </div>
  );
}
