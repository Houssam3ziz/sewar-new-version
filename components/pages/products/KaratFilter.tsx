import { karats } from "@/constants/karats";
import { ICheckCategory } from "@/interfaces/FilteInterface";

export default function KaratFilter(props: ICheckCategory) {
  const setKarat = (val: string) => {
    props.setFilter((prev) => ({
      ...prev,
      karat: prev.karat === val ? "" : val,
    }));
  };
  return (
    <div className="flex flex-col gap-3 border-b-2 border-b-border pb-3">
      <h3 className="font-bold text-[13.5px]">العيار</h3>
      <div className="flex justify-evenly gap-2">
        {karats.map((karat, index: number) => (
          <div
            onClick={() => setKarat(karat.value)}
            key={index}
            className={`text-sm cursor-pointer font-bold px-5 py-3 w-full text-center rounded-2xl ${karat.value === props.filter.karat ? "bg-primary text-white" : "bg-bg text-textprimary"}`}>
            {karat.label}
          </div>
        ))}
      </div>
    </div>
  );
}
