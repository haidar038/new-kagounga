import type { ProductDetail } from "../types/content";

export const DETAIL_KEYS = [
  "packaging",
  "dimensions",
  "netWeight",
  "grossWeight",
  "origin",
  "shelfLife",
  "certification",
] as const;

export type ProductDetailKey = (typeof DETAIL_KEYS)[number];

const DETAIL_LABELS: Record<string, ProductDetailKey> = {
  packaging: "packaging",
  kemasan: "packaging",
  dimensions: "dimensions",
  dimensi: "dimensions",
  "net weight": "netWeight",
  "berat bersih": "netWeight",
  "gross weight": "grossWeight",
  "berat kotor": "grossWeight",
  origin: "origin",
  "country of origin": "origin",
  asal: "origin",
  "negara asal": "origin",
  "shelf life": "shelfLife",
  "masa simpan": "shelfLife",
  certification: "certification",
  sertifikasi: "certification",
};

/** True when a spec row duplicates a populated detail field (hide it to avoid repetition). */
export function specCoveredByDetail(label: string, product: ProductDetail): boolean {
  const key = DETAIL_LABELS[label.trim().toLowerCase()];
  if (!key) return false;
  const value = product[key];
  return typeof value === "string" ? value.trim() !== "" : value != null;
}
