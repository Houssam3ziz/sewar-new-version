"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import NavGuide from "@/components/NavGuide";
import { defaultBudgetAmount, defaultShabkaKarat } from "@/constants/budget";
import {
  useBudgetGoldPrices,
  useBudgetSuggestions,
  type BudgetRequest,
} from "@/hooks/useBudgetSuggestions";
import type {
  BudgetMode,
  IBudgetCategories,
  ShabkaKaratMode,
  ShabkaPieceKey,
  ShabkaPriority,
} from "@/interfaces/budget";
import type { StorefrontKarat } from "@/interfaces/services/storefront";
import BudgetForm from "./BudgetForm";
import BullionResults from "./BullionResults";
import { BudgetModeTabs } from "./controls";
import { budgetHref, splitBudget, validateBudget } from "./helpers";
import {
  ResultsEmpty,
  ResultsError,
  ResultsIdle,
  ResultsLoading,
} from "./ResultsParts";
import ShabkaResults from "./ShabkaResults";

const heads: Record<BudgetMode, { title: string; subtitle: string }> = {
  shabka: {
    title: "قولنا ميزانيتك، نقولك تجيب إيه",
    subtitle:
      "اكتب المبلغ اللي معاك، والموقع يرشّحلك باقات شبكة من قطع حقيقية تدخل جوه ميزانيتك بسعر النهاردة.",
  },
  bullion: {
    title: "ميزانيتك تجيب كام جرام سبائك؟",
    subtitle:
      "اكتب المبلغ، ونحسبلك كام جرام دهب يجيبهم وأنسب تركيبة سبايك جوه ميزانيتك بسعر النهاردة.",
  },
};

