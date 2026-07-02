import { NextResponse } from "next/server";
import { getAllProducts } from "@/server/services/product.service";

export function GET() {
  const products = getAllProducts();
  return NextResponse.json({ products });
}
