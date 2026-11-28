import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { BagItem } from '../types.ts';
import { ProductImage } from './ProductImage.tsx';

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onClearBag: () => void;
}

const FREE_SHIPPING_THRESHOLD = 150;

export function BagDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 8.95;
  const total = subtotal + shippingFee;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleCheckout = () => {
    const orderNum = `SN-${Math.floor(4200 + Math.random() * 700)}`;
    setConfirmedOrderId(orderNum);
    onClearBag();
  };

  const handleClose = () => {
    setConfirmedOrderId(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={handleClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-stone-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#183D32]" aria-hidden="true" />
            <h2 className="font-sans text-base font-semibold text-[#141615]">Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="flex h-8 w-8 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 hover:text-[#141615] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmedOrderId ? (
            <div className="rounded-lg border border-stone-200 bg-[#F7F7F5] p-6 text-center">
              <CheckCircle2
                className="mx-auto h-10 w-10 text-[#183D32]"
                aria-hidden="true"
              />
              <h3 className="mt-3 font-display text-2xl font-semibold text-[#141615]">
                Order #{confirmedOrderId} Confirmed
              </h3>
              <p className="mt-2 text-sm text-stone-600">
                Preparing shipment. You can reference order{' '}
                <span className="font-mono font-medium text-[#141615]">{confirmedOrderId}</span> in
                Support Chat or Complaints.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 w-full rounded-md bg-[#183D32] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#122E25] cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-10 w-10 stroke-[1.25] text-stone-300" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-[#141615]">Your shopping bag is empty</p>
              <p className="mt-1 max-w-xs text-xs text-stone-500">
                Explore the StyleNest catalogue to add tailored outerwear, knitwear, and everyday
                essentials.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Free shipping meter */}
              <div className="rounded-md border border-stone-200 bg-[#F7F7F5] px-4 py-3 text-xs text-stone-700">
                {remainingForFreeShipping === 0 ? (
                  <p className="font-medium text-[#183D32]">
                    Complimentary Standard Shipping unlocked ($150+ threshold met).
                  </p>
                ) : (
                  <p>
                    Add{' '}
                    <span className="font-mono font-semibold text-[#141615] tabular-nums">
                      ${remainingForFreeShipping.toFixed(2)}
                    </span>{' '}
                    more for complimentary Standard Shipping.
                  </p>
                )}
              </div>

              <ul className="divide-y divide-stone-200">
                {items.map((item) => (
                  <li key={`${item.product.id}-${item.size}`} className="flex gap-4 py-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md border border-stone-200 bg-stone-100">
                      <ProductImage
                        src={item.product.image}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-medium text-[#141615]">
                            {item.product.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-stone-500">
                            Size {item.size} · {item.product.color}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id, item.size)}
                          aria-label={`Remove ${item.product.name}`}
                          className="text-stone-400 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded border border-stone-300">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, item.size, -1)}
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center text-stone-600 hover:bg-stone-100 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 font-mono text-xs font-medium text-[#141615] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, item.size, 1)}
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center text-stone-600 hover:bg-stone-100 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-medium text-[#141615] tabular-nums">
                          ${(item.product.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {items.length > 0 && !confirmedOrderId && (
          <div className="border-t border-stone-200 bg-[#F7F7F5] px-6 py-5">
            <dl className="space-y-2 text-xs text-stone-600">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="font-mono font-medium text-[#141615] tabular-nums">
                  ${subtotal.toFixed(2)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Standard Shipping</dt>
                <dd className="font-mono font-medium text-[#141615] tabular-nums">
                  {shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}
                </dd>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2 text-sm font-semibold text-[#141615]">
                <dt>Estimated Total</dt>
                <dd className="font-mono tabular-nums">${total.toFixed(2)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleCheckout}
              className="mt-4 w-full rounded-md bg-[#183D32] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#122E25] cursor-pointer"
            >
              Place Sample Order
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
