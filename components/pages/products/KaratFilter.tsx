import { karats } from "@/constants/karats";

export default function KaratFilter(props: {
  filter: string;
  setFilter: (value: string) => void;
}) {
  const KaratSet = (val: string) => {
    props.setFilter(val);
  };
  return (
    <div className="flex flex-col gap-3 border-b border-border pb-4">
      <h3 className="text-[13.5px] font-bold text-textprimary">العيار</h3>
      <div className="flex gap-2">
        {karats.map((karat) => (
          <button
            type="button"
            aria-pressed={karat.value === props.filter}
            onClick={() =>
              KaratSet(karat.value === props.filter ? "" : karat.value)
            }
            key={karat.value}
            className={`flex-1 cursor-pointer rounded-[11px] py-2.25 text-center text-[12.5px] font-bold leading-[1.45] transition-colors ${karat.value === props.filter ? "bg-primary text-white" : "bg-bg text-textprimary hover:bg-border"}`}>
            {karat.label}
          </button>
        ))}
      </div>
    </div>
  );
}
