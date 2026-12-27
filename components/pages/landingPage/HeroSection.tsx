import ButtonComp from "@/components/button";
import PriceCards from "./PriceCards";
import { resolveHomeLink, storeHasShowroom } from "./homeLink";
import type { StoreConfig } from "@/interfaces/services/webApi";
import { getHomeHero, getStorefrontPages } from "@/services/storefront";

const primaryCtaClass =
  "w-full cursor-pointer rounded-2xl bg-primary px-6 py-3.5 text-[15.5px] font-bold text-white shadow-[0_10px_24px_-6px_rgba(158,117,26,0.32)] sm:h-14 sm:w-max! sm:px-7.5 sm:py-0";
const secondaryCtaClass =
  "hidden h-14 w-max cursor-pointer items-center rounded-2xl bg-white/14 px-7.5 text-[15.5px] font-bold text-white backdrop-blur-[2px] sm:flex";

/** Hero: GET /home `hero` section when the store set one, else the static design (video + copy). */
export default async function HeroSection({ store }: { store: StoreConfig | null }) {
  const hasShowroom = storeHasShowroom(store);
  const [hero, pages] = await Promise.all([getHomeHero(), getStorefrontPages()]);
  const pageSlugs = pages.map((page) => page.slug);

  const ctas = hero
    ? hero.ctas.flatMap((cta) => {
        const href = resolveHomeLink(cta.link, { pageSlugs, hasShowroom });
        return href ? [{ label: cta.label, href }] : [];
      })
    : [
        { label: "تسوّق الآن", href: "/products" },
        ...(hasShowroom ? [{ label: "زيارة المعرض", href: "/#showroom" }] : []),
      ];
  const headline = hero?.headline ?? "أناقة الذهب بين يديك";
  const showPrices = hero ? hero.showKaratPrices : true;
  const poster = hero ? (hero.video?.poster ?? hero.image ?? undefined) : "/thumb.jpg";

  return (
    <section className="relative flex h-[80vh] min-h-[520px] max-h-[760px] w-full items-end justify-start overflow-hidden transform-3d sm:h-[92vh] sm:min-h-[600px] sm:max-h-[860px] sm:items-center">
      {hero && !hero.video ? (
        hero.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- store-uploaded image on the API host
          <img
            src={hero.image}
            alt=""
            className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover brightness-65"
          />
        ) : (
          <div className="absolute inset-0 z-0 bg-bDeep" />
        )
      ) : (
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={poster}
          className="absolute inset-0 w-full h-full object-cover brightness-65 z-0 pointer-events-none">
          {hero?.video ? (
            <source src={hero.video.url} type={hero.video.mime} />
          ) : (
            <>
              <source src="/videos/hero-bg.mp4" type="video/mp4" />
              <source src="/videos/hero-bg.webm" type="video/webm" />
            </>
          )}
        </video>
      )}
      <div className="relative items-start flex w-full flex-col gap-4 px-5 pb-6 text-end sm:gap-4.5 sm:px-8 sm:pb-0 lg:px-20">
        <h2 className="text-[32px] font-black leading-[1.15] text-white sm:text-[44px] lg:text-[62px]">
          {headline}
        </h2>
        {hero ? (
          hero.subtitle && (
            <p className="max-w-155 text-sm leading-[1.6] text-secondary text-start sm:text-[18px]">
              {hero.subtitle}
            </p>
          )
        ) : (
          <p className="max-w-155 text-sm leading-[1.6] text-secondary text-start sm:text-[18px]">
            تشكيلة فاخرة من الخواتم والغوايش والأطقم — مصنوعة بإتقان ومدموغة
            رسمياً،
            <br className="hidden sm:block" /> بأسعار تتحدّث مع سعر الذهب لحظة
            بلحظة.
          </p>
        )}
        {ctas.length > 0 && (
          <div className="order-1 flex w-full flex-col items-stretch gap-3 sm:order-none sm:w-auto sm:flex-row sm:items-center sm:pt-2.5">
            {ctas.map((cta, index) => (
              <ButtonComp
                key={`${cta.href}-${index}`}
                text={cta.label}
                link={cta.href}
                redirect
                icon={index === 0 ? "/icons/shopping-cart.svg" : undefined}
                className={index === 0 ? primaryCtaClass : secondaryCtaClass}
              />
            ))}
          </div>
        )}
        {showPrices && <PriceCards />}
      </div>
    </section>
  );
}
