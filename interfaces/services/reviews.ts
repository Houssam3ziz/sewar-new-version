import type { Envelope } from "@/interfaces/services/webApi";

/** GET /reviews/summary (WEB-API §10.10). */
export interface ReviewSummary {
  average: number;
  count: number;
  distribution: Record<"1" | "2" | "3" | "4" | "5", number>;
  recommend_pct: number | null;
  /** null with fewer than 5 recent deliveries. */
  avg_delivery_hours: number | null;
  dimensions: { quality: number | null; packaging: number | null; delivery: number | null; service: number | null };
}

/** GET /reviews item: approved only. */
export interface Review {
  id: number;
  author: string;
  city: string | null;
  rating: number;
  text: string | null;
  recommend: boolean;
  verified: boolean;
  product: { slug: string | null; name: string } | null;
  created_at: string;
}

export interface ReviewSummaryResponse extends Envelope {
  review_summary: ReviewSummary;
}

export interface ReviewsResponse extends Envelope {
  reviews: Review[];
  meta: { current_page: number; per_page: number; last_page: number; total: number };
}
