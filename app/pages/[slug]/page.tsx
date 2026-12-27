import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import PolicyPage from "@/components/pages/policy";
import { getStorefrontPage } from "@/services/storefront";
import { getStoreOrNull } from "@/services/store";

const loadPage = cache(getStorefrontPage);
const RETURNS_SLUG = "returns";

function readSlug(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export async function generateMetadata({
  params,
}: PageProps<"/pages/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = await loadPage(readSlug(slug));

  if (page) return { title: page.title };
  return readSlug(slug) === RETURNS_SLUG ? { title: "سياسة الاسترجاع" } : {};
}

export default async function StorefrontContentPage({
  params,
}: PageProps<"/pages/[slug]">) {
  const { slug } = await params;
  const [page, store] = await Promise.all([
    loadPage(readSlug(slug)),
    getStoreOrNull(),
  ]);
  const isReturns = (page?.slug ?? readSlug(slug)) === RETURNS_SLUG;
  const returns = isReturns ? (store?.returns ?? null) : null;
  // A store without a CMS returns page still has its structured return policy.
  if (!page && !returns) notFound();

  return <PolicyPage page={page} returns={returns} />;
}
