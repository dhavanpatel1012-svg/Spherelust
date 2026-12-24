import React from "react";
import { CalendarDays, Heart, PhoneCall, Sparkles, Star } from "lucide-react";
import { TourPackage } from "../types";
import { formatINR } from "../lib/pricing";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { useEnquiryModal } from "../context/EnquiryModalContext";
import { useNavigate } from "react-router-dom";

interface TourCardProps {
  tour: TourPackage;
}

export const TourCard: React.FC<TourCardProps> = ({ tour }) => {
  const { user } = useAuth();
  const { savedTourIds, toggleSaveTour } = useData();
  const { openEnquiry } = useEnquiryModal();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const isSaved = savedTourIds.includes(tour.id);

  const handleSave = async () => {
    if (!user) {
      showToast("Sign in to save tours to your wishlist.", "info");
      navigate("/login");
      return;
    }
    const added = await toggleSaveTour(tour.id);
    showToast(
      added
        ? `Saved "${tour.title}" to My Account.`
        : `Removed "${tour.title}" from saved tours.`,
      "success"
    );
  };

  const launchEnquiry = (
    enquiryType: "enquire_now" | "callback_request" | "plan_my_trip"
  ) => {
    openEnquiry({
      enquiryType,
      destinationId: tour.destinationId,
      destinationName: tour.destinationName,
      tourPackageId: tour.id,
      selectedPackageTitle: tour.title,
      travelBudget: tour.budgetTier,
      hotelPreference: `${tour.recommendedHotelCategory.replace("-", " ")}`,
      basePackagePriceInr: tour.pricePerPersonInr,
    });
  };

  return (
    <article className="group bg-white rounded-2.5xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-card transition-all duration-300 flex flex-col">
      <div className="relative h-56 overflow-hidden">
        <img
          src={tour.coverImage}
          alt={tour.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-brand-teal-dark/90 backdrop-blur text-white text-[11px] font-bold uppercase tracking-wider">
            {tour.travelType}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white/90 text-brand-teal-dark text-[11px] font-bold">
            {tour.budgetTier}
          </span>
        </div>

        <button
          onClick={handleSave}
          aria-label={isSaved ? "Remove from saved tours" : "Save tour"}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center hover:bg-white transition"
        >
          <Heart
            className={`w-4 h-4 ${
              isSaved ? "fill-rose-500 text-rose-500" : "text-brand-ink"
            }`}
          />
        </button>

        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <CalendarDays className="w-3.5 h-3.5 text-brand-gold" />
            {tour.durationDays} Days / {tour.durationNights} Nights
          </div>
          <div className="inline-flex items-center gap-1 text-xs font-bold bg-black/45 backdrop-blur px-2.5 py-1 rounded-full">
            <Star className="w-3 h-3 fill-brand-gold text-brand-gold" />
            {tour.rating.toFixed(1)} ({tour.reviewCount})
          </div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <p className="text-[11px] font-bold uppercase tracking-widest text-brand-gold-dark">
          {tour.destinationName} · {tour.countryName}
        </p>
        <h3 className="text-xl font-bold text-brand-ink mt-1 leading-snug group-hover:text-brand-teal transition-colors">
          {tour.title}
        </h3>
        <p className="text-xs font-medium text-brand-muted mt-0.5">
          {tour.subtitle}
        </p>
        <p className="text-sm text-brand-ink/80 mt-2.5 line-clamp-2 leading-relaxed">
          {tour.description}
        </p>

        <ul className="mt-3 space-y-1">
          {tour.highlights.slice(0, 3).map((h) => (
            <li
              key={h}
              className="text-xs text-brand-muted flex items-start gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-brand-gold shrink-0 mt-1.5" />
              <span className="line-clamp-1">{h}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 pt-4 border-t border-slate-100 mt-auto">
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
                Indicative From
              </p>
              <p className="text-xl font-extrabold text-brand-teal-dark leading-tight">
                {formatINR(tour.pricePerPersonInr)}
                <span className="text-xs font-medium text-brand-muted">
                  {" "}
                  / person*
                </span>
              </p>
            </div>
            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              Enquiry Only
            </span>
          </div>

          {/* All 3 Required Enquiry Gateway Buttons */}
          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => launchEnquiry("enquire_now")}
              className="w-full py-2.5 rounded-full bg-brand-gold text-brand-teal-dark text-xs font-bold hover:bg-brand-gold-light transition"
            >
              Enquire Now
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => launchEnquiry("callback_request")}
                className="inline-flex items-center justify-center gap-1 py-2 rounded-full border border-brand-teal text-brand-teal text-[11px] font-bold hover:bg-brand-teal-soft transition"
              >
                <PhoneCall className="w-3 h-3" /> Request a Callback
              </button>
              <button
                onClick={() => launchEnquiry("plan_my_trip")}
                className="inline-flex items-center justify-center gap-1 py-2 rounded-full bg-brand-teal text-white text-[11px] font-bold hover:bg-brand-teal-light transition"
              >
                <Sparkles className="w-3 h-3" /> Plan My Trip
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
