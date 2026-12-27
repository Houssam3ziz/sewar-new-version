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
/** Shabka karat segments, right to left in RTL: ١٨ | ٢١ | ٢٤ (then «متنوع»). */
export const shabkaKarats = [18, 21, 24] as const;
export const defaultShabkaKarat = 21;
/** «العيار» option that lets each piece keep its own karat. */
export const shabkaMixedKaratLabel = "متنوع";

/** «أصغر سبيكة تقبلها» chips → GET /products `weight_min`. */
export const bullionMinWeights = [1, 5, 10, 20] as const;

/**
 * Shabka piece types, in priority order: «خاتم أو دبلة» first, «محبس» second.
 * Pieces are filled in that order; each takes a `weight` share of what is
 * left, and what it doesn't spend rolls down to the next piece.
 */
export const shabkaPieceTypes: IShabkaPieceType[] = [
  {
    key: "ring",
    label: "خاتم أو دبلة",
    plural: "الخواتم",
    keywords: ["خواتم", "خاتم", "دبل", "khoatm", "ring"],
    weight: 35,
    priority: 1,
    excludeTerms: ["محبس", "محابس"],
    defaultSelected: true,
  },
  {
    key: "mahbas",
    label: "محبس",
    plural: "المحابس",
    keywords: ["محابس", "محبس", "mahbas", "mhabs"],
    weight: 25,
    priority: 2,
    searchTerm: "محبس",
    defaultSelected: true,
  },
  {
    key: "bracelet",
    label: "غويشة",
    plural: "الغوايش",
    keywords: ["غوايش", "غويشة", "أساور", "اساور", "ghoaysh", "bracelet"],
    weight: 25,
    priority: 3,
    defaultSelected: true,
  },
  {
    key: "chain",
    label: "سلسلة",
    plural: "السلاسل",
    keywords: ["سلاسل", "سلسلة", "slasl", "chain"],
    weight: 20,
    priority: 4,
    defaultSelected: false,
  },
  {
    key: "set",
    label: "طقم كامل",
    plural: "الأطقم",
    keywords: ["أطقم", "اطقم", "طقم", "set"],
    weight: 40,
    priority: 5,
    defaultSelected: false,
  },
  {
    key: "earring",
    label: "حلق",
    plural: "الحلقان",
    keywords: ["حلق", "أقراط", "earring"],
    weight: 12,
    priority: 6,
    defaultSelected: false,
  },
];

export const bullionCategoryKeywords = ["سبائك", "سبيكة", "سبايك", "sbayk", "bullion"];

export const shabkaPriorities: { value: ShabkaPriority; label: string }[] = [
  { value: "weight_desc", label: "وزن ذهب أكبر" },
  // Most expensive piece inside its share = more of the price goes to work/design.
  { value: "price_desc", label: "شغل وتصميم" },
];

export const budgetLiveNote = "الأسعار حسب سعر الدهب دلوقتي وممكن تتغير.";
export const budgetEmptyMessage = "مفيش قطع في الميزانية دي — جرّب مبلغ أعلى.";
