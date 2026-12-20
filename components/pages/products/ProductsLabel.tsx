import { covertToArabicNumber } from "@/utils/formatters";

export default function ProductsLabel(props: {
  label: string;
  count: number;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 flex-col items-start gap-1 sm:flex-row sm:items-baseline sm:gap-3">
        <h1 className="text-2xl font-black text-textprimary sm:text-[32px]">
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
