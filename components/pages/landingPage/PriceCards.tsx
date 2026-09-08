export default function PriceCards() {
  return (
    <div className="flex gap-8">
      {prices.map((price, index: number) => (
        <div
          className="border w-56.5 px-5 py-4 border-primary/35 rounded-xl backdrop-blur-[2px] shadow-[0_4px_20px_rgba(18,15,13,0.28)] flex flex-col"
          key={index}>
          <h5 className="text-light-primary text-[15px] font-bold">
            {price.label}
          </h5>
          <p className="text-3xl font-bold text-white">
            {price.value}{" "}
            <span className="text-white/62 text-[12px] font-medium">ج.م</span>
          </p>
        </div>
      ))}
    </div>
  );
}

const prices = [
  {
    label: "عيار ١٨",
    value: "٧٬٥٨٩",
  },
  {
    label: "عيار ٢١",
    value: "٧٬٥٨٩",
  },
  {
    label: "عيار ٢٤",
    value: "٧٬٥٨٩",
  },
];
