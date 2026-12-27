"use client";

import StorefrontProductCard from "@/components/pages/landingPage/StorefrontProductCard";
import { budgetLiveNote } from "@/constants/budget";
import type { BudgetGoldPrice, BullionQuery, BullionResult } from "@/interfaces/budget";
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

export default function BullionResults({
  query,
  result,
  prices,
  wishlistEnabled,
}: {
  query: BullionQuery;
  result: BullionResult;
  prices: BudgetGoldPrice[];
  wishlistEnabled: boolean;
}) {
  const perGram = pricePerGramFor(prices, query.karat);
  const karatLabel = covertToArabicNumber(query.karat);
  const grams = perGram ? query.budget / perGram : null;
  // «٢ × سبيكة 20 جرام + سبيكة 5 جرام»
  const counts = new Map<string, number>();
  for (const product of result.combination) {
    counts.set(product.name, (counts.get(product.name) ?? 0) + 1);
  }
  const comboTitle = [...counts]
    .map(([name, count]) =>
      count > 1 ? `${covertToArabicNumber(count)} × ${name}` : name,
    )
    .join(" + ");
  const href = productsHref({
    priceMax: query.budget,
    karats: [query.karat],
    categorySlug: query.categorySlug,
  });

  return (
    <div className="flex flex-col gap-5">
      <SummaryBanner
        title={`بميزانية ${formatPounds(query.budget)} ج.م تقدر تجيب`}
        subtitle={`دهب عيار ${karatLabel} — ده وزن الدهب بس، والمصنعية بتتحسب زيادة.`}
        value={grams === null ? null : `${formatGrams(grams)}`}
        unit="جرام"
        caption={
          perGram ? `على سعر الجرام ${formatPounds(perGram)} ج.م` : undefined
        }
      />

      {result.combination.length === 0 ? (
        <ResultsEmpty />
      ) : (
        <>
          <ResultsHead
            title="التركيبة المرشّحة"
            aside={
              perGram
                ? `سعر جرام ${karatLabel} النهاردة ${formatPounds(perGram)} ج.م`
                : null
            }
          />
          <BundleCard
            highlighted
            badge="الأنسب لميزانيتك"
            title={comboTitle}
            subtitle={`${covertToArabicNumber(result.combination.length)} ${
              result.combination.length === 1 ? "قطعة" : "قطع"
            } — أكبر وزن يدخل في ميزانيتك`}
            pieces={result.combination.map((product) => ({ label: "", product }))}
            budget={query.budget}
            prices={prices}
          />

          <div className="mt-2 flex flex-col gap-4">
            <ResultsHead
              title="سبايك تدخل في ميزانيتك"
              aside={
                result.pricesAt
                  ? `الأسعار بسعر ${formatArabicTime(result.pricesAt)}`
                  : null
              }
            />
            <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
              {result.products.map((product) => (
                <StorefrontProductCard
                  key={product.id}
                  product={product}
                  showActions
                  wishlistEnabled={wishlistEnabled}
                  priceNote="بسعر الذهب دلوقتي"
                />
              ))}
            </div>
            {result.total > result.products.length && (
              <div className="flex justify-center">
                <SeeAllLink
                  href={href}
                  label={`شوف كل النتايج (${covertToArabicNumber(result.total)})`}
                />
              </div>
            )}
          </div>
        </>
      )}

      <BudgetNote>
        {budgetLiveNote} تقدر تضيف التركيبة كلها للسلة مرة واحدة، أو كل سبيكة لوحدها
        من الكارت بتاعها.
      </BudgetNote>
    </div>
  );
}
