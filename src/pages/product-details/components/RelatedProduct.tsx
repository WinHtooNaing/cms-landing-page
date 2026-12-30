import ProductCard from "@/components/products/ProductCard"
import type { Product } from "@/types/product"

const RelatedProduct = ({ relatedProducts }: { relatedProducts: Product[] }) => {
  if (relatedProducts.length === 0) return null

  return (
    <section className="wrap mt-16 border-t border-border pt-12 sm:mt-20" aria-labelledby="related-products-title">
      <header className="mb-8 max-w-2xl">
        <p className="eyebrow">You may also like</p>
        <h2
          id="related-products-title"
          className="mt-2.5 text-[1.75rem] leading-[1.1] font-extrabold tracking-[-0.025em] sm:text-4xl"
        >
          More from this collection
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          Other favourites shoppers are picking from the same category.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {relatedProducts.slice(0, 4).map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>
    </section>
  )
}

export default RelatedProduct
