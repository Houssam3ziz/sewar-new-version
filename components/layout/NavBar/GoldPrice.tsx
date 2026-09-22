import Image from "next/image";

export default function GoldPrice() {
  return (
    <div className="flex justify-between items-center px-23 py-4">
      <div className="flex gap-10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#3F8F5F]" />
          <h3 className="text-theme font-bold text-[12.5px]">
            أسعار الذهب اليوم
          </h3>
        </div>
        <div className="flex gap-6">
          {goldPices.map((price, index: number) => (
            <div className="flex gap-2 items-center" key={index}>
              <p className="text-sm font-medium text-secondary">
                {price.label}
              </p>
              <p className="text font-bold">{price.price}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center">
        <div className="w-7">
          <Image
            alt="refresh"
            src="/icons/refresh.svg"
            width={17}
            height={17}
          />
        </div>
        <p className="text-sm font-medium text-secondary">آخر تحديث ١٠:٢٣ ص</p>
      </div>
    </div>
  );
}

const goldPices = [
  {
    label: "عيار ٢٤",
    price: "٧٬٥٨٩",
  },
  {
    label: "عيار ٢١",
    price: "٦٬٦٣٧",
  },
  {
    label: "عيار ١٨",
    price: "٥٬٦٨٤",
  },
];
