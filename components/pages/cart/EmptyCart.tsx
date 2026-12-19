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
      <div className="mb-7 flex size-[118px] items-center justify-center rounded-full bg-[#FBF7E9]">
        <Image
          src="/icons/inner.svg"
          alt=""
          aria-hidden="true"
          width={84}
          height={84}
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
        className={`mt-3 text-sm leading-6 text-secondary ${
          isDrawer ? "max-w-[280px]" : "max-w-[460px]"
        }`}>
        {isDrawer
          ? "ضيف أول قطعة وهتلاقي هنا سعر الذهب والمصنعية مفصولين قبل ما تكمّل."
          : "اختار من تشكيلتنا واضفها للسلة — الأسعار بتتحسب لحظياً بسعر الذهب النهاردة، والمصنعية بتبان لوحدها في كل قطعة."}
      </p>
      <div
        className={`mt-7 flex items-center justify-center gap-3 ${
          isDrawer ? "w-full" : "flex-col sm:flex-row"
        }`}>
        {!isDrawer && (
          <Link
            href="/products"
            onClick={onNavigate}
            className="flex h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-bg px-4 text-[15px] font-bold text-textprimary transition hover:bg-border sm:w-[164px]">
            <span className="whitespace-nowrap">تسوّق بالعيار</span>
            <Image
              src="/icons/ranking-dark.svg"
              alt=""
              aria-hidden="true"
              width={18}
              height={18}
            />
          </Link>
        )}
        <Link
          href="/products"
          onClick={onNavigate}
          className={`flex h-[50px] items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-[15px] font-bold text-white transition hover:bg-theme ${
            isDrawer ? "w-full max-w-[174px]" : "w-full sm:w-[157px]"
          }`}>
          <span className="whitespace-nowrap">تسوق الآن</span>
          <Image
            src="/icons/shopping-cart.svg"
            alt=""
            aria-hidden="true"
            width={18}
            height={18}
          />
        </Link>
      </div>
    </section>
  );
}
