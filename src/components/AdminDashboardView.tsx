import { RefreshCw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { COMPLAINT_CATEGORIES } from '../data/storeData.ts';
import type { ComplaintCategory, ComplaintStatus, DashboardPayload } from '../types.ts';

interface AdminDashboardViewProps {
  dashboard: DashboardPayload | null;
  loading: boolean;
  onRefresh: () => void;
  onUpdateComplaintStatus: (id: string, status: ComplaintStatus) => Promise<void>;
}

export function AdminDashboardView({
  dashboard,
  loading,
  onRefresh,
  onUpdateComplaintStatus,
}: AdminDashboardViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ComplaintCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredComplaints = useMemo(() => {
    if (!dashboard) return [];
    const q = searchQuery.trim().toLowerCase();
    return dashboard.complaints.filter((c) => {
      const matchStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchCat = categoryFilter === 'All' || c.category === categoryFilter;
      const matchSearch =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.customerName.toLowerCase().includes(q) ||
        c.orderNumber.toLowerCase().includes(q) ||
        c.productName.toLowerCase().includes(q);
      return matchStatus && matchCat && matchSearch;
    });
  }, [dashboard, statusFilter, categoryFilter, searchQuery]);

  const handleStatusChange = async (id: string, nextStatus: ComplaintStatus) => {
    setUpdatingId(id);
    try {
      await onUpdateComplaintStatus(id, nextStatus);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading && !dashboard) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <div className="h-10 w-64 animate-pulse rounded bg-stone-200" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-lg border border-stone-200 bg-white" />
            ))}
          </div>
          <div className="h-80 animate-pulse rounded-lg border border-stone-200 bg-white" />
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 py-12 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-stone-600">Unable to load operations dashboard data.</p>
        <button
          type="button"
          onClick={onRefresh}
          className="mt-4 rounded-md bg-[#183D32] px-4 py-2 text-xs font-medium text-white cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const { summary, categoryBreakdown, queryTopicBreakdown, recentQueries } = dashboard;
  const maxCategoryCount = Math.max(1, ...categoryBreakdown.map((c) => c.count));
  const maxTopicCount = Math.max(1, ...queryTopicBreakdown.map((t) => t.count));

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wider text-stone-500 uppercase">
            Operations &amp; Support Analytics
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#141615]">
            Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-[#141615] transition-colors hover:bg-stone-50 cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* 4-Metric KPI Strip */}
      <section
        aria-label="Key Support Metrics"
        className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium text-stone-500">Total Support Queries</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#141615] tabular-nums">
            {summary.totalQueries}
          </p>
          <p className="mt-1.5 text-xs text-stone-600">
            Answered by Gemini Assistant
          </p>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium text-stone-500">Total Complaints</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#141615] tabular-nums">
            {summary.totalComplaints}
          </p>
          <p className="mt-1.5 text-xs text-stone-600">
            Across {COMPLAINT_CATEGORIES.length} tracked categories
          </p>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium text-stone-500">Active Queue</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#D97706] tabular-nums">
            {summary.openComplaints + summary.inReviewComplaints}
          </p>
          <p className="mt-1.5 text-xs text-stone-600 tabular-nums">
            {summary.openComplaints} Open · {summary.inReviewComplaints} In Review
          </p>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium text-stone-500">Resolution Rate</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#183D32] tabular-nums">
            {summary.resolutionRate}%
          </p>
          <p className="mt-1.5 text-xs text-stone-600 tabular-nums">
            {summary.resolvedComplaints} of {summary.totalComplaints} tickets resolved
          </p>
        </div>
      </section>

      {/* Analytics Row: Complaint Categories + Query Breakdown */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Complaint Categories Chart */}
        <section className="rounded-lg border border-stone-200 bg-white p-6 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h2 className="font-sans text-base font-semibold text-[#141615]">
                Complaint Categories
              </h2>
              <p className="text-xs text-stone-500">Distribution across submitted tickets</p>
            </div>
            <span className="font-mono text-xs text-stone-500 tabular-nums">
              {summary.totalComplaints} total
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {categoryBreakdown.map((item) => {
              const barWidth = Math.round((item.count / maxCategoryCount) * 100);
              return (
                <div key={item.category}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#141615]">{item.category}</span>
                    <span className="font-mono text-stone-600 tabular-nums">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-sm bg-stone-100">
                    <div
                      className="h-full rounded-sm bg-[#183D32] transition-all duration-300"
                      style={{ width: `${item.count === 0 ? 0 : Math.max(barWidth, 6)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Query Topics & Recent Live Queries */}
        <section className="rounded-lg border border-stone-200 bg-white p-6 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h2 className="font-sans text-base font-semibold text-[#141615]">
                Customer Query Topics
              </h2>
              <p className="text-xs text-stone-500">Live breakdown from Support Chat</p>
            </div>
            <span className="font-mono text-xs text-stone-500 tabular-nums">
              {summary.totalQueries} queries
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {queryTopicBreakdown.map((item) => {
              const ratio = Math.round((item.count / maxTopicCount) * 100);
              return (
                <div
                  key={item.topic}
                  className="rounded-md border border-stone-200 bg-[#F7F7F5] p-3"
                >
                  <p className="truncate text-[11px] font-medium text-stone-600">{item.topic}</p>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-mono text-lg font-semibold text-[#141615] tabular-nums">
                      {item.count}
                    </span>
                    <span className="font-mono text-[11px] text-stone-500 tabular-nums">
                      {item.percentage}%
                    </span>
                  </div>
                  <div className="mt-2 h-1 w-full bg-stone-200">
                    <div
                      className="h-full bg-[#141615]"
                      style={{ width: `${item.count === 0 ? 0 : Math.max(ratio, 8)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 border-t border-stone-100 pt-4">
            <h3 className="text-xs font-semibold text-[#141615]">Recent Customer Queries</h3>
            <ul className="mt-2.5 max-h-44 space-y-2 overflow-y-auto pr-1">
              {recentQueries.slice(0, 6).map((q) => (
                <li
                  key={q.id}
                  className="flex items-start justify-between gap-3 border-b border-stone-100 pb-2 text-xs last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#141615]">{q.question}</p>
                    <p className="mt-0.5 text-[11px] text-stone-500">
                      <span className="font-mono">{q.id}</span> · {q.topic}
                      {q.productContext ? ` · ${q.productContext}` : ''}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-stone-400 whitespace-nowrap shrink-0 tabular-nums">
                    {new Date(q.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Bottom Interactive Complaint Management Table */}
      <section className="mt-6 rounded-lg border border-stone-200 bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-sans text-base font-semibold text-[#141615]">
              Complaint Resolution Ledger
            </h2>
            <p className="text-xs text-stone-500">
              Update ticket statuses directly to resolve customer complaints.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[210px]">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-stone-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ticket, customer, order..."
                aria-label="Search complaint ledger"
                className="w-full rounded-md border border-stone-300 bg-white py-1.5 pr-3 pl-8 text-xs text-[#141615] focus:border-[#183D32] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | ComplaintCategory)}
              className="rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-[#141615] focus:border-[#183D32] focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {COMPLAINT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | ComplaintStatus)}
              className="rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-[#141615] focus:border-[#183D32] focus:outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Review">In Review</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-[#F7F7F5] text-stone-600">
                <th className="px-4 py-3 font-semibold">Ticket ID</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Order</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Priority</th>
                <th className="px-4 py-3 font-semibold">Created</th>
                <th className="px-4 py-3 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-stone-500">
                    No complaints match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((cmp) => (
                  <tr key={cmp.id} className="transition-colors hover:bg-stone-50/80">
                    <td className="px-4 py-3 font-mono font-medium text-[#141615] whitespace-nowrap">
                      {cmp.id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#141615]">{cmp.customerName}</div>
                      <div className="text-[11px] text-stone-500">{cmp.customerEmail}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-stone-700 whitespace-nowrap">
                      {cmp.orderNumber}
                    </td>
                    <td className="px-4 py-3 text-stone-700 whitespace-nowrap">{cmp.category}</td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-stone-600">
                      {cmp.productName}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`font-medium ${
                          cmp.priority === 'High'
                            ? 'text-[#DC2626]'
                            : cmp.priority === 'Medium'
                            ? 'text-[#D97706]'
                            : 'text-stone-600'
                        }`}
                      >
                        {cmp.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-stone-500 whitespace-nowrap tabular-nums">
                      {new Date(cmp.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <select
                        aria-label={`Update status for ${cmp.id}`}
                        value={cmp.status}
                        disabled={updatingId === cmp.id}
                        onChange={(e) =>
                          void handleStatusChange(cmp.id, e.target.value as ComplaintStatus)
                        }
                        className={`rounded border px-2 py-1 text-xs font-medium cursor-pointer focus:outline-none ${
                          cmp.status === 'Resolved'
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : cmp.status === 'In Review'
                            ? 'border-amber-300 bg-amber-50 text-amber-800'
                            : 'border-red-300 bg-red-50 text-red-800'
                        }`}
                      >
                        <option value="Open">Open</option>
                        <option value="In Review">In Review</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
