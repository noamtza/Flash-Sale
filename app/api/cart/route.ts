import { NextResponse } from "next/server";
import type { AddToCartRequest } from "@/lib/types/api";
import { addToCart } from "@/server/services/cart.service";
import { jsonError } from "@/server/utils/response";

export async function POST(request: Request) {
  let body: Partial<AddToCartRequest>;

  try {
    body = (await request.json()) as Partial<AddToCartRequest>;
  } catch {
    return jsonError("Invalid JSON body", 400);
  }

  const { productId, userName, quantity = 1 } = body;

  if (!productId || typeof productId !== "string") {
    return jsonError("productId is required", 400);
  }

  if (!userName || typeof userName !== "string") {
    return jsonError("userName is required", 400);
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    return jsonError("quantity must be a positive integer", 400);
  }

  const result = addToCart(productId, userName, quantity);

  if (!result.ok) {
    return jsonError(result.message, result.status);
  }

  return NextResponse.json({
    message: "Added to cart",
    product: result.product,
    userName: result.userName,
  });
}
