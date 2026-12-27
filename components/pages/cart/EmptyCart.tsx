import Image from "next/image";
import Link from "next/link";

export default function EmptyCart({
  isDrawer = false,
  onNavigate,
}: {
  isDrawer?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <section
      aria-labelledby={isDrawer ? "empty-drawer-cart-title" : "empty-cart-title"}
      className={
        isDrawer
          ? "flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-8 text-center"
          : "flex min-h-[440px] w-full flex-col items-center justify-center gap-0 rounded-3xl border border-border bg-white px-5 py-10 text-center sm:px-8"
      }>
      <div
        className={`flex items-center justify-center rounded-full bg-primary/8 ${
          isDrawer ? "mb-6 size-[104px]" : "mb-7 size-[118px]"
        }`}>
        <Image
          src="/icons/Inner.svg"
          alt=""
          aria-hidden="true"
          width={isDrawer ? 74 : 84}
          height={isDrawer ? 74 : 84}
        />
      </div>
      <h2
        id={isDrawer ? "empty-drawer-cart-title" : "empty-cart-title"}
        className={`font-black text-textprimary ${
          isDrawer ? "text-xl" : "text-2xl"
        }`}>
        {isDrawer ? "السلة فاضية" : "سلتك لسه فاضية"}
      </h2>
      <p
        className={`text-secondary ${
          isDrawer
            ? "mt-2.5 max-w-[240px] text-[13px] leading-[1.75]"
            : "mt-3 max-w-[460px] text-sm leading-[1.8]"
        }`}>
        {isDrawer
          ? "ضيف أول قطعة وهتلاقي هنا سعر الذهب والمصنعية مفصولين قبل ما تكمّل."
          : "اختار من تشكيلتنا واضفها للسلة — الأسعار بتتحسب لحظياً بسعر الذهب النهاردة، والمصنعية بتبان لوحدها في كل قطعة."}
      </p>
      <div
        className={`flex items-center justify-center gap-3 ${
          isDrawer ? "mt-6 w-full" : "mt-7 flex-col sm:flex-row"
        }`}>
        <Link
          href="/products"
          onClick={onNavigate}
          className={`flex h-[50px] items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-[15px] font-bold text-white transition hover:bg-theme ${
            isDrawer ? "h-12 w-auto px-6" : "w-full sm:w-[157px]"
          }`}>
          <Image
            src="/icons/shopping-cart.svg"
            alt=""
            aria-hidden="true"
            width={18}
            height={18}
          />
          <span className="whitespace-nowrap">
            {isDrawer ? "تصفّح المنتجات" : "ابدأ التسوق"}
          </span>
        </Link>
        {!isDrawer && (
          <Link
            href="/products"
            onClick={onNavigate}
            className="flex h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-bg px-4 text-[15px] font-bold text-textprimary transition hover:bg-border sm:w-[164px]">
            <Image
              src="/icons/ranking-dark.svg"
              alt=""
              aria-hidden="true"
              width={18}
              height={18}
            />
            <span className="whitespace-nowrap">تسوّق بالعيار</span>
          </Link>
        )}
      </div>
    </section>
  );
}
