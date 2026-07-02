import type { Product, ReserveStockResult } from "@/lib/types/product";

/**
 * Data-access contract shared by all storage backends.
 * Swap `InMemoryProductRepository` for `SqliteProductRepository` without
 * changing service or controller layers.
 */
export interface ProductRepository {
  findAll(): Product[];
  findById(id: string): Product | null;
  /**
   * Atomically decrement stock when reserving inventory for a cart.
   * SQLite replacement should use a single conditional UPDATE … WHERE stock >= ?
   * so concurrent requests cannot oversell.
   */
  reserveStock(productId: string, quantity?: number): ReserveStockResult;
}
