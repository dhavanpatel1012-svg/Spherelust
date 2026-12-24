import React, { useEffect } from "react";
import {
  BedDouble,
  CheckCircle2,
  ExternalLink,
  Globe,
  Info,
  MapPin,
  Star,
  X,
} from "lucide-react";
import { Hotel } from "../types";
import { formatINR, HOTEL_CATEGORY_META } from "../lib/pricing";

interface HotelDetailModalProps {
  hotel: Hotel | null;
  onClose: () => void;
  onEnquireHotel: (hotel: Hotel) => void;
}

export const HotelDetailModal: React.FC<HotelDetailModalProps> = ({
  hotel,
  onClose,
  onEnquireHotel,
}) => {
  useEffect(() => {
    if (!hotel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotel, onClose]);

  if (!hotel) return null;
  const catMeta = HOTEL_CATEGORY_META[hotel.category];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${hotel.name} details`}
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-brand-teal-dark/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-float animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-64 sm:h-72">
          <img
            src={hotel.imageUrl}
            alt={hotel.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-teal-dark/90 via-brand-teal-dark/25 to-transparent" />
          <button
            onClick={onClose}
            aria-label="Close hotel details"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 text-brand-ink flex items-center justify-center hover:bg-white transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-5 left-6 right-6 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full bg-brand-gold text-brand-teal-dark text-[11px] font-bold uppercase tracking-wider">
                {catMeta.label}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600/90 text-[11px] font-semibold">
                <CheckCircle2 className="w-3 h-3" /> Verified Real Property
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-tight">
              {hotel.name}
            </h2>
            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-white/90">
              <span className="inline-flex items-center gap-0.5">
                {Array.from({ length: hotel.starRating }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5 fill-brand-gold text-brand-gold"
                  />
                ))}
                <span className="ml-1 font-semibold">
                  {hotel.starRating}-Star
                </span>
              </span>
              <span>·</span>
              <span>
                {hotel.area}, {hotel.destinationName}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Pricing + sample notice */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-brand-cream border border-slate-200/70">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                Approximate Nightly Rate (INR)
              </p>
              <p className="text-2xl font-extrabold text-brand-teal-dark mt-0.5">
                {formatINR(hotel.approxPriceInr)}{" "}
                <span className="text-sm font-medium text-brand-muted">
                  / night*
                </span>
              </p>
              <p className="text-[11px] text-brand-muted mt-1 inline-flex items-center gap-1">
                <Info className="w-3 h-3" /> Indicative sample estimate — final
                rates depend on travel dates & room availability.
              </p>
            </div>
            <button
              onClick={() => {
                onClose();
                onEnquireHotel(hotel);
              }}
              className="px-6 py-3 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm hover:bg-brand-gold-light transition whitespace-nowrap"
            >
              Enquire With This Hotel
            </button>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-teal mb-2">
              About This Property
            </h3>
            <p className="text-sm text-brand-ink/85 leading-relaxed">
              {hotel.description}
            </p>
          </div>

          {/* Address & Proximity */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-brand-teal" /> Full
                Location
              </p>
              <p className="text-sm text-brand-ink font-medium leading-snug">
                {hotel.fullAddress}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
                Distance to Major Attractions
              </p>
              <p className="text-sm text-brand-ink font-medium leading-snug">
                {hotel.distanceFromAttractions}
              </p>
            </div>
          </div>

          {/* Room Categories */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-teal mb-2.5 flex items-center gap-1.5">
              <BedDouble className="w-4 h-4" /> Room Categories
            </h3>
            <div className="flex flex-wrap gap-2">
              {hotel.roomCategories.map((room) => (
                <span
                  key={room}
                  className="px-3 py-1.5 rounded-full bg-brand-teal-soft text-brand-teal-dark text-xs font-semibold"
                >
                  {room}
                </span>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-teal mb-2.5">
              Amenities & Facilities
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {hotel.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2 text-sm text-brand-ink/85"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* External Verified Links */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-3">
            <a
              href={hotel.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-300 text-xs font-bold text-brand-ink hover:border-brand-teal hover:text-brand-teal transition"
            >
              <MapPin className="w-4 h-4" /> Open in Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={hotel.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-300 text-xs font-bold text-brand-ink hover:border-brand-teal hover:text-brand-teal transition"
            >
              <Globe className="w-4 h-4" /> Official Hotel Website
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={hotel.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-brand-teal text-white text-xs font-bold hover:bg-brand-teal-light transition"
            >
              External Booking Search
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
