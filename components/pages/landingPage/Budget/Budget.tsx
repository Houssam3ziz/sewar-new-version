"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BudgetAmountInput,
  BudgetModeTabs,
  BudgetPresetChips,
} from "@/components/pages/budget/controls";
import { budgetHref, validateBudget } from "@/components/pages/budget/helpers";
import { budgetBenefits, defaultBudgetAmount } from "@/constants/budget";
import type { BudgetMode } from "@/interfaces/budget";

/**
 * Home «ميزانيتك كام؟» panel (Figma 482:4900 / 3422:9465, mobile 482:12610).
 * «رشّحلي» opens /budget with the mode and amount, which runs the search.
 */
export default function Budget() {
  const router = useRouter();
  const [mode, setMode] = useState<BudgetMode>("shabka");
  const [digits, setDigits] = useState(String(defaultBudgetAmount));
  const [error, setError] = useState<string | null>(null);
  const amount = digits ? Number(digits) : null;

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = validateBudget(amount);
    if (message || amount === null) {
      setError(message);
      return;
    }
    router.push(budgetHref(mode, amount));
  };

  const onDigits = (value: string) => {
    setDigits(value);
    setError(null);
  };

  const errorText = error && (
    <p id="home-budget-error" role="alert" className="text-xs font-bold text-danger lg:text-sm">
      {error}
    </p>
  );

  const submitButton = (className: string) => (
    <button
      type="submit"
      className={`flex items-center justify-center gap-2.25 bg-primary font-bold whitespace-nowrap text-white transition-opacity hover:opacity-90 ${className}`}>
      رشّحلي
      <Image src="/icons/magicpen.svg" alt="" width={19} height={19} />
    </button>
  );

  return (
    <section aria-labelledby="home-budget-title" className="px-4 py-10 sm:px-8 sm:py-14 lg:px-20 lg:py-18">
      {/* Mobile / tablet: dark card (482:12610). */}
      <form
        noValidate
        onSubmit={submit}
        className="flex flex-col gap-4 rounded-[28px] bg-bDeep px-5 py-6 lg:hidden">
        <span className="flex w-max items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-light-primary">
          <Image src="/icons/magicpen.svg" alt="" width={14} height={14} />
          حاسبة الميزانية
        </span>
        <h2 className="text-[26px] leading-[1.35] font-black text-white">
          ميزانيتك كام؟ وإحنا نقوللك تجيب إيه
        </h2>
        <p className="-mt-2 text-[13px] text-white/70">
          اكتب المبلغ ونرشّحلك باقة شبكة أو تركيبة سبايك جوه ميزانيتك.
        </p>
        <BudgetModeTabs mode={mode} onChange={setMode} variant="dark" />
        <BudgetAmountInput
          id="home-budget-amount-mobile"
          variant="home"
          digits={digits}
          onChange={onDigits}
          invalid={Boolean(error)}
          describedBy={error ? "home-budget-error" : undefined}
        />
        {errorText}
        {submitButton("h-15 w-full rounded-2xl text-base")}
      </form>

      {/* Desktop: image + light panel (3422:9465). */}
      <div className="hidden min-h-135 overflow-hidden rounded-3xl bg-bg lg:flex">
        <form
          noValidate
          onSubmit={submit}
          className="flex flex-1 flex-col justify-center gap-4.5 px-14 py-12">
          <h2 id="home-budget-title" className="text-[32px] leading-normal font-black text-textprimary">
            ميزانيتك كام؟ وإحنا نقوللك تجيب إيه
          </h2>
          <p className="text-[15px] text-secondary">
            اكتب المبلغ، ونرشّحلك شبكة كاملة أو سبائك جوه ميزانيتك بسعر الدهب دلوقتي.
          </p>
          <BudgetModeTabs mode={mode} onChange={setMode} variant="home" />
          <div className="flex w-full items-center gap-3">
            <BudgetAmountInput
              id="home-budget-amount"
              variant="home"
              digits={digits}
              onChange={onDigits}
              invalid={Boolean(error)}
              describedBy={error ? "home-budget-error" : undefined}
            />
            {submitButton("h-15 shrink-0 rounded-2xl px-7 text-[15.5px]")}
          </div>
          {errorText}
          <BudgetPresetChips
            variant="home"
            amount={amount}
            onPick={(value) => onDigits(String(value))}
          />
          <ul className="flex flex-wrap items-center gap-6">
            {budgetBenefits.map((benefit) => (
              <li key={benefit.text} className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-[10px] bg-primary/15">
                  <Image src={benefit.icon} alt="" width={17} height={17} />
                </span>
                <span className="text-[13px] font-medium text-secondary">{benefit.text}</span>
              </li>
            ))}
          </ul>
        </form>
        <div className="relative w-125 shrink-0 self-stretch">
          <Image
            src="/images/budget/shabka.jpg"
            alt="طقم شبكة دهب على ستاند"
            fill
            sizes="500px"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
