import React, { useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Lock,
  Mail,
  MessageCircle,
  PhoneCall,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { Enquiry, EnquiryStatus } from "../types";
import { formatINR } from "../lib/pricing";
import { StatusBadge } from "../components/StatusBadge";
import { buildMailtoUrl, buildWhatsAppUrl } from "../lib/urls";
import { isSupabaseConfigured } from "../lib/supabase";
import { AdminCatalogManagers } from "../components/AdminCatalogManagers";

const ALL_STATUSES: EnquiryStatus[] = [
  "new",
  "contacted",
  "pending",
  "confirmed",
  "cancelled",
];

export const AdminDashboardPage: React.FC = () => {
  const {
    enquiries,
    destinations,
    updateEnquiryStatus,
    addEnquiryNote,
    deleteEnquiry,
  } = useData();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<"enquiries" | "destinations" | "hotels" | "packages">("enquiries");
  const [search, setSearch] = useState("");
  const [destFilter, setDestFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [noteVisible, setNoteVisible] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Enquiry | null>(null);
  const detailRef = useRef<HTMLElement>(null);

  const selectRow = (id: string) => {
    setSelectedId(id);
    if (window.innerWidth < 1024) {
      setTimeout(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }
  };

  const selected = useMemo(
    () => enquiries.find((e) => e.id === selectedId) || null,
    [enquiries, selectedId]
  );

  const stats = useMemo(
    () => ({
      total: enquiries.length,
      newCount: enquiries.filter((e) => e.status === "new").length,
      contacted: enquiries.filter((e) => e.status === "contacted").length,
      pending: enquiries.filter((e) => e.status === "pending").length,
      confirmed: enquiries.filter((e) => e.status === "confirmed").length,
      cancelled: enquiries.filter((e) => e.status === "cancelled").length,
    }),
    [enquiries]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      const okDest =
        destFilter === "all" || e.destinationName === destFilter;
      const okStatus = statusFilter === "all" || e.status === statusFilter;
      const okQ =
        !q ||
        e.fullName.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.enquiryCode.toLowerCase().includes(q) ||
        e.phone.toLowerCase().includes(q);
      return okDest && okStatus && okQ;
    });
  }, [enquiries, search, destFilter, statusFilter]);

  const handleStatusChange = async (id: string, status: EnquiryStatus) => {
    const res = await updateEnquiryStatus(id, status);
    if (res.error) showToast(res.error, "error");
    else showToast(`Status updated to ${status.toUpperCase()}.`, "success");
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !noteText.trim()) return;
    const res = await addEnquiryNote(selected.id, noteText.trim(), noteVisible);
    if (res.error) {
      showToast(res.error, "error");
      return;
    }
    setNoteText("");
    showToast(
      noteVisible
        ? "Consultant response published to customer!"
        : "Internal note saved.",
      "success"
    );
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    const res = await deleteEnquiry(confirmDelete.id);
    if (res.error) showToast(res.error, "error");
    else {
      showToast(`Deleted enquiry ${confirmDelete.enquiryCode}.`, "info");
      if (selectedId === confirmDelete.id) setSelectedId(null);
    }
    setConfirmDelete(null);
  };

  return (
    <div className="bg-brand-cream min-h-screen py-10">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Administrator Command Center
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-brand-ink mt-1">
              Enquiry Management Dashboard
            </h1>
          </div>
          <span
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border w-fit ${
              isSupabaseConfigured
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-amber-50 border-amber-200 text-amber-800"
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            {isSupabaseConfigured
              ? "Supabase RLS Enforced Server-Side"
              : "Preview Mode (Connect Supabase for Server RLS)"}
          </span>
        </div>

        {/* Management Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "enquiries", label: `Enquiries (${enquiries.length})` },
              { key: "destinations", label: `Destinations (${destinations.length})` },
              { key: "hotels", label: "Hotels" },
              { key: "packages", label: "Tour Packages" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold transition ${
                activeTab === t.key
                  ? "bg-brand-teal text-white shadow-sm"
                  : "bg-white border border-slate-200 text-brand-ink hover:border-brand-teal"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab !== "enquiries" ? (
          <AdminCatalogManagers tab={activeTab} />
        ) : (
          <>
        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "Total Enquiries", val: stats.total, icon: ClipboardList, color: "text-brand-teal-dark bg-brand-teal-soft" },
            { label: "New Enquiries", val: stats.newCount, icon: Clock, color: "text-sky-700 bg-sky-50" },
            { label: "Contacted", val: stats.contacted, icon: PhoneCall, color: "text-indigo-700 bg-indigo-50" },
            { label: "Pending", val: stats.pending, icon: Clock, color: "text-amber-700 bg-amber-50" },
            { label: "Confirmed Tours", val: stats.confirmed, icon: CheckCircle2, color: "text-emerald-700 bg-emerald-50" },
            { label: "Cancelled", val: stats.cancelled, icon: XCircle, color: "text-rose-700 bg-rose-50" },
          ].map((k) => (
            <div
              key={k.label}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm"
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${k.color}`}
              >
                <k.icon className="w-4 h-4" />
              </div>
              <p className="text-2xl font-extrabold text-brand-ink">{k.val}</p>
              <p className="text-[11px] font-semibold text-brand-muted mt-0.5">
                {k.label}
              </p>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm grid sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, email, phone, or ID..."
              className="w-full rounded-xl border border-slate-200 pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
            />
          </div>
          <select
            value={destFilter}
            onChange={(e) => setDestFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white"
          >
            <option value="all">All Destinations</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | EnquiryStatus)
            }
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white"
          >
            <option value="all">All Statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Main Split View: Table + Details Panel */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div
            className={`${
              selected ? "lg:col-span-7" : "lg:col-span-12"
            } bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden`}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-brand-teal-dark text-white text-[11px] uppercase tracking-wider">
                    <th className="py-3.5 px-4 font-bold">Ref ID</th>
                    <th className="py-3.5 px-4 font-bold">Customer</th>
                    <th className="py-3.5 px-4 font-bold">Destination</th>
                    <th className="py-3.5 px-4 font-bold">Est. Budget</th>
                    <th className="py-3.5 px-4 font-bold">Status</th>
                    <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {filtered.map((e) => (
                    <tr
                      key={e.id}
                      onClick={() => selectRow(e.id)}
                      className={`cursor-pointer transition ${
                        selectedId === e.id
                          ? "bg-brand-teal-soft/70"
                          : "hover:bg-brand-cream/60"
                      }`}
                    >
                      <td className="py-3.5 px-4 font-extrabold text-brand-teal whitespace-nowrap">
                        {e.enquiryCode}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-brand-ink">{e.fullName}</p>
                        <p className="text-[11px] text-brand-muted">{e.email}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-brand-ink">
                          {e.destinationName}
                        </p>
                        <p className="text-[11px] text-brand-muted truncate max-w-[160px]">
                          {e.selectedPackageTitle || "Custom"}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-brand-teal-dark whitespace-nowrap">
                        {formatINR(e.estimatedCostInr)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={e.status} />
                      </td>
                      <td
                        className="py-3.5 px-4 text-right whitespace-nowrap"
                        onClick={(ev) => ev.stopPropagation()}
                      >
                        <button
                          onClick={() => setConfirmDelete(e)}
                          aria-label={`Delete ${e.enquiryCode}`}
                          className="p-2 rounded-full text-rose-500 hover:bg-rose-50 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-10 text-center text-sm text-brand-muted"
                      >
                        No enquiries match your search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detail Inspector Drawer */}
          {selected && (
            <aside ref={detailRef} className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 shadow-card p-6 space-y-5 sticky top-24">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs font-extrabold text-brand-teal tracking-wide">
                    {selected.enquiryCode}
                  </p>
                  <h2 className="font-serif text-2xl font-bold text-brand-ink">
                    {selected.fullName}
                  </h2>
                  <p className="text-xs text-brand-muted">{selected.email} · {selected.phone}</p>
                </div>
                <button
                  onClick={() => setSelectedId(null)}
                  className="p-1.5 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Contact Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={buildMailtoUrl(
                    selected.email,
                    `Your Spherelust Proposal — ${selected.enquiryCode}`,
                    `Hi ${selected.fullName},\n\nThank you for your enquiry regarding ${selected.destinationName} (${selected.enquiryCode}).\n\nWarm regards,\nSpherelust Concierge`
                  )}
                  className="inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-brand-teal text-white text-xs font-bold hover:bg-brand-teal-light transition"
                >
                  <Mail className="w-3.5 h-3.5" /> Email Customer
                </a>
                <a
                  href={buildWhatsAppUrl(
                    selected.phone,
                    `Hello ${selected.fullName}! This is Spherelust regarding your ${selected.destinationName} enquiry (${selected.enquiryCode}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
              </div>

              {/* Status Control */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-brand-muted mb-1.5">
                  Update Enquiry Status
                </label>
                <select
                  value={selected.status}
                  onChange={(e) =>
                    handleStatusChange(
                      selected.id,
                      e.target.value as EnquiryStatus
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold bg-white focus:outline-none focus:border-brand-teal"
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              {/* Preferences Summary */}
              <div className="p-4 rounded-2xl bg-brand-cream border border-slate-200/70 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-brand-muted">Destination</span>
                  <span className="font-bold text-brand-ink">{selected.destinationName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-brand-muted">Package</span>
                  <span className="font-semibold text-brand-ink text-right">{selected.selectedPackageTitle || "Custom"}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-brand-muted">Travelers</span>
                  <span className="font-semibold text-brand-ink">{selected.adults} Adult(s), {selected.children} Child(ren)</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-brand-muted">Dates</span>
                  <span className="font-semibold text-brand-ink">{selected.departureDate || "TBD"} → {selected.returnDate || "TBD"}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-brand-muted">Hotel Pref.</span>
                  <span className="font-semibold text-brand-ink text-right">{selected.hotelPreference || "Flexible"}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-brand-muted">Flight Pref.</span>
                  <span className="font-semibold text-brand-ink text-right">{selected.flightPreference || "Flexible"}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-brand-muted">Budget</span>
                  <span className="font-semibold text-brand-ink">{selected.travelBudget || "—"}</span>
                </div>
                <div className="flex justify-between gap-2 pt-2 border-t border-slate-200">
                  <span className="font-bold text-brand-teal">Estimated Total</span>
                  <span className="font-extrabold text-brand-teal-dark">{formatINR(selected.estimatedCostInr)}</span>
                </div>
              </div>

              {(selected.specialRequests || selected.dietaryPreferences) && (
                <div className="text-xs space-y-1">
                  <p className="font-bold uppercase tracking-wider text-brand-muted">
                    Special Requests & Dietary
                  </p>
                  <p className="text-brand-ink/85">{selected.specialRequests || "None"}</p>
                  <p className="text-brand-muted">
                    Dietary: <span className="font-semibold text-brand-ink">{selected.dietaryPreferences || "No preference"}</span>
                  </p>
                </div>
              )}

              {/* Add Note Form */}
              <form onSubmit={handleAddNote} className="space-y-2.5 pt-2 border-t border-slate-200">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  Add Consultant Note
                </label>
                <textarea
                  rows={2}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Write an internal note or customer-visible response..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:border-brand-teal"
                />
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-brand-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={noteVisible}
                      onChange={(e) => setNoteVisible(e.target.checked)}
                      className="rounded border-slate-300 text-brand-teal"
                    />
                    Visible to customer
                  </label>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-brand-gold text-brand-teal-dark text-xs font-bold hover:bg-brand-gold-light transition"
                  >
                    <Send className="w-3 h-3" /> Save Note
                  </button>
                </div>
              </form>

              {/* Notes Timeline */}
              {(selected.notes || []).length > 0 && (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selected.notes!.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3 rounded-xl text-xs border ${
                        n.isCustomerVisible
                          ? "bg-brand-teal-soft border-brand-teal/20"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="font-bold text-brand-ink">
                          {n.authorName}
                        </span>
                        <span className="text-[10px] font-semibold uppercase text-brand-muted">
                          {n.isCustomerVisible ? "Customer Visible" : "Internal"}
                        </span>
                      </div>
                      <p className="text-brand-ink/85">{n.note}</p>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => setConfirmDelete(selected)}
                className="w-full py-2 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Enquiry
              </button>
            </aside>
          )}
        </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-[95] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-float text-center space-y-4 animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-brand-ink">
                Delete Enquiry?
              </h3>
              <p className="text-xs text-brand-muted mt-1">
                Permanently remove{" "}
                <strong>{confirmDelete.enquiryCode}</strong> (
                {confirmDelete.fullName})? This cannot be undone.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="py-2.5 rounded-full border border-slate-300 text-xs font-bold text-brand-ink hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="py-2.5 rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
