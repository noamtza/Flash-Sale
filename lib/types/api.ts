import type { Product } from "@/lib/types/product";

export interface ProductsResponse {
  products: Product[];
}

export interface AddToCartResponse {
  message: string;
  product: Product;
}

export interface ApiErrorResponse {
  error: string;
}

export interface AddToCartRequest {
  productId: string;
  userName: string;
  quantity?: number;
}

export type AddToCartResult =
  | { ok: true; product: Product }
  | { ok: false; status: number; message: string };
