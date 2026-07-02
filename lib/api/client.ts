import type {
  AddToCartResult,
  ApiErrorResponse,
  AddToCartResponse,
  ProductsResponse,
} from "@/lib/types/api";
import type { Product } from "@/lib/types/product";

export type { AddToCartResult };

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch("/api/products");

  if (!response.ok) {
    throw new Error("Failed to load products");
  }

  const data = (await response.json()) as ProductsResponse;
  return data.products;
}

export async function addToCart(
  productId: string,
  userName: string,
  quantity = 1,
): Promise<AddToCartResult> {
  const response = await fetch("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, userName, quantity }),
  });

  if (response.ok) {
    const data = (await response.json()) as AddToCartResponse;
    return { ok: true, product: data.product };
  }

  const data = (await response.json()) as ApiErrorResponse;
  return { ok: false, status: response.status, message: data.error };
}
