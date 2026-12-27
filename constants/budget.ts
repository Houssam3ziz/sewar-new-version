import type {
  IBudgetModeOption,
  IBudgetPreset,
  IShabkaPieceType,
  ShabkaPriority,
} from "@/interfaces/budget";

export const budgetModes: IBudgetModeOption[] = [
  {
    value: "shabka",
    label: "شبكة وخطوبة",
    shortLabel: "شبكة",
    activeIcon: "/icons/diamonds.svg",
    idleIcon: "/icons/budget/diamonds-dark.svg",
  },
  {
    value: "bullion",
    label: "سبائك واستثمار",
    shortLabel: "سبائك",
    activeIcon: "/icons/ranking.svg",
    idleIcon: "/icons/budget/ranking-dark.svg",
  },
];

export const defaultBudgetAmount = 200_000;
export const minBudgetAmount = 5_000;
export const maxBudgetAmount = 10_000_000;

export const budgetPresets: IBudgetPreset[] = [
  { amount: 50_000, label: "٥٠ ألف" },
  { amount: 100_000, label: "١٠٠ ألف" },
  { amount: 200_000, label: "٢٠٠ ألف" },
  { amount: 300_000, label: "٣٠٠ ألف" },
];

/** Home panel benefits (Figma 3422:9496). */
export const budgetBenefits = [
  { icon: "/icons/budget/coin.svg", text: "الدهب منفصل عن المصنعية" },
  { icon: "/icons/budget/refresh.svg", text: "بيتحدّث مع سعر الجرام" },
];

export const bullionKarats = [24, 21] as const;
export const shabkaKarats = [24, 21, 18] as const;

/** «أصغر سبيكة تقبلها» chips → GET /products `weight_min`. */
export const bullionMinWeights = [1, 5, 10, 20] as const;

/**
 * Shabka piece types. Shares are fixed (no split is drawn in the design):
 * the budget is divided by `weight` over the pieces the shopper ticks.
 */
export const shabkaPieceTypes: IShabkaPieceType[] = [
  {
    key: "bracelet",
    label: "غويشة",
    plural: "الغوايش",
    keywords: ["غوايش", "غويشة", "أساور", "اساور", "ghoaysh", "bracelet"],
    weight: 45,
    defaultSelected: true,
  },
  {
    key: "ring",
    label: "خاتم أو دبلة",
    plural: "الخواتم",
    keywords: ["خواتم", "خاتم", "دبل", "khoatm", "ring"],
    weight: 20,
    defaultSelected: true,
  },
  {
    key: "chain",
    label: "سلسلة",
    plural: "السلاسل",
    keywords: ["سلاسل", "سلسلة", "slasl", "chain"],
    weight: 35,
    defaultSelected: true,
  },
  {
    key: "set",
    label: "طقم كامل",
    plural: "الأطقم",
    keywords: ["أطقم", "اطقم", "طقم", "set"],
    weight: 60,
    defaultSelected: false,
  },
  {
    key: "earring",
    label: "حلق",
    plural: "الحلقان",
    keywords: ["حلق", "أقراط", "earring"],
    weight: 15,
    defaultSelected: false,
  },
];

export const bullionCategoryKeywords = ["سبائك", "سبيكة", "سبايك", "sbayk", "bullion"];

export const shabkaPriorities: { value: ShabkaPriority; label: string }[] = [
  { value: "weight_desc", label: "وزن ذهب أكبر" },
  { value: "price_desc", label: "أقرب للميزانية" },
];

export const budgetLiveNote = "الأسعار حسب سعر الدهب دلوقتي وممكن تتغير.";
export const budgetEmptyMessage = "مفيش قطع في الميزانية دي — جرّب مبلغ أعلى.";
