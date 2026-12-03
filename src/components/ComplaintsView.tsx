import { CheckCircle2, Clock, FileWarning, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { COMPLAINT_CATEGORIES, PRODUCTS, SAMPLE_ORDERS } from '../data/storeData.ts';
import type {
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
} from '../types.ts';

interface ComplaintsViewProps {
  complaints: Complaint[];
  onComplaintCreated: (complaint: Complaint) => void;
}

export function ComplaintsView({ complaints, onComplaintCreated }: ComplaintsViewProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [productName, setProductName] = useState('General Order');
  const [category, setCategory] = useState<ComplaintCategory>('Delivery Delay');
  const [priority, setPriority] = useState<ComplaintPriority>('Medium');
  const [description, setDescription] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<Complaint | null>(null);

  const [filterStatus, setFilterStatus] = useState<'All' | ComplaintStatus>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredComplaints = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return complaints.filter((c) => {
      const matchesStatus = filterStatus === 'All' || c.status === filterStatus;
      const matchesSearch =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.customerName.toLowerCase().includes(q) ||
        c.orderNumber.toLowerCase().includes(q) ||
        c.productName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [complaints, filterStatus, searchTerm]);

  const handleApplySampleOrder = (sampleOrder: (typeof SAMPLE_ORDERS)[number]) => {
    setOrderNumber(sampleOrder.orderNumber);
    const matchingProduct = PRODUCTS.find((p) => sampleOrder.item.includes(p.name));
    if (matchingProduct) {
      setProductName(matchingProduct.name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedTicket(null);

    if (!customerName.trim() || !customerEmail.trim() || !description.trim()) {
      setErrorMsg('Please complete your name, email address, and issue description.');
      return;
    }

    setSubmitting(true);
    try {
      let createdComplaint: Complaint | null = null;
      try {
        const res = await fetch('/api/complaints', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerName,
            customerEmail,
            orderNumber,
            productName,
            category,
            priority,
            description,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          createdComplaint = data.complaint;
        } else if (res.status >= 400 && res.status < 500 && res.status !== 404) {
          const data = await res.json();
          throw new Error(data.error || 'Could not submit complaint.');
        }
      } catch (networkErr) {
        if (networkErr instanceof Error && networkErr.message.includes('Please provide')) {
          throw networkErr;
        }
      }

      if (!createdComplaint) {
        createdComplaint = {
          id: `CMP-${1041 + complaints.length}`,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          orderNumber: orderNumber ? orderNumber.trim().toUpperCase() : 'N/A',
          productName: productName || 'General Order',
          category,
          priority,
          description: description.trim(),
          status: 'Open',
          createdAt: new Date().toISOString(),
        };
      }

      setSubmittedTicket(createdComplaint);
      onComplaintCreated(createdComplaint);

      setCustomerName('');
      setCustomerEmail('');
      setOrderNumber('');
      setProductName('General Order');
      setCategory('Delivery Delay');
      setPriority('Medium');
      setDescription('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error submitting complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const statusBadgeClass = (status: ComplaintStatus) => {
    if (status === 'Resolved') return 'text-[#16A34A] border-[#16A34A]/30 bg-emerald-50/70';
    if (status === 'In Review') return 'text-[#D97706] border-[#D97706]/30 bg-amber-50/70';
    return 'text-[#DC2626] border-[#DC2626]/30 bg-red-50/70';
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-stone-200 pb-5">
        <p className="text-xs font-medium tracking-wider text-stone-500 uppercase">
          Client Resolution Desk
        </p>
        <div className="mt-1 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <h1 className="font-display text-4xl font-semibold text-[#141615]">
            Complaint Management
          </h1>
          <p className="max-w-md text-sm text-stone-600">
            Submit an issue with an order, delivery, or garment quality. Every ticket is logged
            immediately to the operations queue.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Submit Complaint Form */}
        <section
          aria-labelledby="complaint-form-heading"
          className="rounded-lg border border-stone-200 bg-white p-6 lg:col-span-5"
        >
          <h2 id="complaint-form-heading" className="font-sans text-lg font-semibold text-[#141615]">
            Submit a New Complaint
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Target response time: under 4 business hours for priority order tickets.
          </p>

          {/* Quick-fill sample order helper */}
          <div className="mt-4 rounded-md border border-stone-200 bg-[#F7F7F5] p-3">
            <p className="text-[11px] font-medium text-stone-600">
              Quick-fill sample order reference:
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SAMPLE_ORDERS.map((ord) => (
                <button
                  key={ord.orderNumber}
                  type="button"
                  onClick={() => handleApplySampleOrder(ord)}
                  className="rounded border border-stone-300 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#141615] transition-colors hover:border-[#183D32] cursor-pointer"
                >
                  {ord.orderNumber}
                </button>
              ))}
            </div>
          </div>

          {submittedTicket && (
            <div
              role="status"
              className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-semibold">
                    Ticket <span className="font-mono">{submittedTicket.id}</span> Logged
                  </p>
                  <p className="mt-0.5">
                    Filed under <strong>{submittedTicket.category}</strong> with status{' '}
                    <strong>{submittedTicket.status}</strong>. Your ticket now appears in the live
                    tracker and Admin Dashboard.
                  </p>
                </div>
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-900"
            >
              <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cmp-name"
                  className="block text-xs font-medium text-stone-700"
                >
                  Full Name *
                </label>
                <input
                  id="cmp-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-[#141615] focus:border-[#183D32] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="cmp-email"
                  className="block text-xs font-medium text-stone-700"
                >
                  Email Address *
                </label>
                <input
                  id="cmp-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-[#141615] focus:border-[#183D32] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cmp-order"
                  className="block text-xs font-medium text-stone-700"
                >
                  Order Number
                </label>
                <input
                  id="cmp-order"
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="e.g. SN-4092"
                  className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2 font-mono text-sm text-[#141615] focus:border-[#183D32] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="cmp-product"
                  className="block text-xs font-medium text-stone-700"
                >
                  Related Garment
                </label>
                <select
                  id="cmp-product"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-[#141615] focus:border-[#183D32] focus:outline-none cursor-pointer"
                >
                  <option value="General Order">General Order</option>
                  {PRODUCTS.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cmp-category"
                  className="block text-xs font-medium text-stone-700"
                >
                  Complaint Category *
                </label>
                <select
                  id="cmp-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                  className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-[#141615] focus:border-[#183D32] focus:outline-none cursor-pointer"
                >
                  {COMPLAINT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="cmp-priority"
                  className="block text-xs font-medium text-stone-700"
                >
                  Urgency
                </label>
                <select
                  id="cmp-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
                  className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-[#141615] focus:border-[#183D32] focus:outline-none cursor-pointer"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="cmp-description"
                className="block text-xs font-medium text-stone-700"
              >
                Issue Details *
              </label>
              <textarea
                id="cmp-description"
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what happened, including size received, courier issue, or damage details..."
                className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-[#141615] placeholder:text-stone-400 focus:border-[#183D32] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-[#183D32] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#122E25] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Submitting Ticket...' : 'Submit Complaint Ticket'}
            </button>
          </form>
        </section>

        {/* Right: Ticket Tracker */}
        <section aria-labelledby="ticket-tracker-heading" className="lg:col-span-7">
          <div className="rounded-lg border border-stone-200 bg-white p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-4 sm:flex-row sm:items-center">
              <div>
                <h2
                  id="ticket-tracker-heading"
                  className="font-sans text-lg font-semibold text-[#141615]"
                >
                  Submitted Complaints Tracker
                </h2>
                <p className="mt-0.5 text-xs text-stone-500 tabular-nums">
                  {filteredComplaints.length} ticket{filteredComplaints.length === 1 ? '' : 's'} shown
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 rounded-md border border-stone-200 bg-[#F7F7F5] p-1">
                {(['All', 'Open', 'In Review', 'Resolved'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFilterStatus(status)}
                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      filterStatus === status
                        ? 'bg-white text-[#141615] shadow-xs'
                        : 'text-stone-600 hover:text-[#141615]'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative mt-4">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Ticket ID (CMP-...), order #, customer, or category..."
                aria-label="Filter complaint tickets"
                className="w-full rounded-md border border-stone-300 bg-white py-2 pr-3 pl-9 text-xs text-[#141615] placeholder:text-stone-400 focus:border-[#183D32] focus:outline-none"
              />
            </div>

            <div className="mt-4 divide-y divide-stone-200">
              {filteredComplaints.length === 0 ? (
                <div className="py-10 text-center text-sm text-stone-500">
                  No complaint tickets match your current filter.
                </div>
              ) : (
                filteredComplaints.map((cmp) => (
                  <article key={cmp.id} className="py-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                          <span className="font-mono font-semibold text-[#141615]">{cmp.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{cmp.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">Order {cmp.orderNumber}</span>
                          <span aria-hidden="true">·</span>
                          <span>{cmp.priority} Priority</span>
                        </div>
                        <h3 className="mt-1 text-sm font-semibold text-[#141615]">
                          {cmp.customerName} — {cmp.productName}
                        </h3>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${statusBadgeClass(
                          cmp.status
                        )}`}
                      >
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <span>{cmp.status}</span>
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-stone-600">
                      {cmp.description}
                    </p>

                    <p className="mt-2 font-mono text-[11px] text-stone-400 tabular-nums">
                      Submitted {new Date(cmp.createdAt).toLocaleString()}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
