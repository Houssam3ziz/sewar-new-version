import type { Metadata } from "next";
import ContactPage from "@/components/pages/contact";
import { getStoreOrNull } from "@/services/store";
import { getStorefrontPage, getStorefrontPages } from "@/services/storefront";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description: "أرقام التليفون والواتساب والعنوان ومواعيد العمل.",
};

const CONTACT_SLUG = "contact";

export default async function Contact() {
  const [store, pages] = await Promise.all([
    getStoreOrNull(),
    getStorefrontPages(),
  ]);
  // Optional CMS body (WEB-API §10): only when the store published a "contact" page.
  let page = null;
  if (pages.some((item) => item.slug === CONTACT_SLUG)) {
    try {
      page = await getStorefrontPage(CONTACT_SLUG);
    } catch (error) {
      console.error("Failed to load the contact page body:", error);
    }
  }

  return <ContactPage store={store} page={page} />;
}
