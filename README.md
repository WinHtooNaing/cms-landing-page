# React + TypeScript + Vite + shadcn/ui

This is a CMS project with React, TypeScript, and shadcn/ui.

## Source structure

```text
src/
  pages/
    home/
      index.tsx
      api/
      components/
      types/
    orders/
      index.tsx
      api/orders.ts
    order-details/
      index.tsx
      api/order-details.ts
    cart/
      index.tsx
      api/addToCart.ts
      api/checkout.ts
    contact/
      index.tsx
      api/contact.ts
    products/
      index.tsx
      api/products.ts
    product-details/
      index.tsx
      api/product-details.ts
  api/          # APIs shared across pages
  components/   # Components shared across pages
  types/        # Types shared across features
  layouts/
  hooks/
  lib/
  provider/
  store/
```

- Keep page-only code beside its page, under `api/`, `components/`, or `types/` as needed.
- Put code used by multiple pages in the existing top-level shared folders.
- Keep order-list and order-detail queries in their respective page APIs; shared payment submission stays in `src/api/payments.ts`.
- Keep new-collection queries with Home, while product-list and product-detail queries live with their respective pages.
- Use relative imports between files within the same page feature; use the `@/` alias for shared modules.
- Keep shared app infrastructure such as layouts, providers, hooks, and utilities in their existing top-level folders.

