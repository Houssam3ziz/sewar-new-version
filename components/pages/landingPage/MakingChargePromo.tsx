import ButtonComp from "@/components/button";
import { resolveHomeLink } from "./homeLink";
import {
  getCatalogFacetsSummary,
  getHomePromo,
  getStorefrontPages,
} from "@/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";

interface PromoContent {
  badge: string | null;
  title: string;
  body: string | null;
  cta: { label: string; href: string } | null;
}

/**
 * GET /home `promo` section when the store set one; otherwise a generic card when
 * GET /products facets count pieces with a making discount; else nothing.
 */
async function loadPromo(hasShowroom: boolean): Promise<PromoContent | null> {
  const promo = await getHomePromo();
  if (promo) {
    const pages = promo.cta?.link?.type === "page" ? await getStorefrontPages() : [];
    const href = promo.cta
      ? resolveHomeLink(promo.cta.link, {
          pageSlugs: pages.map((page) => page.slug),
          hasShowroom,
        })
      : null;
    return {
      badge: promo.badge,
      title: promo.title,
      body: promo.body,
      cta: promo.cta && href ? { label: promo.cta.label, href } : null,
    };
  }

  try {
    const { makingDiscountCount } = await getCatalogFacetsSummary();
    if (makingDiscountCount <= 0) return null;
    return {
      badge: null,
      title: "خصومات على المصنعية",
      body: `${covertToArabicNumber(makingDiscountCount)} قطعة عليها خصم — سعر الذهب زي ما هو، الخصم على أجر الصنعة بس`,
      cta: { label: "تسوّق العرض", href: "/products?has_making_discount=1" },
    };
  } catch (error) {
    console.error("Failed to check making discounts:", error);
    return null;
  }
}

export default async function MakingChargePromo({ hasShowroom }: { hasShowroom: boolean }) {
  const promo = await loadPromo(hasShowroom);
  if (!promo) return null;

  return (
    <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-bg p-5 sm:flex-row sm:items-center sm:p-7 lg:min-h-50 lg:rounded-[26px] lg:px-12">
      <div className="flex flex-col gap-2">
        {promo.badge && (
          <div className="self-start w-max bg-primary font-bold text-[11.5px] px-3 text-white py-1.5 rounded-full">
            {promo.badge}
          </div>
        )}
        <h2 className="text-2xl font-black leading-[1.2] sm:text-[36px]">
          {promo.title}
        </h2>
        {promo.body && <p className="text-sm text-secondary">{promo.body}</p>}
      </div>
      {promo.cta && (
        <ButtonComp
          className="w-full rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white sm:h-14 sm:w-auto sm:rounded-2xl sm:px-8 sm:py-0 sm:text-[15.5px]"
          link={promo.cta.href}
          text={promo.cta.label}
          type="button"
        />
      )}
    </div>
  );
}
