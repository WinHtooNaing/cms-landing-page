# React + TypeScript + Vite + shadcn/ui

## AI Shopping Assistant

The product listing page's floating assistant button opens a right-side drawer. Product-finding requests use the products API `search` parameter and update the main Products grid with the same results; Groq ranks matching catalog products without exposing the API key in browser code. Assistant replies are cached in browser local storage for five minutes. The assistant can recommend products and add selected, in-stock items to the authenticated shopper's cart. Requests unrelated to catalog shopping are redirected back to product help.

Configure `GROQ_API_KEY` in the Vercel project environment variables, or in your local `.env` file to use the assistant with `npm run dev`. The assistant defaults to `openai/gpt-oss-20b`; optionally set `GROQ_MODEL` to select another model available to your Groq account. Do not prefix the API key with `VITE_`.

The Vite dev server provides the same local API route. You can also use the Vercel CLI (`vercel dev`) with the variables configured in your local Vercel environment.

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

