import { covertToArabicNumber } from "@/utils/formatters";

export default function ProductsLabel(props: {
  label: string;
  count: number;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <div className="flex min-w-0 items-baseline gap-2.5 sm:gap-3">
        <h1 className="text-[22px] leading-[1.4] font-black text-textprimary sm:text-[32px] sm:leading-[1.25]">
          {props.label}
        </h1>
        <p className="text-xs font-medium text-secondary sm:text-sm">
          {covertToArabicNumber(props.count)} قطعة
        </p>
      </div>
      <div className="shrink-0">{props.children}</div>
    </div>
  );
}
