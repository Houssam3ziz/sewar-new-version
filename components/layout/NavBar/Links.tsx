"use client";

import { getNavLinkPath, navlinks } from "@/constants/navLinks";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useEffect } from "react";
import { useMobileNavPanel } from "./mobilePanel";
import { useAuthStore } from "@/config/zustand/authStore";

function isActive(currentPath: string, link: string) {
  // A filtered link (العروض → /products?…) isn't "the" products page: never mark it active.
  if (link.includes("?")) return false;
  const path = getNavLinkPath(link);
  if (path === "/") return currentPath === "/";
  return currentPath === path || currentPath.startsWith(`${path}/`);
}

/** Figma "new-dot" (482:4736): 6px gold dot after a new nav item. */
function NewDot() {
  return (
    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-primary" />
  );
}

export default function Links({
  wishlistEnabled,
}: {
  wishlistEnabled: boolean;
}) {
  const currentPath = usePathname();
  return (
    <>
      <nav className="hidden gap-7.5 text-[14.5px] xl:order-2 xl:ms-7 xl:flex">
        {navlinks.map((link) => (
          <Link
            aria-current={isActive(currentPath, link.link) ? "page" : undefined}
            className={`flex items-center gap-1.5 leading-[1.4] ${
              isActive(currentPath, link.link)
                ? "font-bold text-theme"
                : link.isNew
                  ? "font-medium text-theme"
                  : "font-medium text-textprimary"
            }`}
            href={link.link}
            key={link.link}>
            <p className="text-nowrap">{link.name}</p>
            {link.isNew && <NewDot />}
          </Link>
        ))}
      </nav>
      <MobileLinks currentPath={currentPath} wishlistEnabled={wishlistEnabled} />
    </>
  );
}

function MobileLinks({
  currentPath,
  wishlistEnabled,
}: {
  currentPath: string;
  wishlistEnabled: boolean;
}) {
  const signedIn = useAuthStore(
    (state) => state.status === "authenticated" && state.customer !== null,
  );
  // Design: the mobile header keeps only menu · logo · cart · search, so the account and
  // wishlist links live in this menu (same targets as AccountLink / WishlistLink).
  const links = [
    ...navlinks,
    ...(wishlistEnabled
      ? [{ name: "المفضلة", link: signedIn ? "/account/wishlist" : "/account" }]
      : []),
    { name: "حسابي", link: signedIn ? "/account/orders" : "/account" },
  ];
  const isOpen = useMobileNavPanel((state) => state.activePanel === "menu");
  const toggle = useMobileNavPanel((state) => state.toggle);
  const close = useMobileNavPanel((state) => state.close);

  // Any navigation (menu link, search, back button) closes the open panel.
  useEffect(() => {
    close();
  }, [currentPath, close]);

  return (
    <div className="relative col-start-1 row-start-1 justify-self-start xl:order-2 xl:hidden">
      <button
        type="button"
        aria-label={isOpen ? "إغلاق القائمة" : "فتح القائمة"}
        aria-expanded={isOpen}
        aria-controls="mobile-storefront-navigation"
        onClick={() => toggle("menu")}
        className="flex size-10 items-center justify-center rounded-full bg-bg">
        {isOpen ? (
          <X aria-hidden="true" size={19} />
        ) : (
          <Image alt="" aria-hidden="true" src="/icons/menu.svg" width={18} height={18} />
        )}
      </button>
      {isOpen && (
        <nav
          id="mobile-storefront-navigation"
          aria-label="القائمة الرئيسية"
          className="absolute inset-s-0 top-full z-50 mt-2 flex w-52 flex-col rounded-2xl border border-border bg-white p-2 shadow-xl">
          {links.map((link) => (
            <Link
              aria-current={isActive(currentPath, link.link) ? "page" : undefined}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-3 text-sm ${
                isActive(currentPath, link.link)
                  ? "bg-bg font-bold text-theme"
                  : "isNew" in link && link.isNew
                    ? "font-medium text-theme"
                    : "font-medium text-textprimary"
              }`}
              href={link.link}
              key={link.name}
              onClick={close}>
              {link.name}
              {"isNew" in link && link.isNew && <NewDot />}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
