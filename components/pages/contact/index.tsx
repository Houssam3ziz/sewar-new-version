import {
  Clock,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Store,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import type { StoreConfig, StorefrontPage } from "@/interfaces/services/webApi";
import {
  getMailtoHref,
  getMapHref,
  getSafeHttpUrl,
  getSocialLinks,
  getTelHref,
  getWhatsappHref,
} from "@/constants/contactDetails";
import SocialIcon from "@/components/layout/SocialIcon";

type ContactMethod = {
  key: string;
  label: string;
  value: string;
  href: string;
  icon: LucideIcon;
  external?: boolean;
  /** Phone numbers / emails / URLs read left-to-right. */
  ltr?: boolean;
};

const cardClass = "rounded-[22px] border border-border bg-white";

function getHostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function getContactMethods(store: StoreConfig): ContactMethod[] {
  const { phone, whatsapp, email, website } = store.contacts ?? {};
  const methods: ContactMethod[] = [];
  const tel = getTelHref(phone);
  if (phone && tel) {
    methods.push({ key: "phone", label: "اتصل بينا", value: phone, href: tel, icon: Phone, ltr: true });
  }
  const wa = getWhatsappHref(whatsapp);
  if (whatsapp && wa) {
    methods.push({ key: "whatsapp", label: "واتساب", value: whatsapp, href: wa, icon: MessageCircle, external: true, ltr: true });
  }
  const mailto = getMailtoHref(email);
  if (email && mailto) {
    methods.push({ key: "email", label: "الإيميل", value: email, href: mailto, icon: Mail, ltr: true });
  }
  const site = getSafeHttpUrl(website);
  if (site) {
    methods.push({ key: "website", label: "الموقع الإلكتروني", value: getHostname(site), href: site, icon: Globe, external: true, ltr: true });
  }
  return methods;
}

function IconBox({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-bg text-theme">
      <Icon aria-hidden="true" size={20} strokeWidth={1.7} />
    </span>
  );
}

function InfoRow({
  icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <IconBox icon={icon} />
      <div className="min-w-0">
        <p className="text-xs text-secondary">{label}</p>
        <div className="mt-0.5 text-[14.5px] font-medium leading-[1.6] text-textprimary">
          {children}
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-3 text-lg font-black text-textprimary sm:mb-4 sm:text-xl">
      {children}
    </h2>
  );
}

export default function ContactPage({
  store,
  page,
}: {
  /** Null when GET /store failed. */
  store: StoreConfig | null;
  /** CMS "contact" page, when the store published one. */
  page: StorefrontPage | null;
}) {
  const methods = store ? getContactMethods(store) : [];
  const showrooms = (store?.showrooms ?? []).filter((showroom) => showroom.name || showroom.address);
  const address = store?.address?.trim() || null;
  const workingHours = store?.working_hours?.trim() || null;
  const socials = getSocialLinks(store);
  const storeMap = getMapHref(null, address);
  const isEmpty =
    methods.length === 0 &&
    showrooms.length === 0 &&
    !address &&
    !workingHours &&
    socials.length === 0 &&
    !page;

  return (
    <main className="w-full flex-1 bg-white">
      <section className="bg-bg">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col px-4 pb-6 pt-6 sm:px-8 sm:pb-[30px] sm:pt-[34px] lg:px-20">
          <h1 className="text-[26px] font-black leading-[1.25] text-textprimary sm:text-[30px]">
            تواصل معنا
          </h1>
          <p className="mt-1.5 text-[13.5px] leading-[1.45] text-secondary">
            {store
              ? `كلّم ${store.name} بالطريقة اللي تناسبك.`
              : "كلّمنا بالطريقة اللي تناسبك."}
          </p>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 pb-16 pt-6 sm:px-8 sm:pt-8 lg:px-20">
        {!store ? (
          <EmptyState text="تعذر تحميل بيانات التواصل حالياً. جرّب تاني." />
        ) : isEmpty ? (
          <EmptyState text="بيانات التواصل هتتضاف قريب" />
        ) : (
          <>
            {methods.length > 0 && (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                {methods.map((method) => (
                  <li key={method.key}>
                    <a
                      href={method.href}
                      {...(method.external ? { target: "_blank", rel: "noreferrer" } : {})}
                      className={`${cardClass} flex h-full items-center gap-3 p-4 transition hover:border-primary sm:p-5`}>
                      <IconBox icon={method.icon} />
                      <span className="min-w-0">
                        <span className="block text-xs text-secondary">{method.label}</span>
                        <span
                          dir={method.ltr ? "ltr" : undefined}
                          title={method.value}
                          className="mt-0.5 block truncate text-end text-[14.5px] font-bold text-textprimary">
                          {method.value}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {(address || workingHours || socials.length > 0) && (
              <section className={`${cardClass} flex flex-col gap-5 p-5 sm:p-6`}>
                {(address || workingHours) && (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {address && (
                      <InfoRow icon={MapPin} label="العنوان">
                        <p>{address}</p>
                        {storeMap && (
                          <MapLink href={storeMap} />
                        )}
                      </InfoRow>
                    )}
                    {workingHours && (
                      <InfoRow icon={Clock} label="مواعيد العمل">
                        <p>{workingHours}</p>
                      </InfoRow>
                    )}
                  </div>
                )}
                {socials.length > 0 && (
                  <div
                    className={`flex flex-wrap items-center gap-3 ${address || workingHours ? "border-t border-border pt-5" : ""}`}>
                    <p className="text-sm font-bold text-textprimary">تابعنا</p>
                    <ul className="flex flex-wrap gap-2.5">
                      {socials.map((social) => (
                        <li key={social.network}>
                          <a
                            href={social.href}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={social.label}
                            title={social.label}
                            className="flex size-10 items-center justify-center rounded-[13px] bg-bg text-textprimary transition hover:text-theme">
                            <SocialIcon network={social.network} />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {showrooms.length > 0 && (
              <section>
                <SectionTitle>{showrooms.length > 1 ? "معارضنا" : "معرضنا"}</SectionTitle>
                <ul className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
                  {showrooms.map((showroom, index) => {
                    const tel = getTelHref(showroom.phone);
                    const map = getMapHref(showroom.geo, showroom.address);
                    return (
                      <li
                        key={`${showroom.name}-${index}`}
                        className={`${cardClass} flex flex-col gap-4 p-5 sm:p-6`}>
                        <div className="flex items-center gap-3">
                          <IconBox icon={Store} />
                          <h3 className="text-base font-bold text-textprimary">
                            {showroom.name || "المعرض"}
                          </h3>
                        </div>
                        {showroom.address && (
                          <InfoRow icon={MapPin} label="العنوان">
                            <p>{showroom.address}</p>
                            {map && <MapLink href={map} />}
                          </InfoRow>
                        )}
                        {showroom.hours && (
                          <InfoRow icon={Clock} label="مواعيد العمل">
                            <p>{showroom.hours}</p>
                          </InfoRow>
                        )}
                        {showroom.phone && tel && (
                          <InfoRow icon={Phone} label="التليفون">
                            <a href={tel} dir="ltr" className="hover:text-theme">
                              {showroom.phone}
                            </a>
                          </InfoRow>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {page && (
              <section className={`${cardClass} p-5 sm:p-6`}>
                {page.title && page.title !== "تواصل معنا" && (
                  <SectionTitle>{page.title}</SectionTitle>
                )}
                {/* body_html is sanitised server-side (WEB-API § GET /pages/{slug}), rendered like PolicyPage. */}
                <div
                  className="space-y-3 text-sm leading-7 text-secondary sm:text-[15px] [&_h2]:font-bold [&_h2]:text-textprimary [&_h3]:font-bold [&_h3]:text-textprimary [&_ul]:list-disc [&_ul]:ps-5 [&_ol]:list-decimal [&_ol]:ps-5 [&_a]:text-theme [&_a]:underline [&_img]:max-w-full [&_img]:rounded-xl"
                  dangerouslySetInnerHTML={{ __html: page.body_html }}
                />
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

function MapLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="mt-1 inline-flex items-center gap-1 text-[13px] font-bold text-theme hover:underline">
      افتح على الخريطة
      <ExternalLink aria-hidden="true" size={14} />
    </a>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className={`${cardClass} px-5 py-10 text-center sm:py-14`}>
      <MessageCircle aria-hidden="true" className="mx-auto size-9 text-primary" strokeWidth={1.6} />
      <p className="mx-auto mt-3 max-w-md text-[15px] font-bold text-textprimary">{text}</p>
    </div>
  );
}
