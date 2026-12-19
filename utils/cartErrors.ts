import { StorefrontApiError } from "@/config/storefrontApiClient";

const errorMessages: Record<string, string> = {
  item_unavailable: "هذا المنتج غير متاح حالياً.",
  item_held: "هذا المنتج محجوز حالياً.",
  qty_not_allowed: "الكمية المطلوبة غير متاحة لهذا المنتج.",
  option_required: "يرجى اختيار المقاس المطلوب.",
  option_invalid: "المقاس المحدد غير متاح لهذا المنتج.",
  cart_item_not_found: "لم يعد هذا المنتج موجوداً في السلة.",
  cart_not_found: "تعذر العثور على السلة. تم تحديث بيانات السلة.",
  market_price_unavailable: "السعر غير متاح حالياً، يرجى المحاولة لاحقاً.",
  unauthenticated: "تعذر التحقق من الجلسة. يرجى المحاولة مرة أخرى.",
  product_not_found: "هذا المنتج غير متاح حالياً.",
};

export function getCartErrorMessage(error: unknown): string {
  if (error instanceof StorefrontApiError) {
    const body =
      typeof error.responseBody === "object" && error.responseBody !== null
        ? (error.responseBody as Record<string, unknown>)
        : null;
    const businessError =
      typeof body?.error === "object" && body.error !== null
        ? (body.error as Record<string, unknown>)
        : null;
    const apiMessage =
      (typeof businessError?.message_ar === "string" &&
        businessError.message_ar) ||
      (typeof body?.message === "string" && body.message);

    if (apiMessage) return apiMessage;

    if (error.code && errorMessages[error.code]) {
      return errorMessages[error.code];
    }

    if (
      error.status === null &&
      /network error|timeout|failed to fetch/i.test(error.message)
    ) {
      return "تعذر الاتصال بالخادم. تحققي من اتصال الإنترنت وحاولي مرة أخرى.";
    }

    const validationMessage = Object.values(error.fieldErrors)
      .flat()
      .find((message) => message.trim().length > 0);

    return validationMessage || error.message;
  }

  return error instanceof Error
    ? error.message
    : "حدث خطأ غير متوقع أثناء تحديث السلة.";
}
