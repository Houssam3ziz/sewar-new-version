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

export default function OrderingAndNumbering({
  sortBy,
  setSortBy,
  count,
}: ISorting & { count: number }) {
  return (
    <div className="flex justify-between bg-bg rounded-2xl items-center px-4.5 py-3">
      <h5 className="hidden text-sm lg:block">
        بيظهر من {covertToArabicNumber(count)} قطعة
      </h5>
      <div className="bg-white rounded-full px-3">
        <Select
          value={sortBy}
          onValueChange={(val) => setSortBy(val as string)}
          items={sortConstant}>
          <SelectTrigger className="w-full min-w-24 rounded-2xl border-0! shadow-none sm:min-w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>ترتيب حسب:</SelectLabel>
              {sortConstant.map((item) => (
                <SelectItem key={item.label} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
