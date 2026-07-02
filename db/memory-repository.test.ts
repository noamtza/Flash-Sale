import { describe, expect, it } from "vitest";
import { InMemoryProductRepository } from "@/db/memory-repository";
import type { Product } from "@/lib/types/product";

const testProduct: Product = {
  id: "test-prod",
  name: "Flash Deal",
  price: 49.99,
  stock: 3,
  imageUrl: "/products/wireless-earbuds.jpg",
};

function burstReserve(
  repository: InMemoryProductRepository,
  productId: string,
  count: number,
) {
  return Promise.all(
    Array.from({ length: count }, () =>
      Promise.resolve().then(() => repository.reserveStock(productId)),
    ),
  );
}

describe("InMemoryProductRepository.reserveStock", () => {
  it("reserves stock and returns the updated product", () => {
    const repository = new InMemoryProductRepository([{ ...testProduct }]);

    const result = repository.reserveStock("test-prod");

    expect(result).toEqual({
      ok: true,
      product: { ...testProduct, stock: 2 },
    });
    expect(repository.findById("test-prod")?.stock).toBe(2);
  });

  it("returns NOT_FOUND for an unknown product", () => {
    const repository = new InMemoryProductRepository([{ ...testProduct }]);

    const result = repository.reserveStock("missing");

    expect(result).toEqual({ ok: false, error: "NOT_FOUND" });
  });

  it("returns INSUFFICIENT_STOCK when quantity exceeds available stock", () => {
    const repository = new InMemoryProductRepository([
      { ...testProduct, stock: 1 },
    ]);

    const result = repository.reserveStock("test-prod", 2);

    expect(result).toEqual({ ok: false, error: "INSUFFICIENT_STOCK" });
    expect(repository.findById("test-prod")?.stock).toBe(1);
  });

  it("handles concurrent requests without overselling", async () => {
    const repository = new InMemoryProductRepository([{ ...testProduct }]);
    const concurrentRequests = 10;

    const results = await burstReserve(
      repository,
      "test-prod",
      concurrentRequests,
    );

    const successes = results.filter((result) => result.ok);
    const insufficient = results.filter(
      (result) => !result.ok && result.error === "INSUFFICIENT_STOCK",
    );

    expect(successes).toHaveLength(testProduct.stock);
    expect(insufficient).toHaveLength(concurrentRequests - testProduct.stock);
    expect(repository.findById("test-prod")?.stock).toBe(0);
  });

  it("never allows stock to go negative under concurrent load", async () => {
    const repository = new InMemoryProductRepository([
      { ...testProduct, stock: 5 },
    ]);

    await burstReserve(repository, "test-prod", 20);

    const finalStock = repository.findById("test-prod")?.stock;
    expect(finalStock).toBeGreaterThanOrEqual(0);
    expect(finalStock).toBe(0);
  });
});
