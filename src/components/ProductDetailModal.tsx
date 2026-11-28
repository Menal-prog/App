import { Check, MessageSquare, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '../types.ts';
import { ProductImage } from './ProductImage.tsx';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product, size: string) => void;
  onAskAboutProduct: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToBag,
  onAskAboutProduct,
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) return null;

  const activeSize =
    selectedSize && product.sizes.includes(selectedSize)
      ? selectedSize
      : product.sizes[1] || product.sizes[0];

  const handleAdd = () => {
    onAddToBag(product, activeSize);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-lg border border-stone-200 bg-white shadow-xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white/95 text-stone-700 transition-colors hover:bg-stone-100 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Product Visual */}
        <div className="bg-stone-100 aspect-[4/3] md:aspect-auto md:min-h-[460px]">
          <ProductImage
            src={product.image}
            alt={`${product.name} in ${product.color}`}
            label={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
              <span aria-hidden="true">·</span>
              <span>{product.color}</span>
            </div>

            <h2
              id="pdp-modal-title"
              className="mt-2 font-display text-3xl font-semibold text-[#141615]"
            >
              {product.name}
            </h2>

            <p className="mt-2 font-mono text-xl font-medium text-[#141615] tabular-nums">
              ${product.price}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-stone-600">{product.description}</p>

            {/* Size Selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#141615]">Select Size</span>
                <span className="text-stone-500">In Stock · Ships in 24h</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const isSelected = activeSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#183D32] bg-[#183D32] text-white'
                          : 'border-stone-300 bg-white text-[#141615] hover:border-stone-500'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fabric & Fit Specs */}
            <dl className="mt-6 space-y-3 border-t border-stone-200 pt-5 text-xs">
              <div>
                <dt className="font-semibold text-[#141615]">Material</dt>
                <dd className="mt-0.5 text-stone-600">{product.material}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#141615]">Fit Guidance</dt>
                <dd className="mt-0.5 text-stone-600">{product.fitNotes}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#141615]">Care</dt>
                <dd className="mt-0.5 text-stone-600">{product.careInstructions}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[#183D32] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#122E25] cursor-pointer whitespace-nowrap"
            >
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Added ({activeSize})</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>Add to Bag — ${product.price}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                onAskAboutProduct(product);
                onClose();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-3 text-sm font-medium text-[#141615] transition-colors hover:bg-stone-50 cursor-pointer whitespace-nowrap"
            >
              <MessageSquare className="h-4 w-4 text-[#183D32]" aria-hidden="true" />
              <span>Ask Assistant</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
