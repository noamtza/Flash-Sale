import { productRepository } from "@/db";
import type { Product } from "@/lib/types/product";
import { validateUsername } from "@/server/validation/username";

export type AddToCartServiceResult =
  | { ok: true; product: Product; userName: string }
  | { ok: false; status: number; message: string };

export function addToCart(
  productId: string,
  userName: string,
  quantity: number,
): AddToCartServiceResult {
  const usernameValidation = validateUsername(userName);

  if (!usernameValidation.valid) {
    return {
      ok: false,
      status: 400,
      message: usernameValidation.message,
    };
  }

  const result = productRepository.reserveStock(productId, quantity);

  if (!result.ok) {
    if (result.error === "NOT_FOUND") {
      return { ok: false, status: 404, message: "Product not found" };
    }

    return { ok: false, status: 409, message: "Insufficient stock" };
  }

  return {
    ok: true,
    product: result.product,
    userName: usernameValidation.username,
  };
}
