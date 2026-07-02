# Flash Sale Store — Architecture

A Next.js App Router application for a limited-stock flash sale. The codebase is organized in layers so the in-memory database can later be replaced with SQLite without rewriting controllers or the UI.

## High-level overview

```
┌─────────────────────────────────────────────────────────────┐
│  Frontend (React)                                           │
│  app/page.tsx  ·  components/  ·  lib/api/client.ts         │
└───────────────────────────┬─────────────────────────────────┘
                            │ fetch()
┌───────────────────────────▼─────────────────────────────────┐
│  Controllers (API routes)                                   │
│  app/api/products/route.ts  ·  app/api/cart/route.ts        │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│  Services + validation                                      │
│  server/services/  ·  server/validation/                    │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│  Data access                                                │
│  db/repository.ts  ·  db/memory-repository.ts               │
└─────────────────────────────────────────────────────────────┘
```

## Folder structure

```
app/
  page.tsx                  # Main store UI (client component)
  layout.tsx                # Root layout
  api/
    products/route.ts       # GET /api/products
    cart/route.ts           # POST /api/cart

components/
  ProductCard.tsx           # Product card with image, stock badge, add-to-cart
  Alert.tsx                 # Success / error banner

server/
  services/
    product.service.ts      # getAllProducts()
    cart.service.ts         # addToCart() — business logic
  validation/
    username.ts             # Username rules (length, alphanumeric)
  utils/
    response.ts               # Shared JSON error helper

db/
  repository.ts             # ProductRepository interface
  memory-repository.ts      # In-memory Map implementation
  seed.ts                   # Initial product data
  index.ts                  # Singleton repository export

lib/
  api/client.ts             # Browser-side fetch wrappers
  types/
    product.ts              # Product domain type
    api.ts                  # API request/response types

public/products/            # Static product images
```

## Request flows

### Load products

1. `app/page.tsx` calls `fetchProducts()` from `lib/api/client.ts`
2. Client sends `GET /api/products`
3. Controller delegates to `getAllProducts()` in `server/services/product.service.ts`
4. Service calls `productRepository.findAll()` from `db/`
5. JSON response: `{ products: Product[] }`

### Add to cart

1. User enters a valid username and clicks **Add to cart**
2. Client sends `POST /api/cart` with `{ productId, userName, quantity }`
3. Controller validates the HTTP payload shape
4. `server/services/cart.service.ts`:
   - Validates username via `server/validation/username.ts`
   - Calls `productRepository.reserveStock(productId, quantity)`
5. On success: `{ message, product, userName }` with updated stock
6. On failure: `404` (not found), `409` (insufficient stock), or `400` (invalid input)

### Live stock updates

All shoppers see the same remaining stock counts. The UI polls the server every **3 seconds**:

1. `app/page.tsx` calls `GET /api/products` on an interval (`STOCK_POLL_INTERVAL_MS = 3000`)
2. Background polls are **silent** — no loading spinner, only the initial load shows one
3. Polling pauses while the browser tab is hidden and resumes when the tab becomes visible again
4. Add-to-cart still updates the local count immediately from the API response; the next poll keeps all tabs in sync

This uses the shared in-memory repository on the server as the single source of truth.

#### Why polling (for this assignment)?

Polling was chosen deliberately as a **simple, pragmatic fit** for a take-home project:

- **No extra infrastructure** — reuses the existing `GET /api/products` endpoint; no WebSocket server, SSE handlers, or pub/sub layer
- **Easy to understand and demo** — open two tabs, add to cart in one, watch the other update within a few seconds
- **Sufficient for the scope** — meets the requirement to show everyone the live remaining count without over-engineering

We are aware of polling's **trade-offs**:

| Disadvantage | Impact |
|--------------|--------|
| **Latency** | Updates can lag by up to the poll interval (~3s), not instant |
| **Extra load** | Every client hits the server repeatedly, even when nothing changed |
| **Does not scale as well** | At high traffic, constant polling adds unnecessary requests |

**Production alternatives** we would consider next:

