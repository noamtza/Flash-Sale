export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  imageUrl: string;
}

export type ReserveStockError = "NOT_FOUND" | "INSUFFICIENT_STOCK";

export type ReserveStockResult =
  | { ok: true; product: Product }
  | { ok: false; error: ReserveStockError };
