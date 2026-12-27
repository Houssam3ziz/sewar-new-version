"use client";

import { budgetLiveNote } from "@/constants/budget";
import type { StorefrontKarat } from "@/interfaces/services/storefront";
import type {
  BudgetBundlePiece,
  BudgetGoldPrice,
  ShabkaQuery,
  ShabkaResult,
} from "@/interfaces/budget";
import { covertToArabicNumber, formatArabicTime } from "@/utils/formatters";
import BundleCard, { bundleTotals } from "./BundleCard";
import { formatGrams, formatPounds, pricePerGramFor, productsHref } from "./helpers";
import {
  BudgetNote,
  ResultsEmpty,
  ResultsHead,
  SeeAllLink,
  SummaryBanner,
} from "./ResultsParts";

const ordinals = ["الترشيح الأول", "الترشيح التاني", "الترشيح التالت"];
const bundlesWord = ["الباقة", "الباقتين", "التلات باقات"];

/** First card's name, honest about what the sort actually did. */
const firstBundle: Record<ShabkaQuery["priority"], { title: string; subtitle: string }> = {
  weight_desc: {
    title: "شبكة أكبر وزن",
    subtitle: "أتقل قطعة في حدود نصيب كل قطعة",
  },
  price_desc: {
    title: "شبكة شغل وتصميم",
    subtitle: "أعلى سعر في حدود نصيب كل قطعة — مساحة أكبر للشغل",
  },
};

