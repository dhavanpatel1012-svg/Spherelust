import React from "react";
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Star,
} from "lucide-react";
import { Hotel } from "../types";
import { formatINR, HOTEL_CATEGORY_META } from "../lib/pricing";

interface HotelCardProps {
  hotel: Hotel;
  onViewDetails: (hotel: Hotel) => void;
  onEnquireHotel: (hotel: Hotel) => void;
}

export const HotelCard: React.FC<HotelCardProps> = ({
  hotel,
  onViewDetails,
  onEnquireHotel,
}) => {
  const catMeta = HOTEL_CATEGORY_META[hotel.category];

  return (
    <article className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-card transition-all duration-300 flex flex-col">
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img
          src={hotel.imageUrl}
          alt={hotel.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15" />

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-brand-teal-dark/90 backdrop-blur text-white text-[11px] font-bold uppercase tracking-wider">
            {catMeta.shortLabel}
          </span>
          {hotel.isVerified && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-600/90 text-white text-[10px] font-semibold">
              <CheckCircle2 className="w-3 h-3" /> Verified
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
          <div className="flex items-center gap-0.5 bg-black/45 backdrop-blur px-2 py-1 rounded-full">
            {Array.from({ length: hotel.starRating }).map((_, i) => (
              <Star
                key={i}
                className="w-3 h-3 fill-brand-gold text-brand-gold"
              />
            ))}
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-white/80">
              Est. / night
            </p>
            <p className="text-base font-extrabold leading-tight">
              {formatINR(hotel.approxPriceInr)}
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-gold-dark">
              {hotel.destinationName} · {hotel.area}
            </p>
            <h3 className="text-lg font-bold text-brand-ink leading-snug mt-0.5 group-hover:text-brand-teal transition-colors">
              {hotel.name}
            </h3>
          </div>
        </div>

        <p className="mt-2 text-xs text-brand-muted flex items-start gap-1.5 leading-relaxed">
          <MapPin className="w-3.5 h-3.5 text-brand-teal shrink-0 mt-0.5" />
          <span className="line-clamp-2">{hotel.distanceFromAttractions}</span>
        </p>

        <p className="mt-2.5 text-sm text-brand-ink/80 line-clamp-2 leading-relaxed">
          {hotel.description}
        </p>

        {/* Amenities */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {hotel.amenities.slice(0, 4).map((a) => (
            <span
              key={a}
              className="px-2 py-0.5 rounded-md bg-brand-cream text-brand-ink/80 text-[11px] font-medium border border-slate-200/70"
            >
              {a}
            </span>
          ))}
          {hotel.amenities.length > 4 && (
            <span className="px-2 py-0.5 rounded-md bg-brand-teal-soft text-brand-teal text-[11px] font-semibold">
              +{hotel.amenities.length - 4} more
            </span>
          )}
        </div>

        {/* Rooms preview */}
        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-brand-muted">
          <Building2 className="w-3.5 h-3.5 shrink-0 text-brand-gold-dark" />
          <span className="truncate">
            {hotel.roomCategories.slice(0, 2).join(" · ")}
          </span>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2 mt-auto">
          <button
            onClick={() => onViewDetails(hotel)}
            className="flex-1 px-3.5 py-2 rounded-full border border-brand-teal text-brand-teal text-xs font-bold hover:bg-brand-teal-soft transition whitespace-nowrap"
          >
            View Details
          </button>
          <button
            onClick={() => onEnquireHotel(hotel)}
            className="flex-1 px-3.5 py-2 rounded-full bg-brand-gold text-brand-teal-dark text-xs font-bold hover:bg-brand-gold-light transition whitespace-nowrap"
          >
            Enquire Stay
          </button>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] font-semibold">
          <a
            href={hotel.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-brand-muted hover:text-brand-teal transition"
          >
            Maps <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href={hotel.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-brand-muted hover:text-brand-teal transition"
          >
            Official Site <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href={hotel.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-brand-teal hover:text-brand-gold-dark transition"
          >
            Check Rates <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </article>
  );
};
