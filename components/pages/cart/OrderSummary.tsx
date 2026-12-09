import ButtonComp from "@/components/button";
import { TextField } from "@/components/TextField";
import { sideCartInterface } from "@/interfaces/sideCartInterface";
import Image from "next/image";

export default function OrderSummary({
  isDrawer = false,
  setOpen,
}: sideCartInterface) {
  return (
    <div className="flex flex-col gap-4">
      {!isDrawer && (
        <h3 className="font-black text-lg text-textprimary mb-2">ملخص الطلب</h3>
      )}
      <div className="flex flex-col gap-3 border-b border-border pb-5">
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <p className="text-[13px] font-medium text-secondary">قيمة الذهب</p>
            <p className="text-[10.5px] text-[#D0CCC7]">
              ٦٤٫١ جرام بسعر النهاردة
            </p>
          </div>
          <p className="text-sm font-bold text-textprimary">
            ٤٢٢٬٣٨٢{" "}
            <span className="text-[10.5px] font-medium text-secondary">
              ج.م
            </span>
          </p>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <p className="text-[13px] font-medium text-secondary">المصنعية</p>
          </div>
          <p className="text-sm font-bold text-textprimary">
            ٤٢٢٬٣٨٢{" "}
            <span className="text-[10.5px] font-medium text-secondary">
              ج.م
            </span>
          </p>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <p className="text-[13px] font-medium text-secondary">
              خصم المصنعية ١٥٪
            </p>
          </div>
          <p className="text-sm font-bold text-[#3F8F5F]">
            ٦٬٣٣٩−{" "}
            <span className="text-[10.5px] font-medium text-secondary">
              ج.م
            </span>
          </p>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <p className="text-[13px] font-medium text-secondary">الشحن</p>
          </div>
          <p className="text-sm font-bold text-[#3F8F5F]">مجاني</p>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <h3 className="text-[15px] font-bold text-textprimary">الإجمالي</h3>
          <p className="text-[26px] font-black">
            ٤٥٨٬٣٠١{" "}
            <span className="text-secondary text-sm font-medium">ج.م</span>
          </p>
        </div>
        <div className="bg-bg rounded-lg flex gap-3 py-3 px-3.5">
          <Image
            alt="info"
            src="/icons/info-circle.svg"
            width={17}
            height={17}
            className="self-start"
          />
          <p className="text-xs text-secondary ">
            الخصم بيتحسب على المصنعية بس — قيمة الذهب بسعر السوق ومفيش عليها
            خصم.
          </p>
        </div>
        <form className="flex gap-3">
          <TextField
            onChange={() => {}}
            className=""
            required
            parent_classname="bg-bg rounded-xl grow"
            placeholder="كود الخصم"
          />
          <ButtonComp
            text="تطبيق"
            className="text-white bg-textprimary rounded-xl font-bold text-sm py-3 px-5"
          />
        </form>
        <ButtonComp
          text="إتمام الشراء"
          className="bg-primary rounded-2xl text-white font-bold text-[15px] py-4.25"
        />
        {isDrawer && (
          <ButtonComp
            text="عرض السلة"
            link="/cart"
            onClick={() => setOpen!(false)}
            className="bg-bg text-textprimary w-full font-bold py-4.25 rounded-2xl"
          />
        )}
        {!isDrawer && (
          <div className="flex justify-evenly">
            {trustContent.map((cont) => (
              <div className="flex flex-col gap-1 items-center" key={cont.id}>
                <Image
                  alt={cont.title}
                  src={cont.icon}
                  width={18}
                  height={18}
                />
                <p className="text-secondary text-[10.5px] font-medium">
                  {cont.title}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const trustContent = [
  {
    id: "official-stamp",
    title: "دمغة رسمية",
    icon: "/icons/verify-gray.svg",
    description: "جميع القطع مدموغة وموثوقة رسمياً",
  },
  {
    id: "insured-shipping",
    title: "شحن مؤمن",
    icon: "/icons/truck-tick-gray.svg",
    description: "شحن آمن ومؤمن عليه بالكامل حتى الاستلام",
  },
  {
    id: "easy-returns",
    title: "استبدال ١٤ يوم",
    icon: "/icons/refresh.svg",
    description: "إمكانية الاستبدال خلال ١٤ يوماً من تاريخ الشراء",
  },
];
