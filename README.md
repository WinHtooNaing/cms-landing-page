# React + TypeScript + Vite + shadcn/ui

## AI Shopping Assistant

The product listing page's floating assistant button opens a right-side drawer. Product-finding requests use the products API `search` parameter and update the main Products grid with the same results; Groq ranks matching catalog products without exposing the API key in browser code. Assistant replies are cached in browser local storage for five minutes. The assistant can recommend products and add selected, in-stock items to the authenticated shopper's cart. Requests unrelated to catalog shopping are redirected back to product help.

The assistant API is a separate Express service in `D:\intern-cms\ai-assistant-api`. Start it separately with `npm run dev` after setting `GROQ_API_KEY` in that service's `.env`. The API defaults to `openai/gpt-oss-20b`; set `GROQ_MODEL` there to select another model available to your Groq account. Configure the frontend's `VITE_AI_ASSISTANT_API_URL` to the API base URL (default: `http://localhost:3001`) and allow the frontend origin in the API's `CORS_ORIGIN`. Never put the Groq API key in a `VITE_` variable.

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

