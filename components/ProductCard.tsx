import Image from "next/image";
import type { Product } from "@/lib/types/product";

interface ProductCardProps {
  product: Product;
  isLoggedIn: boolean;
  isAdding: boolean;
  onAddToCart: (productId: string) => void;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

export function ProductCard({
  product,
  isLoggedIn,
  isAdding,
  onAddToCart,
}: ProductCardProps) {
  const isSoldOut = product.stock === 0;

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-md ${
        isSoldOut ? "opacity-75" : ""
      }`}
    >
      <div className="relative aspect-[4/3] bg-zinc-100">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-cover ${isSoldOut ? "grayscale" : ""}`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-400">
            No image
          </div>
        )}

        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${
            isSoldOut
              ? "bg-red-600 text-white"
              : product.stock <= 3
                ? "bg-amber-500 text-white"
                : "bg-white/90 text-zinc-800 backdrop-blur-sm"
          }`}
        >
          {isSoldOut ? "Sold out" : `${product.stock} left`}
        </span>

        {isSoldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <span className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold uppercase tracking-wider text-white">
              Sold out
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="mb-2 text-lg font-semibold text-zinc-900">
          {product.name}
        </h2>

        <p className="mb-5 text-2xl font-bold text-zinc-900">
          {formatPrice(product.price)}
        </p>

        <button
          type="button"
          disabled={!isLoggedIn || isSoldOut || isAdding}
          onClick={() => onAddToCart(product.id)}
          className="mt-auto rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500"
        >
          {isAdding ? "Adding…" : isSoldOut ? "Unavailable" : "Add to cart"}
        </button>
      </div>
    </article>
  );
}
