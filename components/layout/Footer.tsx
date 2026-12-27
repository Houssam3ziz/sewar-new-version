import Image from "next/image";
import Link from "next/link";
import type { StoreConfig } from "@/interfaces/services/webApi";
import { getStorefrontCategories } from "@/services/storefront";
import {
  getMailtoHref,
  getSafeHttpUrl,
  getSocialLinks,
  getTelHref,
} from "@/constants/contactDetails";
import SocialIcon from "./SocialIcon";

type FooterLink = { label: string; href: string };
type FooterColumn = { title: string; links: FooterLink[] };

/** Footer `route` keys (backend Menus::ROUTES, WEB-API § GET /menus) → app routes. */
const footerRoutes: Record<string, string> = {
  home: "/",
  categories: "/categories",
  products: "/products",
  karats: "/products",
  new: "/products?sort=newest",
  offers: "/products?has_making_discount=1",
  account: "/account",
  wishlist: "/account/wishlist",
  track: "/track",
};

function getFooterHref(
  type: string,
  target: string,
  store: StoreConfig,
): string | null {
  if (!target) return null;
  if (type === "page") return `/pages/${encodeURIComponent(target)}`;
  if (type === "product") return `/products/${encodeURIComponent(target)}`;
  if (type === "category") {
    const params = new URLSearchParams({ "category[]": target });
    return `/products?${params.toString()}`;
  }
  if (type === "route") {
    if (target === "wishlist" && !store.features?.wishlist) return null;
    if (target === "contact") return "/contact";
    return footerRoutes[target] ?? null;
  }
  if (type === "url") {
    // A site path "/…" (not protocol-relative "//…") or an absolute http(s) URL.
    if (target.startsWith("/") && !target.startsWith("//")) return target;
    return getSafeHttpUrl(target);
  }
  return null;
}

function isExternalHref(href: string) {
  return !href.startsWith("/") || href.startsWith("//");
}

type StorefrontPageLink = { slug: string; title: string };

/** Figma fallback columns (482:5308 «عن …», 482:5302 «التصنيفات», 482:5296 «خدمة العملاء»). */
async function getFooterColumns(
  store: StoreConfig,
  pages: StorefrontPageLink[],
): Promise<FooterColumn[]> {
  if ((store.footer_columns?.length ?? 0) > 0) {
    return store.footer_columns
      .map((column) => ({
        title: column.title,
        links: column.links.flatMap((link) => {
          const href = getFooterHref(link.type, link.target, store);
          return href ? [{ label: link.label, href }] : [];
        }),
      }))
      .filter((column) => column.links.length > 0);
  }

  let categories: Awaited<ReturnType<typeof getStorefrontCategories>> = [];
  try {
    categories = await getStorefrontCategories();
  } catch (error) {
    console.error("Failed to load footer categories:", error);
  }

  const slugs = new Set(pages.map((page) => page.slug));
  // A CMS page link shows only when that slug is published (GET /pages).
  const pageLink = (slug: string, label: string): FooterLink[] =>
    slugs.has(slug) ? [{ label, href: `/pages/${slug}` }] : [];

  const about: FooterColumn = {
    title: `عن ${store.name}`,
    links: [
      ...pageLink("story", "قصتنا"),
      ...((store.showrooms?.length ?? 0) > 0 || store.address
        ? [{ label: "المعرض", href: "/#showroom" }]
        : []),
      ...pageLink("hallmark", "شهادات الدمغة"),
      { label: "تواصل معنا", href: "/contact" },
    ],
  };

  const categoriesColumn: FooterColumn = {
    title: "التصنيفات",
    links: categories.map((category) => ({
      label: category.name,
      href: `/products?${new URLSearchParams({
        "category[]": category.slug,
      }).toString()}`,
    })),
  };

  const service: FooterColumn = {
    title: "خدمة العملاء",
    links: [
      { label: "تتبع الطلب", href: "/track" },
      ...pageLink("shipping", "الشحن والتوصيل"),
      // /pages/returns renders store.returns even without a CMS page.
      ...(slugs.has("returns") || store.returns
        ? [{ label: "الاستبدال والاسترجاع", href: "/pages/returns" }]
        : []),
      ...pageLink("faq", "الأسئلة الشائعة"),
    ],
  };

  return [about, categoriesColumn, service].filter(
    (column) => column.links.length > 0,
  );
}

