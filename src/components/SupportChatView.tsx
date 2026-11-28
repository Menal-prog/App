import { AlertCircle, ArrowUpRight, Send, Shirt, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PRODUCTS, SIZING_GUIDE, STORE_POLICIES } from '../data/storeData.ts';
import type { ChatMessage, Product, ViewId } from '../types.ts';

interface SupportChatViewProps {
  pendingPrompt: string | null;
  pendingProduct: Product | null;
  onConsumePendingPrompt: () => void;
  onClearProductContext: () => void;
  onQueryLogged: () => void;
  onNavigate: (view: ViewId) => void;
}

const SUGGESTED_QUESTIONS = [
  'What size fits a 40-inch chest and 33-inch waist?',
  'Tell me about the Kensington Gabardine Trench Coat and its care.',
  'What are your delivery timelines and free shipping threshold?',
  'How do 30-day returns and instant size exchanges work?',
  'Does the Florence Leather Tote fit a 15-inch laptop?',
];

function FormattedMessage({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        const isBullet = line.startsWith('- ') || line.startsWith('* ');
        const cleanLine = isBullet ? line.slice(2) : line;

        const parts = cleanLine.split(/(\*\*[^*]+\*\*)/g);
        const rendered = parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-semibold text-[#141615]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <span key={pIdx}>{part}</span>;
        });

        if (isBullet) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-stone-500" />
              <span>{rendered}</span>
            </div>
          );
        }

        return <p key={idx}>{rendered}</p>;
      })}
    </div>
  );
}

