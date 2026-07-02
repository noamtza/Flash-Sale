import type { Product } from "@/lib/types/product";

export const seedProducts: Product[] = [
  {
    id: "prod-1",
    name: "Wireless Earbuds",
    price: 79.99,
    stock: 12,
    imageUrl: "/products/wireless-earbuds.jpg",
  },
  {
    id: "prod-2",
    name: "Smart Watch",
    price: 199.99,
    stock: 5,
    imageUrl: "/products/smart-watch.jpg",
  },
  {
    id: "prod-3",
    name: "Portable Charger",
    price: 34.99,
    stock: 20,
    imageUrl: "/products/portable-charger.jpg",
  },
  {
    id: "prod-4",
    name: "Mechanical Keyboard",
    price: 129.99,
    stock: 3,
    imageUrl: "/products/mechanical-keyboard-v2.jpg",
  },
];
