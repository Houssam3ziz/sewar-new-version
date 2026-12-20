import type {
  ISODateTime,
  Karat,
  Money,
} from "@/interfaces/services/webApi";

export interface TrackingTimelineStep {
  key: string;
  label: string;
  at: ISODateTime | null;
  state: "done" | "current" | "upcoming";
}

export interface TrackingProduct {
  name: string;
  image: string | null;
  karat: Karat;
  gross_grams: number;
  line_total: Money;
}

export interface TrackingResponseData {
  tracking: {
    number: string;
    status: string;
    status_label: string;
    item_count: number;
    total: Money;
    timeline: TrackingTimelineStep[];
    shipment: {
      type: "door" | "pickup";
      carrier: string | null;
      waybill: string | null;
      eta_text: string | null;
      insurance_text: string | null;
      pickup_location: {
        name: string;
        address: string | null;
        hours: string | null;
      } | null;
      tracking_url: string | null;
      tracking_events: { text: string; at: ISODateTime }[];
    };
    pickup: { code: string; ready: boolean } | null;
    lines: TrackingProduct[];
    support_whatsapp: string | null;
    totals: {
      gold_subtotal: Money;
      making_subtotal: Money;
      discount_total: Money;
      stones_subtotal: Money;
      shipping_fee: Money;
      total: Money;
    };
  };
  server_time: ISODateTime;
}

export interface TrackOrderRequest {
  number: string;
  phone_last4: string;
}