export function SupportChatView({
  pendingPrompt,
  pendingProduct,
  onConsumePendingPrompt,
  onClearProductContext,
  onQueryLogged,
  onNavigate,
}: SupportChatViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      content:
        'Welcome to StyleNest Client Care. I can help you with product details across our 12 wardrobe pieces, exact sizing measurements, standard and express delivery timelines, or 30-day returns and instant size exchanges. How may I assist you today?',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(pendingProduct);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const consumedRef = useRef<string | null>(null);

  useEffect(() => {
    setActiveProduct(pendingProduct);
  }, [pendingProduct]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async (textToSend: string, contextProduct?: Product | null) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const historySnapshot = messages
      .filter((m) => !m.isError)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historySnapshot,
          productContext: contextProduct ? `${contextProduct.name} (${contextProduct.sku})` : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to reach StyleNest support assistant.');
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toISOString(),
        topic: data.topic,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      onQueryLogged();
    } catch (err: unknown) {
      const errorText =
        err instanceof Error ? err.message : 'Unable to connect to support assistant.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: errorText,
          timestamp: new Date().toISOString(),
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && consumedRef.current !== pendingPrompt) {
      consumedRef.current = pendingPrompt;
      onConsumePendingPrompt();
      void sendMessage(pendingPrompt, pendingProduct);
    }
  }, [pendingPrompt, pendingProduct]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue, activeProduct);
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-stone-200 pb-5">
        <p className="text-xs font-medium tracking-wider text-stone-500 uppercase">
          Gemini Support Concierge
        </p>
        <div className="mt-1 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <h1 className="font-display text-4xl font-semibold text-[#141615]">
            Customer Support Assistant
          </h1>
          <button
            type="button"
            onClick={() => onNavigate('complaints')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#183D32] underline underline-offset-4 hover:text-[#122E25] cursor-pointer whitespace-nowrap"
          >
            <span>Need to report a damaged or delayed order? File a Complaint</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Reference Panel */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Suggested Questions */}
          <div className="rounded-lg border border-stone-200 bg-white p-5">
            <h2 className="font-sans text-sm font-semibold text-[#141615]">
              Common Support Questions
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Select a prompt to ask the StyleNest assistant immediately.
            </p>
            <div className="mt-3.5 flex flex-col gap-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void sendMessage(q, activeProduct)}
                  className="rounded-md border border-stone-200 bg-[#F7F7F5] px-3 py-2 text-left text-xs text-stone-700 transition-colors hover:border-[#183D32] hover:bg-white hover:text-[#141615] disabled:opacity-50 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Policy & Sizing Quick Summary */}
          <div className="rounded-lg border border-stone-200 bg-white p-5">
            <h2 className="font-sans text-sm font-semibold text-[#141615]">
              Store Policy Reference
            </h2>
            <dl className="mt-3 space-y-3 text-xs">
              <div className="border-b border-stone-100 pb-2.5">
                <dt className="font-semibold text-[#141615]">Delivery Timelines</dt>
                <dd className="mt-1 text-stone-600">{STORE_POLICIES.delivery.standard}</dd>
                <dd className="mt-0.5 text-stone-600">{STORE_POLICIES.delivery.express}</dd>
              </div>
              <div className="border-b border-stone-100 pb-2.5">
                <dt className="font-semibold text-[#141615]">Returns &amp; Instant Exchanges</dt>
                <dd className="mt-1 text-stone-600">{STORE_POLICIES.returns.window}</dd>
                <dd className="mt-0.5 text-stone-600">{STORE_POLICIES.exchanges.instant}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#141615]">Quick Size Chart (Chest)</dt>
                <dd className="mt-1.5 grid grid-cols-3 gap-1.5 font-mono text-[11px] text-stone-700 tabular-nums">
                  {SIZING_GUIDE.slice(0, 6).map((row) => (
                    <div key={row.size} className="rounded bg-[#F7F7F5] px-2 py-1">
                      <span className="font-semibold text-[#141615]">{row.size}:</span>{' '}
                      {row.chest.split(' ')[0]}&Prime;
                    </div>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </aside>

        {/* Right Live Chat Workspace */}
        <section
          aria-label="Live Support Conversation"
          className="flex h-[640px] flex-col rounded-lg border border-stone-200 bg-white lg:col-span-8"
        >
          {/* Chat Header + Optional Product Context Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-5 py-3.5">
            <div>
              <p className="text-sm font-semibold text-[#141615]">StyleNest Concierge</p>
              <p className="text-xs text-stone-500">
                Products · Sizing · Delivery · Returns &amp; Exchanges
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="chat-product-context" className="sr-only">
                Focus on a product
              </label>
              <select
                id="chat-product-context"
                value={activeProduct?.id ?? ''}
                onChange={(e) => {
                  const found = PRODUCTS.find((p) => p.id === e.target.value) ?? null;
                  setActiveProduct(found);
                  if (!found) onClearProductContext();
                }}
                className="max-w-[230px] rounded-md border border-stone-300 bg-[#F7F7F5] px-2.5 py-1.5 text-xs text-[#141615] focus:border-[#183D32] focus:outline-none cursor-pointer"
              >
                <option value="">All Products (General)</option>
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (${p.price})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Product Banner */}
          {activeProduct && (
            <div className="flex items-center justify-between border-b border-stone-200 bg-[#F7F7F5] px-5 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-stone-700">
                <Shirt className="h-3.5 w-3.5 text-[#183D32]" aria-hidden="true" />
                <span>
                  Focused on <strong className="text-[#141615]">{activeProduct.name}</strong> ·{' '}
                  <span className="font-mono">${activeProduct.price}</span> · Sizes{' '}
                  {activeProduct.sizes.join(', ')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveProduct(null);
                  onClearProductContext();
                }}
                aria-label="Clear product context"
                className="text-stone-400 hover:text-[#141615] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Messages Scroll Area */}
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div className="mb-1 flex items-center gap-2 text-[11px] text-stone-400">
                    <span>{isUser ? 'You' : 'StyleNest Assistant'}</span>
                    {msg.topic && !isUser && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-stone-500">{msg.topic}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{formatTime(msg.timestamp)}</span>
                  </div>

                  <div
                    className={`max-w-[85%] rounded-lg px-4 py-3 ${
                      msg.isError
                        ? 'border border-red-200 bg-red-50 text-red-900'
                        : isUser
                        ? 'bg-[#183D32] text-white'
                        : 'border border-stone-200 bg-[#F7F7F5] text-[#141615]'
                    }`}
                  >
                    {msg.isError ? (
                      <div className="flex items-start gap-2 text-xs">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                        <span>{msg.content}</span>
                      </div>
                    ) : isUser ? (
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    ) : (
                      <FormattedMessage text={msg.content} />
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex flex-col items-start">
                <div className="mb-1 text-[11px] text-stone-400">StyleNest Assistant · Thinking</div>
                <div className="rounded-lg border border-stone-200 bg-[#F7F7F5] px-4 py-3 text-xs text-stone-600">
                  Reviewing catalogue and store policies...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Bar */}
          <form onSubmit={handleSubmit} className="border-t border-stone-200 p-4">
            <div className="flex gap-2.5">
              <label htmlFor="support-chat-input" className="sr-only">
                Ask a customer support question
              </label>
              <input
                id="support-chat-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                placeholder="Ask about sizes, garment care, shipping fees, or returns..."
                className="flex-1 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#141615] placeholder:text-stone-400 focus:border-[#183D32] focus:outline-none disabled:bg-stone-50"
              />
              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                className="inline-flex items-center gap-2 rounded-md bg-[#183D32] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#122E25] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Send</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
