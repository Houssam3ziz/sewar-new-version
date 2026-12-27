import Image from "next/image";
import Link from "next/link";
import { budgetEmptyMessage } from "@/constants/budget";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Gold summary banner (Figma «Summary» 482:8367). */
export function SummaryBanner({
  title,
  subtitle,
  value,
  unit,
  caption,
  tone = "gold",
}: {
  title: string;
  subtitle: string;
  value?: string | null;
  unit?: string;
  caption?: string;
  /** Value colour: gold (bullion) or dark (shabka range, Figma 482:8371). */
  tone?: "gold" | "dark";
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-primary/35 bg-primary/10 px-4 py-5 sm:ps-6 sm:pe-5.5">
      <div className="flex min-w-0 flex-1 flex-col gap-0.75 leading-[1.45]">
        <p className="text-[15px] font-bold text-textprimary">{title}</p>
        <p className="text-xs text-secondary">{subtitle}</p>
      </div>
      {value && (
        <div className="flex flex-col gap-0.5 whitespace-nowrap">
          <p className="flex items-baseline gap-1.5">
            <span
              className={cn(
                "text-[26px] leading-[1.15] font-black",
                tone === "gold" ? "text-theme" : "text-textprimary",
              )}>
              {value}
            </span>
            {unit && <span className="text-[13px] font-medium text-secondary">{unit}</span>}
          </p>
          {caption && <span className="text-[11px] text-secondary">{caption}</span>}
        </div>
      )}
    </div>
  );
}

export function ResultsHead({ title, aside }: { title: string; aside?: string | null }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2">
      <h2 className="text-xl font-black text-textprimary sm:text-[20px]">{title}</h2>
      {aside && <span className="text-xs text-secondary">{aside}</span>}
    </div>
  );
}

/** Figma «Note · نصيحة» (482:8523). */
export function BudgetNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-[18px] bg-bg px-4.5 py-4">
      <Image src="/icons/budget/lamp-on.svg" alt="" width={19} height={19} className="mt-0.5 shrink-0" />
      <div className="flex-1 text-[12.5px] leading-[1.75] text-secondary">{children}</div>
    </div>
  );
}

export function SeeAllLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-4 py-2.5 text-[12.5px] font-bold text-textprimary transition-colors hover:border-primary">
      {label}
      <Image src="/icons/chevron-left-black.svg" alt="" width={10} height={10} />
    </Link>
  );
}

export function ResultsLoading() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-live="polite">
      <span className="sr-only">بنجهّزلك الترشيحات…</span>
      <Skeleton className="h-22 w-full rounded-[20px]" />
      <Skeleton className="h-60 w-full rounded-[22px]" />
      <Skeleton className="h-60 w-full rounded-[22px]" />
    </div>
  );
}

export function ResultsEmpty({ message = budgetEmptyMessage }: { message?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[22px] border border-dashed border-border bg-white px-6 py-12 text-center">
      <Image src="/icons/budget/coin.svg" alt="" width={28} height={28} />
      <p className="text-sm font-bold text-textprimary">{message}</p>
    </div>
  );
}

export function ResultsError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-[22px] border border-border bg-white px-6 py-12 text-center">
      <p className="text-sm font-bold text-danger">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-xl bg-textprimary px-5 py-2.5 text-[12.5px] font-bold text-white">
        جرّب تاني
      </button>
    </div>
  );
}

export function ResultsIdle({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[22px] border border-dashed border-border bg-white px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-primary">
        <Image src="/icons/magicpen.svg" alt="" width={22} height={22} />
      </span>
      <p className="max-w-80 text-sm text-secondary">{text}</p>
    </div>
  );
}
