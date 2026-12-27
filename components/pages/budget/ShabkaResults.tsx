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
import BundleCard from "./BundleCard";
import { formatGrams, formatPounds, pricePerGramFor, productsHref } from "./helpers";
import {
  BudgetNote,
  ResultsEmpty,
  ResultsHead,
  SeeAllLink,
  SummaryBanner,
} from "./ResultsParts";

const ordinals = ["الترشيح الأول", "الترشيح التاني", "الترشيح التالت"];

export default function ShabkaResults({
  query,
  result,
  prices,
}: {
  query: ShabkaQuery;
  result: ShabkaResult;
  prices: BudgetGoldPrice[];
}) {
  // Most grams the budget can buy: the cheapest ticked karat per gram.
  const cheapest = query.karats
    .map((karat) => ({ karat, perGram: pricePerGramFor(prices, karat) }))
    .filter((item): item is { karat: StorefrontKarat; perGram: number } => item.perGram !== null)
    .sort((a, b) => a.perGram - b.perGram)[0];
  const perGram = cheapest?.perGram ?? null;
  const karatLabel = covertToArabicNumber(cheapest?.karat ?? query.karats[0]);
  const karatsText = (karats: StorefrontKarat[]) =>
    karats.map((karat) => covertToArabicNumber(karat)).join(" أو ");
  const grams = perGram ? query.budget / perGram : null;

  // Bundle i = the i-th best fit of every piece type.
  const bundles: BudgetBundlePiece[][] = [0, 1, 2]
    .map((rank) =>
      result.pieces.flatMap(({ piece, products }) =>
        products[rank] ? [{ label: piece.label, product: products[rank] }] : [],
      ),
    )
    .filter((pieces) => pieces.length > 0);
  const missing = result.pieces.filter(({ products }) => products.length === 0);
  const otherKarat = result.pieces.filter(({ anyKarat }) => anyKarat);
  const subtitle =
    query.priority === "weight_desc"
      ? "أكبر وزن دهب في حدود نصيب كل قطعة"
      : "أقرب سعر لنصيب كل قطعة من الميزانية";

  return (
    <div className="flex flex-col gap-5">
      <SummaryBanner
        title={`بميزانية ${formatPounds(query.budget)} ج.م تقدر تجيب`}
        subtitle={`لحد الوزن ده دهب عيار ${karatLabel} — من غير المصنعية، فوزن القطع الفعلي هيبقى أقل.`}
        value={grams === null ? null : formatGrams(grams)}
        unit="جرام"
        caption={perGram ? `على سعر الجرام ${formatPounds(perGram)} ج.م` : undefined}
      />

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
          <div className="flex flex-wrap gap-2 text-[11.5px]">
            <span className="py-1 text-secondary">تقسيمة الميزانية:</span>
            {result.pieces.map(({ piece, share }) => (
              <span
                key={piece.key}
                className="rounded-full bg-bg px-3 py-1 font-bold text-textprimary">
                {piece.label} · لحد {formatPounds(share)} ج.م
              </span>
            ))}
          </div>
          {missing.length > 0 && (
            <p className="text-xs text-secondary">
              {missing
                .map(
                  ({ piece, share }) =>
                    `مفيش ${piece.label} عيار ${karatsText(result.pieces.find((p) => p.piece.key === piece.key)?.karats ?? query.karats)} في حدود ${formatPounds(share)} ج.م`,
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
          {bundles.map((pieces, index) => (
            <BundleCard
              key={index}
              highlighted={index === 0}
              badge={index === 0 ? "الأنسب لميزانيتك" : undefined}
              title={ordinals[index]}
              subtitle={index === 0 ? subtitle : "بدائل تانية بنفس التقسيمة"}
              pieces={pieces}
              budget={query.budget}
              prices={prices}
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

      <BudgetNote>
        {budgetLiveNote} كل قطعة بتتضاف للسلة لوحدها من زرار السلة اللي جنبها، وتقدر
        تغيّر القطع أو العيار من الفورم.
      </BudgetNote>
    </div>
  );
}