- **Server-Sent Events (SSE)** — server pushes stock changes over a single long-lived HTTP connection; simpler than WebSockets for one-way updates
- **WebSockets** — full bidirectional real-time channel if cart/checkout interactions also need instant sync
- **Short polling + cache headers** — `ETag` / `If-None-Match` to return `304` when stock unchanged, reducing bandwidth while keeping the same model

For a flash sale at scale, SSE or WebSockets would be the preferred upgrade path; polling is a conscious MVP choice here, not an oversight.

## Domain model

```ts
interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  imageUrl: string;
}
```

Stock is decremented **immediately** when an item is added to cart (inventory reservation), not at checkout. This prevents overselling during a flash sale.

## API reference

| Method | Endpoint         | Description                    |
|--------|------------------|--------------------------------|
| GET    | `/api/products`  | List all products with stock   |
| POST   | `/api/cart`      | Reserve stock for a product    |

**POST /api/cart body:**

```json
{
  "productId": "prod-1",
  "userName": "Noam12",
  "quantity": 1
}
```

## Username validation

Applied on both the **client** (instant feedback) and **server** (cannot be bypassed).

| Rule              | Value                          |
|-------------------|--------------------------------|
| Min length        | 2 characters                   |
| Max length        | 30 characters                  |
| Allowed chars     | Letters and numbers only       |
| Purpose           | Data integrity, basic XSS prevention |

Invalid characters are stripped as the user types. The server re-validates on every cart request.

## Concurrency strategy

Flash sales require atomic stock updates so two simultaneous requests cannot sell the last item twice.

### Current: in-memory repository

`InMemoryProductRepository.reserveStock()` performs a synchronous **check-and-set** inside a single Node.js thread:

1. Read current stock
2. Reject if `stock < quantity`
3. Write decremented stock

In Node’s single-threaded event loop, synchronous code in one request handler completes before the next runs, so this is atomic **within a single server process**.

### Future: SQLite

Replace `InMemoryProductRepository` with `SqliteProductRepository` implementing the same `ProductRepository` interface. Stock reservation should be one conditional SQL statement:

```sql
UPDATE products
SET stock = stock - ?
WHERE id = ? AND stock >= ?;
```

- `changes === 0` → product not found or insufficient stock
- No separate read-then-write step, so concurrent requests cannot oversell

Only `db/index.ts` (the repository factory) needs to change; services and API routes stay the same.

### Limitations of in-memory storage

| Concern                         | Impact                                      |
|---------------------------------|---------------------------------------------|
| Single process                  | Safe within one Node server                   |
| Multiple server instances       | Each has its own memory — not production-safe |
| Server restart                  | All data resets to `seed.ts`                |
| Dev hot reload                  | Singleton on `globalThis` preserves state   |

## Design decisions

| Decision                        | Rationale                                                |
|---------------------------------|----------------------------------------------------------|
| Controller → service → db layers | Clear separation; easy to test and swap storage        |
| Repository pattern              | SQLite is a drop-in replacement for the in-memory store  |
| Immediate stock decrement       | Reserves inventory at cart time for flash-sale safety    |
| Client + server validation      | Good UX on the client; security enforced on the server   |
| Singleton `productRepository`   | Survives Next.js hot reload in development               |
| Static images in `public/`      | Simple serving; no external image dependency             |

## Testing

Tests use **Vitest** and live next to the code they cover:

```
db/memory-repository.test.ts       # Stock reservation, concurrency burst
server/validation/username.test.ts # Username rules, XSS-style inputs
```

```bash
npm test          # run once
```

Tests use isolated repository instances and do **not** affect the running dev server or UI.

## Running the app

```bash
cd flash-sale-store
npm run dev       # http://localhost:3000
npm run build     # production build
npm test          # run tests
```

## Future improvements

- [ ] `SqliteProductRepository` with atomic `UPDATE … WHERE stock >= ?`
- [ ] Persist cart sessions per username
- [ ] Server-side rate limiting on `/api/cart`
- [ ] WebSocket/SSE instead of polling for lower latency at scale
