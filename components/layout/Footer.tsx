import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  RefreshCw,
  ShieldCheck,
  Truck,
  type LucideIcon,
} from "lucide-react";
import type { StoreConfig, TrustBadge } from "@/interfaces/services/webApi";
import { getStoreTrustBadges } from "@/constants/TrustBar";
import { getStorefrontCategories } from "@/services/storefront";

const badgeIcons: Record<TrustBadge["icon"], LucideIcon> = {
  hallmark: BadgeCheck,
  returns: RefreshCw,
  shipping: Truck,
  certificate: BadgeCheck,
  secure: ShieldCheck,
};

type FooterLink = { label: string; href: string };
type FooterColumn = { title: string; links: FooterLink[] };

/** Footer `route` keys (backend Menus::ROUTES, WEB-API § GET /menus) → app routes. */
const footerRoutes: Record<string, string> = {
  home: "/",
  categories: "/products",
  products: "/products",
  karats: "/products",
  new: "/products?sort=newest",
  offers: "/products",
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
    // No contact page is guaranteed (a CMS slug a store may lack): use its WhatsApp / phone.
    if (target === "contact") return getContactHref(store);
    return footerRoutes[target] ?? null;
  }
  if (type === "url") {
    // A site path "/…" (not protocol-relative "//…") or an absolute http(s) URL.
    if (target.startsWith("/") && !target.startsWith("//")) return target;
    try {
      const url = new URL(target);
      return url.protocol === "https:" || url.protocol === "http:"
        ? url.toString()
        : null;
    } catch {
      return null;
    }
  }
  return null;
}

function getContactHref(store: StoreConfig): string | null {
  const { phone, whatsapp } = store.contacts ?? {};
  if (whatsapp) {
    return `https://wa.me/${whatsapp.replace(/\D/g, "").replace(/^00/, "")}`;
  }
  return phone ? `tel:${phone.replace(/\s/g, "")}` : null;
}

function isExternalHref(href: string) {
  return !href.startsWith("/") || href.startsWith("//");
}

function getContactLinks(store: StoreConfig): FooterLink[] {
  const { phone, email, website, whatsapp } = store.contacts ?? {};
  const links: FooterLink[] = [];

  if (phone) links.push({ label: phone, href: `tel:${phone}` });
  if (email) links.push({ label: email, href: `mailto:${email}` });
  if (whatsapp) {
    const phoneNumber = whatsapp.replace(/\D/g, "").replace(/^00/, "");
    if (phoneNumber) {
      links.push({
        label: "واتساب",
        href: `https://wa.me/${phoneNumber}`,
      });
    }
  }
  if (website) {
    try {
      const url = new URL(website);
      if (url.protocol === "https:" || url.protocol === "http:") {
        links.push({ label: website, href: url.toString() });
      }
    } catch {
      return links;
    }
  }

  return links;
}

async function getFooterColumns(store: StoreConfig): Promise<FooterColumn[]> {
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

  const columns: FooterColumn[] = [];
  if (categories.length > 0) {
    columns.push({
      title: "التصنيفات",
      links: categories.map((category) => ({
        label: category.name,
        href: `/products?${new URLSearchParams({
          "category[]": category.slug,
        }).toString()}`,
      })),
    });
  }

  if ((store.policies?.length ?? 0) > 0) {
    columns.push({
      title: "السياسات",
      links: store.policies.map((policy) => ({
        label: policy.title,
        href: `/pages/${encodeURIComponent(policy.slug)}`,
      })),
    });
  }

  const contactLinks = getContactLinks(store);
  if (contactLinks.length > 0) {
    columns.push({ title: "تواصل معنا", links: contactLinks });
  }

  return columns;
}

