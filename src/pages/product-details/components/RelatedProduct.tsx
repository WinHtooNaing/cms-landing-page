
import type { Product } from "@/types/product"
import ProductLists from "@/components/products/ProductLists"

const RelatedProduct = ({ relatedProducts }: { relatedProducts: Product[] }) => {
  return (
    <div className="mt-20">
      <h1 className="mb-10 text-center text-4xl font-bold">Related Products</h1>
      <div className="mt-4 w-[80%] mx-auto">
        <ProductLists products={relatedProducts} />
      </div>
    </div>
  )
}

export default RelatedProduct