const linkClass =
  "min-w-0 break-all text-[11px] leading-[1.65] text-white/60 not-first:before:me-1.5 not-first:before:content-['·'] sm:text-[13px] sm:leading-[1.45] sm:text-secondary sm:not-first:before:content-none";
const brandButtonClass =
  "flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-white/10 text-white transition hover:bg-white/20";

export default async function Footer({
  store,
  pages = [],
}: {
  store: StoreConfig | null;
  /** GET /pages — CMS links show only for published slugs. */
  pages?: StorefrontPageLink[];
}) {
  const columns = store ? await getFooterColumns(store, pages) : [];
  const socials = getSocialLinks(store);
  const paymentLabels = store?.payment_labels ?? [];
  const tagline = store?.tagline || store?.description;
  const storeName = store?.name || "سِوار";
  // Figma 482:5317 order (RTL): website · email · call.
  const contactButtons = [
    {
      key: "website",
      label: "الموقع",
      href: getSafeHttpUrl(store?.contacts?.website),
      icon: "/icons/global.svg",
    },
    {
      key: "email",
      label: "راسلنا",
      href: getMailtoHref(store?.contacts?.email),
      icon: "/icons/sms.svg",
    },
    {
      key: "phone",
      label: "اتصل بينا",
      href: getTelHref(store?.contacts?.phone),
      icon: "/icons/call-white.svg",
    },
  ].filter((button): button is typeof button & { href: string } =>
    Boolean(button.href),
  );

  return (
    <footer className="mt-auto bg-bDeep px-5 pb-7 pt-8 sm:px-8 sm:pb-8.5 sm:pt-10 lg:px-20 lg:pt-14">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 sm:gap-8.5">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4 lg:gap-15">
          <div className="mb-2 flex flex-col items-start gap-3 sm:mb-0 sm:gap-3.5">
            <Link href="/" aria-label={storeName}>
              <Image
                alt={storeName}
                src={store?.logo?.dark || store?.logo?.light || "/logo.svg"}
                width={82}
                height={58}
                unoptimized
                className="h-14.5 w-20.5 object-contain"
              />
            </Link>
            {tagline && (
              <p className="text-[11.5px] leading-[1.7] text-white/70 sm:text-[13px] sm:leading-[1.45] sm:text-secondary">
                {tagline}
              </p>
            )}
            {contactButtons.length > 0 && (
              <ul aria-label="تواصل معنا" className="mt-1.5 flex flex-wrap gap-2.5 sm:mt-0">
                {contactButtons.map((button) => (
                  <li key={button.key}>
                    <a
                      href={button.href}
                      aria-label={button.label}
                      title={button.label}
                      {...(button.key === "website"
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                      className={brandButtonClass}>
                      <Image alt="" aria-hidden="true" src={button.icon} width={18} height={18} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {socials.length > 0 && (
              <ul aria-label="تابعنا" className="flex flex-wrap gap-2">
                {socials.map((social) => (
                  <li key={social.network}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.label}
                      title={social.label}
                      className={`${brandButtonClass} size-9! rounded-xl! text-white/80`}>
                      <SocialIcon network={social.network} size={16} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-1.25 sm:gap-3">
              <h5 className="text-[12.5px] font-bold leading-[1.45] text-white sm:text-[15px]">
                {column.title}
              </h5>
              {/* Mobile design (482:12685): one wrapped line of «·»-separated links; sm+: a column. */}
              <div className="flex flex-wrap gap-x-1.5 gap-y-0.5 sm:flex-col sm:gap-3">
                {column.links.map((link) =>
                  isExternalHref(link.href) ? (
                    <a className={linkClass} href={link.href} key={`${link.label}:${link.href}`}>
                      {link.label}
                    </a>
                  ) : (
                    <Link className={linkClass} href={link.href} key={`${link.label}:${link.href}`}>
                      {link.label}
                    </Link>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 h-px w-full bg-white/14 sm:mt-0 sm:bg-white/12" />
        <div className="flex flex-col items-center gap-2 text-center text-[10.5px] leading-[1.45] text-white/55 sm:flex-row sm:justify-between sm:text-start sm:text-[12.5px] sm:text-secondary">
          <p>
            © {new Date().getFullYear().toLocaleString("ar-EG", { useGrouping: false })}{" "}
            {storeName} — جميع الحقوق محفوظة
          </p>
          {paymentLabels.length > 0 && <p>{paymentLabels.join(" · ")}</p>}
        </div>
      </div>
    </footer>
  );
}
