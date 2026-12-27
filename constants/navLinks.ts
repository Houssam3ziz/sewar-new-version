/** Header links (Figma 482:4731). Active state matches by pathname only. */
export const navlinks: { name: string; link: string; isNew?: boolean }[] = [
  { name: "الرئيسية", link: "/" },
  { name: "التصنيفات", link: "/categories" },
  // Figma 482:4735: gold label with the "new" dot.
  { name: "حاسبة الميزانية", link: "/budget", isNew: true },
  { name: "العروض", link: "/products?has_making_discount=1" },
  { name: "تتبع الطلب", link: "/track" },
  { name: "تواصل معنا", link: "/contact" },
];

/** Pathname part of a nav link, for the active-state check. */
export function getNavLinkPath(link: string) {
  return link.split("?")[0];
}
