import type { Product, ReserveStockResult } from "@/lib/types/product";
import type { ProductRepository } from "@/db/repository";
import { seedProducts } from "@/db/seed";

export class InMemoryProductRepository implements ProductRepository {
  private products: Map<string, Product>;

  constructor(initialProducts: Product[] = seedProducts) {
    this.products = new Map(
      initialProducts.map((product) => [product.id, { ...product }]),
    );
  }

  findAll(): Product[] {
    return Array.from(this.products.values()).map((product) => ({ ...product }));
  }

  findById(id: string): Product | null {
    const product = this.products.get(id);
    return product ? { ...product } : null;
  }

  reserveStock(productId: string, quantity = 1): ReserveStockResult {
    const product = this.products.get(productId);

    if (!product) {
      return { ok: false, error: "NOT_FOUND" };
    }

    if (product.stock < quantity) {
      return { ok: false, error: "INSUFFICIENT_STOCK" };
    }

    const updated: Product = {
      ...product,
      stock: product.stock - quantity,
    };

    this.products.set(productId, updated);

    return { ok: true, product: { ...updated } };
  }
}