export default function BudgetCalculator({
  categories,
  initialMode,
  initialAmount,
  wishlistEnabled,
}: {
  categories: IBudgetCategories;
  initialMode: BudgetMode;
  initialAmount: number | null;
  wishlistEnabled: boolean;
}) {
  const [mode, setMode] = useState<BudgetMode>(initialMode);
  const [digits, setDigits] = useState(
    String(initialAmount ?? defaultBudgetAmount),
  );
  const [error, setError] = useState<string | null>(null);
  const [bullionKarat, setBullionKarat] = useState<StorefrontKarat>(24);
  // Shabka: one karat for every piece, or «متنوع» with a karat per piece.
  const [karatMode, setKaratMode] = useState<ShabkaKaratMode>(defaultShabkaKarat);
  // Each piece can take one or more karats (multi-select inside its card).
  const [pieceKarats, setPieceKarats] = useState<Record<ShabkaPieceKey, StorefrontKarat[]>>(
    () =>
      Object.fromEntries(
        categories.pieces.map((piece) => [piece.key, [defaultShabkaKarat]]),
      ) as Record<ShabkaPieceKey, StorefrontKarat[]>,
  );
  const [minWeight, setMinWeight] = useState(1);
  const [priority, setPriority] = useState<ShabkaPriority>("weight_desc");
  const [selectedPieces, setSelectedPieces] = useState<ShabkaPieceKey[]>(() =>
    categories.pieces.filter((p) => p.defaultSelected).map((p) => p.key),
  );
  const goldPrices = useBudgetGoldPrices();
  const { state, run, reset } = useBudgetSuggestions();
  const resultsRef = useRef<HTMLDivElement>(null);
  const autoRan = useRef(false);

  const amount = digits ? Number(digits) : null;
  const chosenPieces = useMemo(
    () => categories.pieces.filter((p) => selectedPieces.includes(p.key)),
    [categories.pieces, selectedPieces],
  );
  const shares = useMemo(() => {
    const valid = amount !== null && validateBudget(amount) === null;
    return Object.fromEntries(
      valid
        ? splitBudget(amount, chosenPieces).map(({ piece, share }) => [
            piece.key,
            share,
          ])
        : [],
    ) as Partial<Record<ShabkaPieceKey, number>>;
  }, [amount, chosenPieces]);

  const buildRequest = (budget: number): BudgetRequest | string => {
    if (mode === "bullion") {
      return {
        mode,
        query: {
          budget,
          karat: bullionKarat,
          categorySlug: categories.bullion?.slug ?? null,
          minWeight: minWeight > 1 ? minWeight : null,
        },
      };
    }
    if (chosenPieces.length === 0) return "اختار قطعة واحدة على الأقل للشبكة.";
    // One karat → every piece in it; «متنوع» → each piece in its own karat(s).
    const pieces = splitBudget(budget, chosenPieces).map((entry) => ({
      ...entry,
      karats: (
        karatMode === "mixed"
          ? (pieceKarats[entry.piece.key]?.length ? pieceKarats[entry.piece.key] : [defaultShabkaKarat])
          : [karatMode]) as StorefrontKarat[],
    }));
    return {
      mode,
      query: {
        budget,
        karats: [...new Set(pieces.flatMap((entry) => entry.karats))].sort((a, b) => b - a),
        priority,
        pieces,
      },
    };
  };

  const submit = (scroll: boolean) => {
    const message = validateBudget(amount);
    if (message || amount === null) {
      setError(message);
      return;
    }
    const request = buildRequest(amount);
    if (typeof request === "string") {
      setError(request);
      return;
    }
    setError(null);
    void run(request);
    try {
      window.history.replaceState(null, "", budgetHref(mode, amount));
    } catch {
      // URL sync is a convenience only.
    }
    if (scroll && window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() =>
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
  };

  // `/budget?mode=…&amount=…` from the home panel runs right away.
  useEffect(() => {
    if (autoRan.current || initialAmount === null) return;
    autoRan.current = true;
    submit(false);
    // Runs once on mount with the initial search params.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeMode = (next: BudgetMode) => {
    if (next === mode) return;
    setMode(next);
    setError(null);
    reset();
  };

  // «عدّل الباقة»: back to the form, focus on the pieces.
  const editBundle = () => {
    const form = document.getElementById("budget-form");
    if (!form) return;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    form
      .querySelector<HTMLInputElement>('input[type="checkbox"]')
      ?.focus({ preventScroll: true });
  };

  const prices = goldPrices.kind === "ready" ? goldPrices.data.prices : [];
  const head = heads[mode];
  const noShabkaCategories = mode === "shabka" && categories.pieces.length === 0;

  let results: React.ReactNode;
  if (noShabkaCategories) {
    results = (
      <ResultsEmpty message="مفيش أقسام شبكة في المتجر دلوقتي. جرّب السبايك." />
    );
  } else if (state.kind === "loading") {
    results = <ResultsLoading />;
  } else if (state.kind === "error") {
    results = (
      <ResultsError message={state.message} onRetry={() => run(state.request)} />
    );
  } else if (state.kind === "ready" && state.mode === "bullion") {
    results = (
      <BullionResults
        query={state.query}
        result={state.result}
        prices={prices}
        wishlistEnabled={wishlistEnabled}
      />
    );
  } else if (state.kind === "ready" && state.mode === "shabka") {
    results = (
      <ShabkaResults
        query={state.query}
        result={state.result}
        prices={prices}
        onEdit={editBundle}
      />
    );
  } else {
    results = (
      <ResultsIdle
        text={
          mode === "bullion"
            ? "اكتب ميزانيتك واختار العيار، ودوس «احسبلي التركيبة» عشان نوريك كام جرام وأنسب سبايك."
            : "اكتب ميزانيتك واختار القطع اللي عايزها، ودوس «رشّحلي الباقات»."
        }
      />
    );
  }

  return (
    <div className="pb-14">
      <section className="bg-bg px-4 pt-6 pb-7 sm:px-8 sm:pt-8.5 lg:px-20">
        <NavGuide
          previousLinks={[{ label: "الرئيسية", link: "/" }]}
          currentLink={{ label: "حاسبة الميزانية", link: "/budget" }}
        />
        <h1 className="mt-2.5 text-[26px] leading-[1.3] font-black text-textprimary sm:text-[32px]">
          {head.title}
        </h1>
        <p className="mt-1.5 text-[13px] text-secondary sm:text-sm">{head.subtitle}</p>
        <BudgetModeTabs
          mode={mode}
          onChange={changeMode}
          className="mt-5 w-full sm:w-max [&>button]:flex-1 sm:[&>button]:flex-none"
        />
      </section>

      <div className="flex flex-col gap-6 px-4 pt-6 sm:px-8 sm:pt-8.5 lg:flex-row lg:items-start lg:gap-7 lg:px-20">
        <BudgetForm
          mode={mode}
          digits={digits}
          onDigitsChange={(value) => {
            setDigits(value);
            setError(null);
          }}
          error={error}
          karat={bullionKarat}
          onKaratChange={setBullionKarat}
          karatMode={karatMode}
          onKaratModeChange={(next) => {
            setKaratMode(next);
            // A single karat applies to every piece; «متنوع» keeps each piece's own.
            if (next !== "mixed") {
              setPieceKarats(
                (current) =>
                  Object.fromEntries(
                    Object.keys(current).map((key) => [key, [next]]),
                  ) as Record<ShabkaPieceKey, StorefrontKarat[]>,
              );
            }
          }}
          pieceKarats={pieceKarats}
          onPieceKaratToggle={(key, karat) => {
            const current = pieceKarats[key] ?? [defaultShabkaKarat];
            const next = current.includes(karat)
              ? current.length > 1
                ? current.filter((item) => item !== karat)
                : current // a piece keeps at least one karat
              : [...current, karat].sort((a, b) => a - b);
            setPieceKarats((all) => ({ ...all, [key]: next }));
            // Anything other than exactly the shared karat counts as «متنوع».
            if (!(next.length === 1 && next[0] === karatMode)) setKaratMode("mixed");
          }}
          minWeight={minWeight}
          onMinWeightChange={setMinWeight}
          pieces={categories.pieces}
          selectedPieces={selectedPieces}
          onTogglePiece={(key) => {
            setError(null);
            setSelectedPieces((current) =>
              current.includes(key)
                ? current.filter((item) => item !== key)
                : [...current, key],
            );
          }}
          shares={shares}
          priority={priority}
          onPriorityChange={setPriority}
          loading={state.kind === "loading"}
          onSubmit={() => submit(true)}
        />
        <div ref={resultsRef} className="min-w-0 flex-1 scroll-mt-4">
          {results}
        </div>
      </div>
    </div>
  );
}
