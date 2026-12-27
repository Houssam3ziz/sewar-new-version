import { sortConstant } from "@/constants/sort";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ISorting } from "@/interfaces/FilteInterface";
import { covertToArabicNumber } from "@/utils/formatters";

const sortOptions = sortConstant.filter((item) => item.value !== null);

export default function OrderingAndNumbering({
  sortBy,
  setSortBy,
  defaultSort,
  total = 0,
  shownFrom = 0,
  shownTo = 0,
  variant = "bar",
}: ISorting & {
  defaultSort: string;
  total?: number;
  shownFrom?: number;
  shownTo?: number;
  variant?: "bar" | "compact";
}) {
  const sortLabel = (value: string | null) =>
    sortConstant.find((item) => item.value === (value ?? defaultSort))
      ?.label ?? "الأحدث";

  const select = (
    <Select
      value={sortBy}
      onValueChange={(val) => setSortBy(val as string)}
      items={sortOptions}>
      <SelectTrigger
        aria-label="ترتيب حسب"
        className={`h-auto! cursor-pointer gap-2.5 rounded-full shadow-none ${
          variant === "compact"
            ? "border-0 bg-bg px-3.5 py-2.5"
            : "border-border bg-white px-3.5 py-2"
        } [&_svg]:text-textprimary`}>
        {variant === "bar" && (
          <span className="text-[12.5px] text-secondary">ترتيب حسب:</span>
        )}
        <SelectValue className="text-xs font-bold text-textprimary lg:text-[12.5px]">
          {(value: string | null) => sortLabel(value)}
        </SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="end" sideOffset={6} className="w-max min-w-(--anchor-width)">
        <SelectGroup>
          <SelectLabel>ترتيب حسب:</SelectLabel>
          {sortOptions.map((item) => (
            <SelectItem key={item.label} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );

  if (variant === "compact") return select;

  return (
    <div className="flex items-center justify-between rounded-[14px] bg-bg px-4.5 py-3.25">
      <p className="text-[13px] font-medium text-textprimary" role="status">
        {total > 0
          ? `بيظهر ${covertToArabicNumber(shownFrom)}–${covertToArabicNumber(shownTo)} من ${covertToArabicNumber(total)} قطعة`
          : `بيظهر ${covertToArabicNumber(total)} قطعة`}
      </p>
      {select}
    </div>
  );
}
