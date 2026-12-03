import { useCallback, useEffect, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView.tsx';
import { BagDrawer } from './components/BagDrawer.tsx';
import { CatalogueView } from './components/CatalogueView.tsx';
import { ComplaintsView } from './components/ComplaintsView.tsx';
import { LandingView } from './components/LandingView.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { SupportChatView } from './components/SupportChatView.tsx';
import {
  COMPLAINT_CATEGORIES,
  INITIAL_COMPLAINTS,
  INITIAL_QUERIES,
  QUERY_TOPICS,
} from './data/storeData.ts';
import type {
  BagItem,
  Complaint,
  ComplaintStatus,
  DashboardPayload,
  Product,
  ViewId,
} from './types.ts';

function buildClientFallbackDashboard(complaints: Complaint[]): DashboardPayload {
  const totalComplaints = complaints.length;
  const openComplaints = complaints.filter((c) => c.status === 'Open').length;
  const inReviewComplaints = complaints.filter((c) => c.status === 'In Review').length;
  const resolvedComplaints = complaints.filter((c) => c.status === 'Resolved').length;
  const resolutionRate =
    totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0;

  return {
    summary: {
      totalQueries: INITIAL_QUERIES.length,
      totalComplaints,
      openComplaints,
      inReviewComplaints,
      resolvedComplaints,
      resolutionRate,
    },
    categoryBreakdown: COMPLAINT_CATEGORIES.map((category) => {
      const count = complaints.filter((c) => c.category === category).length;
      return {
        category,
        count,
        percentage: totalComplaints > 0 ? Math.round((count / totalComplaints) * 100) : 0,
      };
    }),
    queryTopicBreakdown: QUERY_TOPICS.map((topic) => {
      const count = INITIAL_QUERIES.filter((q) => q.topic === topic).length;
      return {
        topic,
        count,
        percentage:
          INITIAL_QUERIES.length > 0 ? Math.round((count / INITIAL_QUERIES.length) * 100) : 0,
      };
    }),
    complaints,
    recentQueries: INITIAL_QUERIES,
  };
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>('home');
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [pendingChatPrompt, setPendingChatPrompt] = useState<string | null>(null);
  const [pendingChatProduct, setPendingChatProduct] = useState<Product | null>(null);

  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    setDashboardLoading(true);
    try {
      const res = await fetch('/api/dashboard');
      if (res.ok) {
        const data: DashboardPayload = await res.json();
        setDashboard(data);
      } else {
        setDashboard((prev) => prev ?? buildClientFallbackDashboard(INITIAL_COMPLAINTS));
      }
    } catch {
      setDashboard((prev) => prev ?? buildClientFallbackDashboard(INITIAL_COMPLAINTS));
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const handleNavigate = (view: ViewId) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToBag = (product: Product, size: string) => {
    setBagItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id && item.size === size);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, size, quantity: 1 }];
    });
  };

  const handleUpdateQty = (productId: string, size: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveBagItem = (productId: string, size: string) => {
    setBagItems((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.size === size))
    );
  };

  const handleQuickAsk = (question: string, product?: Product) => {
    setPendingChatProduct(product ?? null);
    setPendingChatPrompt(question);
    setActiveView('support');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskAboutProduct = (product: Product) => {
    setPendingChatProduct(product);
    setPendingChatPrompt(
      `Can you tell me about the ${product.name}, its sizing, material, and return eligibility?`
    );
    setActiveView('support');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleComplaintCreated = (complaint: Complaint) => {
    setDashboard((prev) => {
      if (!prev) return buildClientFallbackDashboard([complaint, ...INITIAL_COMPLAINTS]);
      const exists = prev.complaints.some((c) => c.id === complaint.id);
      if (exists) return prev;
      return buildClientFallbackDashboard([complaint, ...prev.complaints]);
    });
    void fetchDashboard();
  };

  const handleUpdateComplaintStatus = async (id: string, status: ComplaintStatus) => {
    try {
      const res = await fetch(`/api/complaints/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await fetchDashboard();
        return;
      }
    } catch {
      // Static fallback below if server API is absent
    }
    setDashboard((prev) => {
      if (!prev) return prev;
      const updated = prev.complaints.map((c) => (c.id === id ? { ...c, status } : c));
      return buildClientFallbackDashboard(updated);
    });
  };

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F7F5] text-[#141615]">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        bagCount={totalBagCount}
        onOpenBag={() => setBagOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <LandingView
            onNavigate={handleNavigate}
            onQuickAsk={handleQuickAsk}
            onSelectProduct={setSelectedProduct}
            onAddToBag={handleAddToBag}
          />
        )}

        {activeView === 'catalogue' && (
          <CatalogueView
            onSelectProduct={setSelectedProduct}
            onAddToBag={handleAddToBag}
            onAskAboutProduct={handleAskAboutProduct}
          />
        )}

        {activeView === 'support' && (
          <SupportChatView
            pendingPrompt={pendingChatPrompt}
            pendingProduct={pendingChatProduct}
            onConsumePendingPrompt={() => setPendingChatPrompt(null)}
            onClearProductContext={() => setPendingChatProduct(null)}
            onQueryLogged={() => void fetchDashboard()}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'complaints' && (
          <ComplaintsView
            complaints={dashboard?.complaints ?? []}
            onComplaintCreated={handleComplaintCreated}
          />
        )}

        {activeView === 'admin' && (
          <AdminDashboardView
            dashboard={dashboard}
            loading={dashboardLoading}
            onRefresh={() => void fetchDashboard()}
            onUpdateComplaintStatus={handleUpdateComplaintStatus}
          />
        )}
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-stone-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-display text-base font-semibold text-[#141615]">StyleNest</span>
            <span aria-hidden="true">·</span>
            <span>Contemporary Apparel &amp; Client Support</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('catalogue')}
              className="hover:text-[#141615] cursor-pointer"
            >
              Catalogue
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('support')}
              className="hover:text-[#141615] cursor-pointer"
            >
              Support Assistant
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('complaints')}
              className="hover:text-[#141615] cursor-pointer"
            >
              Complaint Desk
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              className="hover:text-[#141615] cursor-pointer"
            >
              Admin Dashboard
            </button>
            <a
              href="/api/download-zip"
              download="stylenest-website.zip"
              className="font-medium text-[#183D32] underline underline-offset-4 hover:text-[#122E25]"
            >
              Download Site (.zip)
            </a>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
        onAskAboutProduct={handleAskAboutProduct}
      />

      <BagDrawer
        open={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveBagItem}
        onClearBag={() => setBagItems([])}
      />
    </div>
  );
}
