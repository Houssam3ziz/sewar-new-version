import type { StorefrontPage, StoreReturns } from "@/interfaces/services/webApi";
import { covertToArabicNumber } from "@/utils/formatters";

function ReturnsSummary({ returns }: { returns: StoreReturns }) {
  if (!returns.enabled) {
    return (
      <section className="rounded-2xl bg-bg p-5 sm:p-6">
        <h2 className="text-base font-bold text-textprimary">الاسترجاع</h2>
        <p className="mt-2 text-sm leading-7 text-secondary">
          الطلبات دي مش بترجع.
        </p>
        {returns.note && (
          <p className="mt-2 text-sm leading-7 text-secondary">{returns.note}</p>
        )}
      </section>
    );
  }

  const exclusions = [
    returns.excludes_engraved && "القطع المحفور عليها",
    returns.excludes_bullion && "السبائك والجنيهات الدهب",
  ].filter((item): item is string => Boolean(item));

  return (
    <section className="rounded-2xl bg-bg p-5 sm:p-6">
      <h2 className="text-base font-bold text-textprimary">الاسترجاع</h2>
      <ul className="mt-3 list-disc space-y-2 ps-5 text-sm leading-7 text-secondary">
        <li>
          الاسترجاع متاح خلال {covertToArabicNumber(returns.window_days)} يوم
          من الاستلام.
        </li>
        <li>
          {returns.shipping_paid_by === "store"
            ? "مصاريف شحن المرتجع على المتجر."
            : "مصاريف شحن المرتجع على العميل."}
        </li>
        {exclusions.length > 0 && (
          <li>مش بيترجع: {exclusions.join(" و")}.</li>
        )}
      </ul>
      {returns.note && (
        <p className="mt-3 text-sm leading-7 text-secondary">{returns.note}</p>
      )}
    </section>
  );
}

export default function PolicyPage({
  page,
  returns,
}: {
  /** Null on the returns page of a store with no CMS page: the policy block stands alone. */
  page: StorefrontPage | null;
  returns: StoreReturns | null;
}) {
  return (
    <main className="px-4 py-10 sm:px-8 sm:py-14 lg:px-20">
      <article className="mx-auto flex max-w-3xl flex-col gap-6">
        <h1 className="text-2xl font-black text-textprimary sm:text-[34px]">
          {page?.title ?? "سياسة الاسترجاع"}
        </h1>
        {returns && <ReturnsSummary returns={returns} />}
        {/* body_html is sanitised server-side (WEB-API § GET /pages/{slug}); rendered like the product info sections. */}
        {page && (
          <div
            className="space-y-3 text-sm leading-7 text-secondary sm:text-[15px] [&_h2]:font-bold [&_h2]:text-textprimary [&_h3]:font-bold [&_h3]:text-textprimary [&_h4]:font-bold [&_h4]:text-textprimary [&_ul]:list-disc [&_ul]:ps-5 [&_ol]:list-decimal [&_ol]:ps-5 [&_a]:text-theme [&_a]:underline [&_img]:max-w-full [&_img]:rounded-xl [&_table]:w-full [&_td]:border [&_td]:border-border [&_td]:p-2 [&_th]:border [&_th]:border-border [&_th]:p-2"
            dangerouslySetInnerHTML={{ __html: page.body_html }}
          />
        )}
      </article>
    </main>
  );
}
