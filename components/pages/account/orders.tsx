"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CircleAlert, Loader2, Package, RefreshCw } from "lucide-react";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import type { MyOrdersFilter, OrderSummary } from "@/interfaces/services/orders";
import { getMyOrders } from "@/services/auth";
import { orderPath } from "@/services/orders";
import { covertToArabicNumber, formatArabicTime } from "@/utils/formatters";

// Matches GET /me/orders?status= exactly (WEB-API §10.5).
const filters: { value: MyOrdersFilter; label: string; empty: string }[] = [
  { value: "all", label: "الكل", empty: "لسه معملتش أي طلب." },
  { value: "active", label: "شغّالة", empty: "مفيش طلبات شغّالة دلوقتي." },
  { value: "delivered", label: "اتسلّم", empty: "مفيش طلبات اتسلّمت لسه." },
];

type ListState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; orders: OrderSummary[]; page: number; lastPage: number; serverTime: string; more: "idle" | "loading" | "error" };

function errorMessage(error: unknown): string {
  return error instanceof StorefrontApiError && error.status !== null
    ? error.message
    : "تعذر تحميل طلباتك. اتأكد من الإنترنت وجرّب تاني.";
}

/** /account/orders: the signed-in customer's orders from GET /me/orders. */
export default function AccountOrders({ reviewsEnabled = false }: { reviewsEnabled?: boolean }) {
  const [filter, setFilter] = useState<MyOrdersFilter>("all");
  const [reload, setReload] = useState(0);
  const [state, setState] = useState<ListState>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    getMyOrders({ status: filter }, controller.signal)
      .then((data) =>
        setState({ kind: "ready", orders: data.orders, page: data.meta?.current_page ?? 1, lastPage: data.meta?.last_page ?? 1, serverTime: data.server_time, more: "idle" }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        // A 401 drops the token in the API client → the layout shows the guest card.
        setState({ kind: "error", message: errorMessage(error) });
      });
    return () => controller.abort();
  }, [filter, reload]);

  const choose = (value: MyOrdersFilter) => {
    if (value === filter) return;
    setState({ kind: "loading" });
    setFilter(value);
  };

  const loadMore = async () => {
    if (state.kind !== "ready" || state.more === "loading") return;
    setState({ ...state, more: "loading" });
    try {
      const data = await getMyOrders({ status: filter, page: state.page + 1 });
      setState((current) =>
        current.kind === "ready"
          ? { ...current, orders: [...current.orders, ...data.orders.filter((o) => !current.orders.some((c) => c.number === o.number))], page: data.meta?.current_page ?? current.page + 1, lastPage: data.meta?.last_page ?? current.lastPage, more: "idle" }
          : current,
      );
    } catch {
      setState((current) => (current.kind === "ready" ? { ...current, more: "error" } : current));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-[26px] font-bold text-textprimary">طلباتي</h2>
        <div role="group" aria-label="فلترة الطلبات" className="flex gap-2">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => choose(item.value)}
              className={`h-9 rounded-full px-4 text-xs font-bold transition ${filter === item.value ? "bg-textprimary text-white" : "bg-bg text-secondary hover:text-textprimary"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {state.kind === "loading" && (
        <div aria-busy="true" aria-label="جاري تحميل الطلبات" className="space-y-3">
          {[0, 1, 2].map((key) => (
            <div key={key} className="h-[148px] animate-pulse rounded-2xl border border-border bg-bg/60" />
          ))}
        </div>
      )}

      {state.kind === "error" && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl bg-red-500/10 px-5 py-4 text-sm text-red-700">
          <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">{state.message}</span>
          <button
            type="button"
            onClick={() => {
              setState({ kind: "loading" });
              setReload((value) => value + 1);
            }}
            className="flex items-center gap-1.5 font-bold underline-offset-2 hover:underline"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            جرّب تاني
          </button>
        </div>
      )}

      {state.kind === "ready" && state.orders.length === 0 && (
        <div className="flex flex-col items-center rounded-2xl border border-border bg-white px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-bg text-theme">
            <Package className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-4 text-base font-bold text-textprimary">{filters.find((item) => item.value === filter)?.empty}</p>
          {filter === "all" && (
            <Link href="/" className="mt-5 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white transition hover:bg-primary/90">
              ابدأ التسوق
            </Link>
          )}
        </div>
      )}

      {state.kind === "ready" && state.orders.length > 0 && (
        <>
          <ul className="space-y-3">
            {state.orders.map((order) => (
              <li key={order.number}>
                <OrderCard order={order} serverTime={state.serverTime} reviewsEnabled={reviewsEnabled} />
              </li>
            ))}
          </ul>
          {(state.page < state.lastPage || state.more === "error") && (
            <div className="flex flex-col items-center gap-2 pt-2">
              {state.more === "error" && <p role="alert" className="text-xs text-red-600">تعذر تحميل باقي الطلبات.</p>}
              <button
                type="button"
                onClick={loadMore}
                disabled={state.more === "loading"}
                className="flex h-11 items-center gap-2 rounded-xl border border-border bg-white px-6 text-sm font-bold text-textprimary transition hover:border-primary/60 disabled:opacity-60"
              >
                {state.more === "loading" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                {state.more === "error" ? "جرّب تاني" : "عرض طلبات أكتر"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function OrderCard({
  order,
  serverTime,
  reviewsEnabled,
}: {
  order: OrderSummary;
  serverTime: string;
  reviewsEnabled: boolean;
}) {
  // The order page shows «اكتب تقييم» on each line the server allows (can_review).
  const canReview = reviewsEnabled && (order.status === "delivered" || order.status === "completed");
  const meta = [placedText(order.placed_at, serverTime), pieces(order.item_count), `${covertToArabicNumber(order.net_grams)} جرام`].filter(Boolean).join(" · ");
  const action = "flex h-10 items-center justify-center rounded-xl border border-border bg-white px-5 text-xs font-bold text-textprimary transition hover:border-primary/60";
  return (
    <article className="rounded-2xl border border-border bg-white px-5 sm:px-6">
      <div className="flex items-start justify-between gap-3 py-5">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-textprimary">
            طلب <span dir="ltr">{order.number}</span>
          </h3>
          <p className="mt-1.5 text-xs text-secondary">{meta}</p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${statusTone(order.status)}`}>{order.status_label}</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-4">
        <p className="text-xl font-black text-textprimary">
          {covertToArabicNumber(order.total)} <span className="text-xs font-normal text-secondary">ج.م</span>
        </p>
        <div className="flex gap-2">
          <Link href={orderPath(order.number)} className={action}>
            {order.can_track ? "تتبع الطلب" : "تفاصيل الطلب"}
          </Link>
          {canReview && (
            <Link href={`${orderPath(order.number)}#reviews`} className={action}>
              قيّم القطع
            </Link>
          )}
          {order.receipt_url && (
            <a href={order.receipt_url} target="_blank" rel="noopener noreferrer" className={action}>
              الفاتورة
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function statusTone(status: OrderSummary["status"]): string {
  if (status === "delivered" || status === "completed") return "bg-success/10 text-success";
  if (status === "cancelled" || status === "expired") return "bg-red-500/10 text-red-600";
  return "bg-primary/15 text-theme";
}

function pieces(count: number): string {
  if (count === 1) return "قطعة";
  if (count === 2) return "قطعتين";
  return `${covertToArabicNumber(count)} ${count <= 10 ? "قطع" : "قطعة"}`;
}

const cairoDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" });

/** «النهاردة ١:١٠ م», «امبارح …», else «٢٢ أغسطس» (+ year when not this year). Uses server_time, not the device clock. */
function placedText(placedAt: string, serverTime: string): string {
  const placed = new Date(placedAt);
  if (Number.isNaN(placed.getTime())) return "";
  const now = new Date(serverTime);
  const reference = Number.isNaN(now.getTime()) ? placed : now;
  const day = cairoDay.format(placed);
  if (day === cairoDay.format(reference)) return `النهاردة ${formatArabicTime(placedAt)}`;
  if (day === cairoDay.format(new Date(reference.getTime() - 86_400_000))) return `امبارح ${formatArabicTime(placedAt)}`;
  const sameYear = day.slice(0, 4) === cairoDay.format(reference).slice(0, 4);
  return new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", ...(sameYear ? {} : { year: "numeric" }), timeZone: "Africa/Cairo" }).format(placed);
}
