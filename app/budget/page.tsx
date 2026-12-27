import type { Metadata } from "next";
import BudgetCalculator from "@/components/pages/budget";
import {
  parseBudgetAmount,
  parseBudgetMode,
  resolveBudgetCategories,
} from "@/components/pages/budget/helpers";
import type { StorefrontCategory } from "@/interfaces/services/storefront";
import { getStoreOrNull } from "@/services/store";
import { getStorefrontCategories } from "@/services/storefront";

export const metadata: Metadata = {
  title: "حاسبة الميزانية",
  description:
    "اكتب ميزانيتك ونرشّحلك شبكة أو سبايك جوه المبلغ بسعر الدهب دلوقتي.",
};

export default async function BudgetPage({ searchParams }: PageProps<"/budget">) {
  const params = await searchParams;
  const [store, categories] = await Promise.all([
    getStoreOrNull(),
    getStorefrontCategories().catch((): StorefrontCategory[] => []),
  ]);

  return (
    <BudgetCalculator
      categories={resolveBudgetCategories(categories)}
      initialMode={parseBudgetMode(params.mode) ?? "shabka"}
      initialAmount={parseBudgetAmount(params.amount)}
      wishlistEnabled={store?.features?.wishlist ?? false}
    />
  );
}