export default function ShabkaResults({
  query,
  result,
  prices,
  onEdit,
}: {
  query: ShabkaQuery;
  result: ShabkaResult;
  prices: BudgetGoldPrice[];
  /** «عدّل الباقة» → back to the form. */
  onEdit: () => void;
}) {
  const karatsText = (karats: StorefrontKarat[]) =>
    karats.map((karat) => covertToArabicNumber(karat)).join(" أو ");

  // Bundle i = the i-th best fit of every piece type.
  const bundles = [0, 1, 2]
    .map((rank) =>
      result.pieces.flatMap(({ piece, products }): BudgetBundlePiece[] =>
        products[rank] ? [{ label: piece.label, product: products[rank] }] : [],
      ),
    )
    .filter((pieces) => pieces.length > 0)
    .map((pieces, index) => ({
      pieces,
      totals: bundleTotals(pieces, prices),
      title: index === 0 ? firstBundle[query.priority].title : ordinals[index],
    }));
  const missing = result.pieces.filter(({ products }) => products.length === 0);
  const otherKarat = result.pieces.filter(({ anyKarat }) => anyKarat);

  // Summary: the real range of the bundles' total weight (gross grams).
  const weights = bundles.map(({ totals }) => totals.grams);
  const minGrams = Math.min(...weights);
  const maxGrams = Math.max(...weights);
  const sameWeight = formatGrams(minGrams) === formatGrams(maxGrams);
  const productKarats = [
    ...new Set(bundles.flatMap(({ pieces }) => pieces.map(({ product }) => product.karat))),
  ];
  const karatLine =
    productKarats.length === 1
      ? `كل القطع عيار ${covertToArabicNumber(productKarats[0])}`
      : otherKarat.length === 0
        ? "كل قطعة بالعيار اللي اخترته"
        : "قطع بعيارات مختلفة";
  const allInBudget = bundles.every(({ totals }) => totals.total <= query.budget);
  // No bundle: fall back to raw gold grams at the cheapest chosen karat.
  const cheapest = query.karats
    .map((karat) => pricePerGramFor(prices, karat))
    .filter((perGram): perGram is number => perGram !== null)
    .sort((a, b) => a - b)[0];

  // Tip: compare the gold in bundle 1 and 2 when the gap is worth saying.
  let tip: string | null = null;
  const [first, second] = bundles;
  if (first && second && first.totals.goldValue !== null && second.totals.goldValue !== null) {
    const gap = first.totals.goldValue - second.totals.goldValue;
    if (Math.abs(gap) >= Math.max(500, query.budget * 0.005)) {
      const [more, less] = gap > 0 ? [first, second] : [second, first];
      const makingGap = (less.totals.making ?? 0) - (more.totals.making ?? 0);
      const priceGap = Math.abs(more.totals.total - less.totals.total);
      tip =
        `«${more.title}» فيها دهب أكتر بـ ${formatPounds(Math.abs(gap))} ج.م من «${less.title}»` +
        (makingGap > 0 ? `، ومصنعيتها أقل بـ ${formatPounds(makingGap)} ج.م` : "") +
        ` — والفرق في السعر الكلي ${formatPounds(priceGap)} ج.م.` +
        (makingGap > 0 ? " لو الأولوية عندك قيمة الدهب، اختار وزن أكبر ونقش أبسط." : "");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {bundles.length > 0 ? (
        <SummaryBanner
          tone="dark"
          title={`بميزانية ${formatPounds(query.budget)} ج.م تقدر تجيب`}
          subtitle={
            allInBudget
              ? `${karatLine} — ${bundlesWord[bundles.length - 1]} تحت ${bundles.length === 1 ? "جوه" : "كلها جوه"} الميزانية`
              : karatLine
          }
          value={
            sameWeight
              ? formatGrams(maxGrams)
              : `${formatGrams(minGrams)} — ${formatGrams(maxGrams)}`
          }
          unit="جرام"
          caption={sameWeight ? "إجمالي وزن الباقة" : "حسب الباقة ونسبة المصنعية"}
        />
      ) : (
        <SummaryBanner
          title={`بميزانية ${formatPounds(query.budget)} ج.م تقدر تجيب`}
          subtitle="لحد الوزن ده دهب خام — من غير المصنعية، فوزن القطع الفعلي هيبقى أقل."
          value={cheapest ? formatGrams(query.budget / cheapest) : null}
          unit="جرام"
          caption={cheapest ? `على سعر الجرام ${formatPounds(cheapest)} ج.م` : undefined}
        />
      )}

      {bundles.length === 0 ? (
        <ResultsEmpty />
      ) : (
        <>
          <ResultsHead
            title={`${covertToArabicNumber(bundles.length)} ${
              bundles.length === 1 ? "باقة مرشّحة" : "باقات مرشّحة"
            }`}
            aside={
              result.pricesAt ? `الأسعار بسعر ${formatArabicTime(result.pricesAt)}` : null
            }
          />
          {missing.length > 0 && (
            <p className="text-xs text-secondary">
              {missing
                .map(
                  ({ piece, share, karats }) =>
                    `مفيش ${piece.label} عيار ${karatsText(karats)} في حدود ${formatPounds(share)} ج.م`,
                )
                .join(" · ")}
              — جرّب مبلغ أعلى أو شيلها من الباقة.
            </p>
          )}
          {otherKarat.length > 0 && (
            <p className="text-xs text-secondary">
              {otherKarat
                .map(({ piece, karats }) => `مفيش ${piece.label} عيار ${karatsText(karats)}، فرشّحنالك أقرب اختيار من عيار تاني`)
                .join(" · ")}
              .
            </p>
          )}
          {bundles.map(({ pieces, title }, index) => (
            <BundleCard
              key={index}
              highlighted={index === 0}
              badge={index === 0 ? "الأنسب لميزانيتك" : undefined}
              title={title}
              subtitle={index === 0 ? firstBundle[query.priority].subtitle : "بدايل تانية بنفس التقسيمة"}
              pieces={pieces}
              budget={query.budget}
              prices={prices}
              onEdit={index === 0 ? undefined : onEdit}
            />
          ))}
          <div className="flex flex-wrap gap-2">
            {result.pieces
              .filter(({ total }) => total > 0)
              .map(({ piece, share, total, anyKarat, karats }) => (
                <SeeAllLink
                  key={piece.key}
                  href={productsHref({
                    priceMax: share,
                    karats: anyKarat ? [] : karats,
                    // A searched piece (محبس) links to the name search, not one category.
                    categorySlug: piece.searchTerm ? null : piece.categorySlug,
                    search: piece.searchTerm,
                  })}
                  label={`شوف كل ${piece.plural} (${covertToArabicNumber(total)})`}
                />
              ))}
          </div>
        </>
      )}

      <BudgetNote>{tip ?? budgetLiveNote}</BudgetNote>
    </div>
  );
}
