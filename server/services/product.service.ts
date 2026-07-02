import { productRepository } from "@/db";
import type { Product } from "@/lib/types/product";

export function getAllProducts(): Product[] {
  return productRepository.findAll();
}
