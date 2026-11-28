import { ArrowRight, MessageSquare, Search, ShieldCheck, Truck } from 'lucide-react';
import { useState } from 'react';
import { HERO_IMAGE, PRODUCTS } from '../data/storeData.ts';
import type { Product, ViewId } from '../types.ts';
import { ProductImage } from './ProductImage.tsx';

interface LandingViewProps {
  onNavigate: (view: ViewId) => void;
  onQuickAsk: (question: string, product?: Product) => void;
  onSelectProduct: (product: Product) => void;
  onAddToBag: (product: Product, size: string) => void;
}

const QUICK_PROMPTS = [
  'Which size fits a 39-inch chest?',
  'How fast is express delivery?',
  'Explain your 30-day instant exchange',
];

export function LandingView({
  onNavigate,
  onQuickAsk,
  onSelectProduct,
  onAddToBag,
}: LandingViewProps) {
  const [quickInput, setQuickInput] = useState('');
  const featuredProducts = PRODUCTS.slice(0, 4);

  const handleHeroAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickInput.trim();
    if (!trimmed) {
      onNavigate('support');
      return;
    }
    onQuickAsk(trimmed);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
      {/* Section 1: Asymmetric Split Storefront & AI Concierge Hero */}
      <section className="grid grid-cols-1 items-stretch gap-8 py-8 lg:grid-cols-12 lg:py-12">
        <div className="flex flex-col justify-between lg:col-span-6 lg:py-4">
          <div>
            <p className="text-xs font-medium tracking-wider text-stone-500 uppercase">
              Contemporary Apparel · Intelligent Client Care
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.5rem,4.5vw,3.9rem)] leading-[1.06] font-semibold tracking-tight text-[#141615] [text-wrap:balance]">
              Tailored wardrobe essentials, backed by instant guidance.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600">
              Explore StyleNest&apos;s curated collection of natural-fiber outerwear, knitwear, and
              tailoring. Ask our Gemini-powered concierge anything about garment fit, fabric care,
              delivery timelines, or 30-day exchanges.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('catalogue')}
                className="inline-flex items-center gap-2 rounded-md bg-[#183D32] px-5 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#122E25] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Catalogue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('support')}
                className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-5 py-3 text-sm font-medium text-[#141615] transition-colors duration-150 hover:border-stone-400 hover:bg-stone-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="h-4 w-4 text-[#183D32]" aria-hidden="true" />
                <span>Open Support Chat</span>
              </button>
            </div>
          </div>

          {/* Direct Hero Assistant Input */}
          <div className="mt-10 border-t border-stone-200 pt-6">
            <label
              htmlFor="hero-quick-ask"
              className="block text-xs font-semibold tracking-wide text-stone-700"
            >
              Ask the StyleNest Assistant
            </label>
            <form onSubmit={handleHeroAsk} className="mt-2.5 flex gap-2">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400"
                  aria-hidden="true"
                />
                <input
                  id="hero-quick-ask"
                  type="text"
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  placeholder="Ask about trench sizing, wool care, shipping, or returns..."
                  className="w-full rounded-md border border-stone-300 bg-white py-2.5 pr-3 pl-10 text-sm text-[#141615] placeholder:text-stone-400 focus:border-[#183D32] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-md bg-[#141615] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ask
              </button>
            </form>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-stone-500">
              <span>Try:</span>
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onQuickAsk(prompt)}
                  className="text-left text-stone-600 underline decoration-stone-300 underline-offset-4 transition-colors hover:text-[#183D32] hover:decoration-[#183D32] cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Hero Editorial Lookbook Visual */}
        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[340px] overflow-hidden rounded-lg border border-stone-200 bg-stone-200 lg:min-h-[500px]">
            <ProductImage
              src={HERO_IMAGE}
              alt="StyleNest Autumn-Winter tailored camel coat and charcoal pleated wool trousers editorial lookbook"
              label="StyleNest Atelier Collection"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-6 text-white">
              <p className="text-xs font-medium tracking-wide text-stone-200">
                Autumn / Winter Capsule · 12 Signature Pieces
              </p>
              <p className="mt-1 font-display text-2xl font-medium">
                Natural wool, raw Japanese selvedge, and combed cotton.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Service Guarantee Strip */}
      <section className="grid grid-cols-1 divide-y divide-stone-200 border-y border-stone-200 bg-white sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
        <div className="p-5">
          <p className="text-xs font-medium text-stone-500">Standard &amp; Express</p>
          <p className="mt-1 text-base font-semibold text-[#141615] tabular-nums">
            1–5 Business Days
          </p>
          <p className="mt-1 text-xs text-stone-600">
            Free standard shipping on all orders over $150.
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-stone-500">Return Window</p>
          <p className="mt-1 text-base font-semibold text-[#141615] tabular-nums">
            30 Days Free Returns
          </p>
          <p className="mt-1 text-xs text-stone-600">
            Prepaid domestic courier label included with every parcel.
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-stone-500">Size Swaps</p>
          <p className="mt-1 text-base font-semibold text-[#141615]">Instant Exchanges</p>
          <p className="mt-1 text-xs text-stone-600">
            Replacement dispatches as soon as your return label scans.
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-stone-500">AI Support Concierge</p>
          <p className="mt-1 text-base font-semibold text-[#141615]">24/7 Live Answers</p>
          <p className="mt-1 text-xs text-stone-600">
            Trained directly on StyleNest sizing, fabric care, and policies.
          </p>
        </div>
      </section>

      {/* Section 2: Featured Collection */}
      <section className="py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <p className="text-xs font-medium tracking-wider text-stone-500 uppercase">
              Curated Selection
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#141615]">
              Featured Wardrobe Essentials
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalogue')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#183D32] transition-colors hover:text-[#122E25] cursor-pointer whitespace-nowrap"
          >
            <span>View all 12 pieces</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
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
                <div className="p-4">
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <span>{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.color}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="mt-1.5 block text-left text-base font-semibold text-[#141615] transition-colors hover:text-[#183D32] cursor-pointer"
                  >
                    {product.name}
                  </button>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-600">
                    {product.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-stone-100 px-4 py-3">
                <span className="font-mono text-sm font-medium text-[#141615] tabular-nums">
                  ${product.price}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onQuickAsk(`Tell me about sizing and fabric for the ${product.name}.`, product)
                    }
                    className="text-xs font-medium text-stone-600 hover:text-[#183D32] cursor-pointer whitespace-nowrap"
                  >
                    Ask AI
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToBag(product, product.sizes[1] || product.sizes[0])}
                    className="rounded bg-stone-100 px-3 py-1.5 text-xs font-medium text-[#141615] transition-colors hover:bg-[#183D32] hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    Quick Add
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3: Client Service & Complaint Resolution */}
      <section className="mb-14 grid grid-cols-1 gap-6 rounded-lg border border-stone-200 bg-white p-6 sm:p-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="text-xs font-medium tracking-wider text-stone-500 uppercase">
            End-to-End Customer Operations
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[#141615] [text-wrap:balance]">
            Transparent support from fit check to post-delivery resolution.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600">
            Whether you need exact chest and waist measurements before ordering, courier tracking
            updates, or priority resolution on an existing parcel, our support assistant and
            dedicated complaint desk keep every request tracked in one place.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('complaints')}
              className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-[#141615] transition-colors hover:bg-stone-50 cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="h-4 w-4 text-[#183D32]" aria-hidden="true" />
              <span>Submit a Complaint</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-[#141615] transition-colors hover:bg-stone-50 cursor-pointer whitespace-nowrap"
            >
              <Truck className="h-4 w-4 text-[#183D32]" aria-hidden="true" />
              <span>View Admin Dashboard</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-center border-t border-stone-200 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <p className="text-xs font-semibold text-[#141615]">Sample Order Numbers for Testing</p>
          <p className="mt-1 text-xs text-stone-500">
            Use any reference below in Support Chat or Complaints:
          </p>
          <dl className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <dt className="font-mono font-medium text-[#141615]">SN-4092</dt>
              <dd className="text-stone-600">Merino Crewneck (M)</dd>
            </div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <dt className="font-mono font-medium text-[#141615]">SN-4118</dt>
              <dd className="text-stone-600">Gabardine Trench (S)</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="font-mono font-medium text-[#141615]">SN-4155</dt>
              <dd className="text-stone-600">Selvedge Denim (32)</dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