export default async function Footer({
  store,
}: {
  store: StoreConfig | null;
}) {
  const columns = store ? await getFooterColumns(store) : [];
  const socials = store?.social
    ? Object.entries(store.social).filter(
        (entry): entry is [string, string] => {
          if (!entry[1]) return false;
          try {
            const url = new URL(entry[1]);
            return url.protocol === "https:" || url.protocol === "http:";
          } catch {
            return false;
          }
        },
      )
    : [];
  const paymentLabels = store?.payment_labels ?? [];
  const trustBadges = getStoreTrustBadges(store);
  const socialLabels: Record<string, string> = {
    facebook: "FB",
    instagram: "IG",
    tiktok: "TT",
    youtube: "YT",
    x: "X",
  };

  return (
    <footer className="bg-bDeep px-5 sm:px-8 lg:px-20">
      <div className="grid grid-cols-1 gap-5 border-b border-b-white/12 pb-6 pt-8 sm:grid-cols-2 sm:gap-8 sm:pb-8 sm:pt-10 lg:grid-cols-4 lg:gap-15 lg:pb-8.5 lg:pt-14">
        <div className="flex flex-col items-center gap-3.5 text-center sm:items-start sm:text-start">
          <Image
            alt={store?.name || "سِوار"}
            src={store?.logo?.dark || store?.logo?.light || "/logo.svg"}
            width={82}
            height={58}
            unoptimized
          />
          {(store?.tagline || store?.description) && (
            <p className="text-secondary text-[13px] leading-[1.45] sm:max-w-10/12">
              {store?.tagline || store?.description}
            </p>
          )}
          {socials.length > 0 && (
            <div className="flex gap-2.5">
              {socials.map(([name, href]) => (
                <a
                  className="flex size-10 cursor-pointer items-center justify-center rounded-[13px] bg-white/10 text-xs font-bold text-white"
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={name}>
                  {socialLabels[name] ?? name}
                </a>
              ))}
            </div>
          )}
        </div>
        {columns.map((column) => (
          <div key={column.title} className="col-span-1 flex flex-col gap-1.5 lg:gap-3">
            <h5 className="font-bold text-sm leading-[1.45] text-white sm:text-[15px]">{column.title}</h5>
            {/* Mobile design: one wrapped line of «·»-separated links; sm+: a column. */}
            <div className="flex flex-wrap gap-x-1.5 gap-y-1 sm:flex-col sm:gap-2 lg:gap-3">
            {column.links.map((link) =>
              isExternalHref(link.href) ? (
                <a
                  className="min-w-0 break-all text-[12px] leading-[1.45] text-secondary not-first:before:me-1.5 not-first:before:content-['·'] sm:text-[13px] sm:not-first:before:content-none"
                  href={link.href}
                  key={`${link.label}:${link.href}`}>
                  {link.label}
                </a>
              ) : (
                <Link
                  className="min-w-0 break-all text-[12px] leading-[1.45] text-secondary not-first:before:me-1.5 not-first:before:content-['·'] sm:text-[13px] sm:not-first:before:content-none"
                  href={link.href}
                  key={`${link.label}:${link.href}`}>
                  {link.label}
                </Link>
              ),
            )}
            </div>
          </div>
        ))}
      </div>
      {trustBadges.length > 0 && (
        <ul className="flex flex-wrap gap-x-5 gap-y-2 border-b border-b-white/12 py-5">
          {trustBadges.map((badge) => {
            const Icon = badgeIcons[badge.icon] ?? BadgeCheck;

            return (
              <li
                key={badge.key}
                className="flex items-center gap-1.5 text-[12px] text-secondary sm:text-[13px]">
                <Icon
                  aria-hidden="true"
                  size={16}
                  strokeWidth={1.7}
                  className="shrink-0 text-theme"
                />
                <span>{badge.label}</span>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex flex-col items-center gap-2 py-5 text-center text-[11px] leading-[1.45] text-secondary sm:flex-row sm:justify-between sm:py-8 sm:text-start sm:text-[12.5px] lg:py-8.5">
        <p>
          © {new Date().getFullYear().toLocaleString("ar-EG", { useGrouping: false })}{" "}
          {store?.name || "سِوار"} — جميع الحقوق
          محفوظة
        </p>
        {paymentLabels.length > 0 && <p>{paymentLabels.join(" · ")}</p>}
      </div>
    </footer>
  );
}
