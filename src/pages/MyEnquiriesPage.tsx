import React, { useState } from "react";
import { Calendar, Eye, MessageSquare, Plus, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useEnquiryModal } from "../context/EnquiryModalContext";
import { StatusBadge } from "../components/StatusBadge";
import { formatINR } from "../lib/pricing";
import { Enquiry } from "../types";

export const MyEnquiriesPage: React.FC = () => {
  const { user } = useAuth();
  const { enquiries } = useData();
  const { openEnquiry } = useEnquiryModal();
  const [selected, setSelected] = useState<Enquiry | null>(null);

  if (!user) return null;

  const myEnquiries = enquiries.filter(
    (e) =>
      e.userId === user.id || e.email.toLowerCase() === user.email.toLowerCase()
  );

  return (
    <div className="bg-brand-cream min-h-screen py-12">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
              Personal Tracking
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-brand-ink mt-1">
              My Enquiries
            </h1>
            <p className="text-sm text-brand-muted mt-1">
              Track every travel proposal, status update, and consultant reply.
            </p>
          </div>
          <button
            onClick={() => openEnquiry({ enquiryType: "plan_my_trip" })}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-gold text-brand-teal-dark text-sm font-bold hover:bg-brand-gold-light transition w-fit"
          >
            <Plus className="w-4 h-4" /> New Travel Enquiry
          </button>
        </div>

        {myEnquiries.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <h2 className="font-serif text-2xl font-bold text-brand-ink">
              No enquiries yet
            </h2>
            <p className="text-sm text-brand-muted mt-2 max-w-md mx-auto">
              Start planning your next escape and your tracking reference and
              consultant updates will appear right here.
            </p>
            <button
              onClick={() => openEnquiry({ enquiryType: "plan_my_trip" })}
              className="mt-5 px-6 py-3 rounded-full bg-brand-teal text-white text-sm font-bold"
            >
              Submit Your First Enquiry
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="bg-brand-teal-dark text-white text-[11px] uppercase tracking-wider">
                    <th className="py-3.5 px-5 font-bold">Enquiry ID</th>
                    <th className="py-3.5 px-4 font-bold">Destination</th>
                    <th className="py-3.5 px-4 font-bold">Tour Package</th>
                    <th className="py-3.5 px-4 font-bold">Submitted</th>
                    <th className="py-3.5 px-4 font-bold">Est. Price*</th>
                    <th className="py-3.5 px-4 font-bold">Status</th>
                    <th className="py-3.5 px-4 font-bold">Consultant Response</th>
                    <th className="py-3.5 px-5 font-bold text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {myEnquiries.map((e) => (
                    <tr key={e.id} className="hover:bg-brand-cream/60 transition">
                      <td className="py-4 px-5 font-extrabold text-brand-teal whitespace-nowrap">
                        {e.enquiryCode}
                      </td>
                      <td className="py-4 px-4 font-bold text-brand-ink">
                        {e.destinationName}
                      </td>
                      <td className="py-4 px-4 text-brand-muted max-w-[200px] truncate">
                        {e.selectedPackageTitle || "Custom Itinerary"}
                      </td>
                      <td className="py-4 px-4 text-xs text-brand-muted whitespace-nowrap">
                        {new Date(e.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-4 px-4 font-bold text-brand-teal-dark whitespace-nowrap">
                        {formatINR(e.estimatedCostInr)}
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={e.status} />
                      </td>
                      <td className="py-4 px-4 text-xs text-brand-ink/80 max-w-[220px] truncate">
                        {e.consultantResponse || "Awaiting consultant review..."}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          onClick={() => setSelected(e)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-brand-teal text-brand-teal text-xs font-bold hover:bg-brand-teal-soft transition"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[90] bg-brand-teal-dark/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-white rounded-3xl shadow-float p-6 sm:p-8 animate-modal-in space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-extrabold text-brand-teal uppercase tracking-wider">
                  {selected.enquiryCode}
                </p>
                <h2 className="font-serif text-2xl font-bold text-brand-ink mt-0.5">
                  {selected.destinationName} —{" "}
                  {selected.selectedPackageTitle || "Custom Itinerary"}
                </h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-2 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={selected.status} />
              <span className="text-xs text-brand-muted inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {selected.departureDate || "Flexible"} →{" "}
                {selected.returnDate || "Flexible"}
              </span>
              <span className="text-xs font-bold text-brand-teal-dark">
                Est. {formatINR(selected.estimatedCostInr)}*
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs bg-brand-cream p-4 rounded-2xl border border-slate-200/70">
              <div>
                <p className="font-bold text-brand-muted uppercase">Travelers</p>
                <p className="text-brand-ink font-semibold mt-0.5">
                  {selected.adults} Adult(s), {selected.children} Child(ren)
                </p>
              </div>
              <div>
                <p className="font-bold text-brand-muted uppercase">Departure City</p>
                <p className="text-brand-ink font-semibold mt-0.5">
                  {selected.departureCity}
                </p>
              </div>
              <div>
                <p className="font-bold text-brand-muted uppercase">Hotel Preference</p>
                <p className="text-brand-ink font-semibold mt-0.5">
                  {selected.hotelPreference || "Flexible"}
                </p>
              </div>
              <div>
                <p className="font-bold text-brand-muted uppercase">Flight Preference</p>
                <p className="text-brand-ink font-semibold mt-0.5">
                  {selected.flightPreference || "Flexible"}
                </p>
              </div>
              <div>
                <p className="font-bold text-brand-muted uppercase">Budget</p>
                <p className="text-brand-ink font-semibold mt-0.5">
                  {selected.travelBudget || "Not specified"}
                </p>
              </div>
              <div>
                <p className="font-bold text-brand-muted uppercase">Dietary</p>
                <p className="text-brand-ink font-semibold mt-0.5">
                  {selected.dietaryPreferences || "No preference"}
                </p>
              </div>
            </div>

            {selected.specialRequests && (
              <div>
                <p className="text-xs font-bold uppercase text-brand-muted mb-1">
                  Your Requests
                </p>
                <p className="text-sm text-brand-ink/85">{selected.specialRequests}</p>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-brand-teal-soft border border-brand-teal/15">
              <p className="text-xs font-bold uppercase text-brand-teal flex items-center gap-1.5 mb-1.5">
                <MessageSquare className="w-3.5 h-3.5" /> Consultant Response
              </p>
              <p className="text-sm text-brand-ink leading-relaxed">
                {selected.consultantResponse ||
                  "Our travel consultant is reviewing your enquiry and will reply shortly."}
              </p>
              {(selected.notes || [])
                .filter((n) => n.isCustomerVisible)
                .map((n) => (
                  <div
                    key={n.id}
                    className="mt-3 pt-3 border-t border-brand-teal/15 text-xs text-brand-ink/85"
                  >
                    <p className="font-semibold text-brand-teal-dark">
                      {n.authorName} ·{" "}
                      {new Date(n.createdAt).toLocaleDateString("en-IN")}
                    </p>
                    <p className="mt-0.5">{n.note}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
