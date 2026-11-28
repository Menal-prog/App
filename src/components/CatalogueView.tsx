import { Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PRODUCT_CATEGORIES, PRODUCTS } from '../data/storeData.ts';
import type { Product, ProductCategory } from '../types.ts';
import { ProductImage } from './ProductImage.tsx';

interface CatalogueViewProps {
  onSelectProduct: (product: Product) => void;
  onAddToBag: (product: Product, size: string) => void;
  onAskAboutProduct: (product: Product) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function CatalogueView({
  onSelectProduct,
  onAddToBag,
  onAskAboutProduct,
}: CatalogueViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [addedId, setAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      const matchesCat = selectedCategory === 'All' || product.category === selectedCategory;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.material.toLowerCase().includes(q) ||
        product.color.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [selectedCategory, searchQuery, sortBy]);

  const handleQuickAdd = (product: Product) => {
    const defaultSize = product.sizes[1] || product.sizes[0];
    onAddToBag(product, defaultSize);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header */}
      <div className="border-b border-stone-200 pb-6">
        <p className="text-xs font-medium tracking-wider text-stone-500 uppercase">
          Full Collection · {PRODUCTS.length} Garments &amp; Goods
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h1 className="font-display text-4xl font-semibold text-[#141615]">
            StyleNest Catalogue
          </h1>
          <p className="max-w-md text-sm text-stone-600">
            Select any garment for full fabric specifications, sizing notes, or direct Gemini
            assistant guidance.
          </p>
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        {/* Interactive Category Segmented Filter */}
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg border border-stone-200 bg-white p-1"
          role="tablist"
          aria-label="Filter products by category"
        >
          {(['All', ...PRODUCT_CATEGORIES] as const).map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#183D32] text-white'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-[#141615]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Search & Sort */}
        <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search garments, fabrics, colors..."
              aria-label="Search product catalogue"
              className="w-full rounded-md border border-stone-300 bg-white py-2 pr-3 pl-9 text-xs text-[#141615] placeholder:text-stone-400 focus:border-[#183D32] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-stone-500" aria-hidden="true" />
            <label htmlFor="catalogue-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalogue-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-[#141615] focus:border-[#183D32] focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Count Metadata */}
      <div className="mt-4 flex items-center justify-between text-xs text-stone-500">
        <span className="tabular-nums">
          Showing {filteredProducts.length} of {PRODUCTS.length} items
        </span>
        {(selectedCategory !== 'All' || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="font-medium text-[#183D32] underline underline-offset-4 cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 rounded-lg border border-stone-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-[#141615]">No matching garments found</p>
          <p className="mt-1 text-sm text-stone-600">
            Try clearing your search term or switching to another wardrobe category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="mt-4 rounded-md bg-[#183D32] px-4 py-2 text-xs font-medium text-white hover:bg-[#122E25] cursor-pointer"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col justify-between rounded-lg border border-stone-200 bg-white transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="block w-full overflow-hidden rounded-t-lg bg-stone-100 aspect-[4/3] cursor-pointer"
                >
                  <ProductImage
                    src={product.image}
                    alt={`${product.name} in ${product.color}`}
                    label={product.name}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                </button>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                    <div className="flex items-center gap-1.5 truncate">
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.color}</span>
                    </div>
                    {product.highlightTag && (
                      <span className="font-medium text-[#183D32] whitespace-nowrap shrink-0">
                        {product.highlightTag}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="mt-2 block text-left text-base font-semibold text-[#141615] transition-colors hover:text-[#183D32] cursor-pointer"
                  >
                    {product.name}
                  </button>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-600">
                    {product.description}
                  </p>

                  <p className="mt-3 text-xs text-stone-500">
                    Sizes: <span className="font-medium text-stone-700">{product.sizes.join(' · ')}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-stone-100 px-5 py-3.5">
                <span className="font-mono text-base font-medium text-[#141615] tabular-nums">
                  ${product.price}
                </span>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onAskAboutProduct(product)}
                    className="rounded border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-[#141615] transition-colors hover:bg-stone-50 cursor-pointer whitespace-nowrap"
                  >
                    Ask AI
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(product)}
                    className="rounded bg-[#183D32] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#122E25] cursor-pointer whitespace-nowrap"
                  >
                    {addedId === product.id ? 'Added' : 'Add to Bag'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
