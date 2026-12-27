"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import type {
  BudgetGoldPrices,
  BullionQuery,
  BullionResult,
  ShabkaQuery,
  ShabkaResult,
} from "@/interfaces/budget";
import {
  getBudgetGoldPrices,
  getBullionSuggestions,
  getShabkaSuggestions,
} from "@/services/budget";

export type BudgetRequest =
  | { mode: "bullion"; query: BullionQuery }
  | { mode: "shabka"; query: ShabkaQuery };

export type BudgetSuggestionsState =
  | { kind: "idle" }
  | { kind: "loading"; request: BudgetRequest }
  | { kind: "error"; request: BudgetRequest; message: string }
  | { kind: "ready"; mode: "bullion"; query: BullionQuery; result: BullionResult }
  | { kind: "ready"; mode: "shabka"; query: ShabkaQuery; result: ShabkaResult };

export type GoldPricesState =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; data: BudgetGoldPrices };

function errorMessage(error: unknown) {
  if (error instanceof StorefrontApiError) {
    if (error.status === null) {
      return "تعذر الاتصال بالخادم. اتأكد من النت وجرّب تاني.";
    }
    if (error.status === 429) return "طلبات كتير ورا بعض. استنى شوية وجرّب تاني.";
  }
  return "حصلت مشكلة. جرّب تاني.";
}

/** Live gold prices (GET /gold-prices) for the grams estimate. */
export function useBudgetGoldPrices() {
  const [state, setState] = useState<GoldPricesState>({ kind: "loading" });

  useEffect(() => {
    let active = true;
    getBudgetGoldPrices()
      .then((data) => {
        if (active) setState({ kind: "ready", data });
      })
      .catch(() => {
        if (active) setState({ kind: "error" });
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}

/** Runs a bullion or shabka query; only the latest request updates state. */
export function useBudgetSuggestions() {
  const [state, setState] = useState<BudgetSuggestionsState>({ kind: "idle" });
  const latest = useRef(0);

  const run = useCallback(async (request: BudgetRequest) => {
    const id = ++latest.current;
    setState({ kind: "loading", request });
    try {
      if (request.mode === "bullion") {
        const result = await getBullionSuggestions(request.query);
        if (id === latest.current) {
          setState({ kind: "ready", mode: "bullion", query: request.query, result });
        }
      } else {
        const result = await getShabkaSuggestions(request.query);
        if (id === latest.current) {
          setState({ kind: "ready", mode: "shabka", query: request.query, result });
        }
      }
    } catch (error) {
      if (id === latest.current) {
        setState({ kind: "error", request, message: errorMessage(error) });
      }
    }
  }, []);

  const reset = useCallback(() => {
    latest.current += 1;
    setState({ kind: "idle" });
  }, []);

  return { state, run, reset };
}
