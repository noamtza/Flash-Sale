import { InMemoryProductRepository } from "@/db/memory-repository";
import type { ProductRepository } from "@/db/repository";
import { seedProducts } from "@/db/seed";

const globalForDb = globalThis as typeof globalThis & {
  productRepository?: ProductRepository;
};

function isStaleRepository(repository: ProductRepository): boolean {
  const products = repository.findAll();

  if (products.length !== seedProducts.length) {
    return true;
  }

  return seedProducts.some((seed) => {
    const current = products.find((product) => product.id === seed.id);
    return !current || current.imageUrl !== seed.imageUrl;
  });
}

function createRepository(): ProductRepository {
  return new InMemoryProductRepository();
}

/**
 * Singleton repository instance survives hot reloads in development.
 * Recreates the repository when seed data changes (e.g. new image paths).
 * Replace this factory with a SQLite-backed repository when ready.
 */
export const productRepository: ProductRepository =
  globalForDb.productRepository && !isStaleRepository(globalForDb.productRepository)
    ? globalForDb.productRepository
    : createRepository();

if (process.env.NODE_ENV !== "production") {
  globalForDb.productRepository = productRepository;
}
