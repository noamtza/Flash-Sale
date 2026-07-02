"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert } from "@/components/Alert";
import { ProductCard } from "@/components/ProductCard";
import { addToCart, fetchProducts } from "@/lib/api/client";
import type { Product } from "@/lib/types/product";
import {
  sanitizeUsernameInput,
  validateUsername,
} from "@/server/validation/username";

type Feedback =
  | { type: "success"; message: string }
  | { type: "error"; message: string };

const STOCK_POLL_INTERVAL_MS = 3000;

export default function Home() {
  const [userName, setUserName] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [addingProductId, setAddingProductId] = useState<string | null>(null);

  const usernameValidation = validateUsername(userName);
  const isLoggedIn = usernameValidation.valid;

  const loadProducts = useCallback(async (options?: { silent?: boolean }) => {
    const silent = options?.silent ?? false;

    if (!silent) {
      setIsLoading(true);
      setLoadError(null);
    }

    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch {
      if (!silent) {
        setLoadError("Could not load products. Please refresh the page.");
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    function refreshStock() {
      if (document.visibilityState === "visible") {
        void loadProducts({ silent: true });
      }
    }

    const intervalId = setInterval(refreshStock, STOCK_POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", refreshStock);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", refreshStock);
    };
  }, [loadProducts]);

  useEffect(() => {
    if (!feedback) return;

    const timer = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function handleAddToCart(productId: string) {
    if (!isLoggedIn) return;

    const product = products.find((item) => item.id === productId);
    setAddingProductId(productId);
    setFeedback(null);

    const result = await addToCart(productId, userName);

    setAddingProductId(null);

    if (result.ok) {
      setProducts((current) =>
        current.map((item) =>
          item.id === productId ? result.product : item,
        ),
      );
      setFeedback({
        type: "success",
        message: `${product?.name ?? "Item"} added to your cart!`,
      });
      return;
    }

    if (result.status === 409) {
      setProducts((current) =>
        current.map((item) =>
          item.id === productId ? { ...item, stock: 0 } : item,
        ),
      );
      setFeedback({
        type: "error",
        message: `${product?.name ?? "This product"} is sold out.`,
      });
      return;
    }

    setFeedback({
      type: "error",
      message: result.message,
    });
  }

  return (
    <div className="min-h-full bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              Flash Sale Store
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Limited stock — grab deals before they&apos;re gone.
            </p>
          </div>

          <div className="flex w-full flex-col gap-1.5 sm:w-64">
            <label
              htmlFor="userName"
              className="text-base font-bold text-zinc-900"
            >
              User name
            </label>
            <input
              id="userName"
              type="text"
              value={userName}
              onChange={(event) =>
                setUserName(sanitizeUsernameInput(event.target.value))
              }
              placeholder="Enter your name to shop"
              maxLength={30}
              autoComplete="username"
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 ${
                userName.length > 0 && !usernameValidation.valid
                  ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                  : "border-zinc-300 focus:border-zinc-500 focus:ring-zinc-200"
              }`}
            />
            {!isLoggedIn && userName.length === 0 && (
              <p className="text-left text-sm font-semibold text-zinc-700">
                Sign in with your name to add items to cart.
              </p>
            )}
            {userName.length > 0 && !usernameValidation.valid && (
              <p className="text-left text-sm font-medium text-red-600">
                {usernameValidation.message}
              </p>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {feedback && (
          <div className="mb-6">
            <Alert
              variant={feedback.type === "success" ? "success" : "error"}
              message={feedback.message}
              onDismiss={() => setFeedback(null)}
            />
          </div>
        )}

        {isLoading && (
          <p className="text-center text-sm text-zinc-500">Loading products…</p>
        )}

        {loadError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {loadError}
          </div>
        )}

        {!isLoading && !loadError && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isLoggedIn={isLoggedIn}
                isAdding={addingProductId === product.id}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
