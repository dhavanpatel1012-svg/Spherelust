import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Compass,
  Globe,
  MapPin,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useData } from "../context/DataContext";
import { formatINR, HOTEL_CATEGORY_META } from "../lib/pricing";
import { HotelCategory } from "../types";

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { countries, destinations, hotels, tours } = useData();
  const [query, setQuery] = useState("");
  const [destFilter, setDestFilter] = useState("all");
  const [hotelCat, setHotelCat] = useState<"all" | HotelCategory>("all");
  const [travelType, setTravelType] = useState("all");
  const [maxPrice, setMaxPrice] = useState(400000);
  const [maxDays, setMaxDays] = useState(14);

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    const matchedCountries = countries.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
    );

    const matchedDestinations = destinations.filter((d) => {
      const okDest = destFilter === "all" || d.slug === destFilter;
      const okPrice = d.startingPriceInr <= maxPrice;
      const okQ =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.countryName.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q);
      return okDest && okPrice && okQ;
    });

    const matchedAttractions = destinations.flatMap((d) =>
      d.attractions
        .filter(
          (a) =>
            (destFilter === "all" || d.slug === destFilter) &&
            (!q ||
              a.toLowerCase().includes(q) ||
              d.name.toLowerCase().includes(q))
        )
        .map((attraction) => ({ attraction, destination: d }))
    );

    const matchedHotels = hotels.filter((h) => {
      const okDest = destFilter === "all" || h.destinationSlug === destFilter;
      const okCat = hotelCat === "all" || h.category === hotelCat;
      const okQ =
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.area.toLowerCase().includes(q) ||
        h.destinationName.toLowerCase().includes(q) ||
        h.countryName.toLowerCase().includes(q);
      return okDest && okCat && okQ;
    });

    const matchedTours = tours.filter((t) => {
      const okDest = destFilter === "all" || t.destinationSlug === destFilter;
      const okType = travelType === "all" || t.travelType === travelType;
      const okPrice = t.pricePerPersonInr <= maxPrice;
      const okDays = t.durationDays <= maxDays;
      const okQ =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.destinationName.toLowerCase().includes(q) ||
        t.travelType.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q);
      return okDest && okType && okPrice && okDays && okQ;
    });

    return {
      countries: matchedCountries.slice(0, q ? 6 : 4),
      destinations: matchedDestinations.slice(0, q ? 8 : 4),
      attractions: matchedAttractions.slice(0, q ? 8 : 6),
      hotels: matchedHotels.slice(0, q ? 10 : 4),
      tours: matchedTours.slice(0, q ? 8 : 4),
    };
  }, [
    countries,
    destinations,
    hotels,
    tours,
    q,
    destFilter,
    hotelCat,
    travelType,
    maxPrice,
    maxDays,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Travel Search"
      className="fixed inset-0 z-[95] bg-brand-teal-dark/70 backdrop-blur-sm flex items-start justify-center p-4 sm:pt-14 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white rounded-3xl shadow-float overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="p-4 sm:p-6 border-b border-slate-200 bg-brand-cream/60">
          <div className="flex items-center gap-3 bg-white rounded-full px-4 py-2.5 border border-slate-200 shadow-sm focus-within:border-brand-teal">
            <Search className="w-5 h-5 text-brand-teal shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search countries, cities, attractions, hotels, or tour packages..."
              className="flex-1 bg-transparent text-sm sm:text-base text-brand-ink placeholder:text-slate-400 focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="text-xs font-semibold text-brand-muted hover:text-brand-ink"
              >
                Clear
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Close global search"
              className="p-1.5 rounded-full hover:bg-slate-100 text-brand-ink"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Filter Bar */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
            <select
              value={destFilter}
              onChange={(e) => setDestFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-brand-ink focus:outline-none focus:border-brand-teal"
            >
              <option value="all">All Destinations</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={hotelCat}
              onChange={(e) =>
                setHotelCat(e.target.value as "all" | HotelCategory)
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-brand-ink focus:outline-none focus:border-brand-teal"
            >
              <option value="all">All Hotel Tiers</option>
              {(Object.keys(HOTEL_CATEGORY_META) as HotelCategory[]).map(
                (cat) => (
                  <option key={cat} value={cat}>
                    {HOTEL_CATEGORY_META[cat].shortLabel}
                  </option>
                )
              )}
            </select>

            <select
              value={travelType}
              onChange={(e) => setTravelType(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-brand-ink focus:outline-none focus:border-brand-teal"
            >
              <option value="all">All Travel Types</option>
              {["Honeymoon", "Family", "Luxury", "Adventure", "Cultural", "Wellness"].map(
                (t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                )
              )}
            </select>

            <select
              value={maxDays}
              onChange={(e) => setMaxDays(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-brand-ink focus:outline-none focus:border-brand-teal"
            >
              <option value={14}>Any Duration</option>
              <option value={5}>Up to 5 Days</option>
              <option value={7}>Up to 7 Days</option>
              <option value={10}>Up to 10 Days</option>
            </select>

            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-brand-ink focus:outline-none focus:border-brand-teal col-span-2 sm:col-span-1"
            >
              <option value={400000}>Any Budget</option>
              <option value={75000}>Under ₹75,000</option>
              <option value={150000}>Under ₹1.5L</option>
              <option value={250000}>Under ₹2.5L</option>
            </select>
          </div>
        </div>

        {/* Results */}
        <div className="p-5 sm:p-6 max-h-[65vh] overflow-y-auto space-y-6">
          {/* Destinations & Cities */}
          {results.destinations.length > 0 && (
            <section>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-gold-dark mb-2.5 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" /> Destinations & Cities
              </h4>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {results.destinations.map((d) => (
                  <Link
                    key={d.id}
                    to={`/destinations/${d.slug}`}
                    onClick={onClose}
                    className="flex items-center gap-3 p-2.5 rounded-2xl border border-slate-100 hover:border-brand-teal/40 hover:bg-brand-cream/60 transition"
                  >
                    <img
                      src={d.heroImage}
                      alt={d.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-brand-ink truncate">
                        {d.name}{" "}
                        <span className="font-normal text-brand-muted">
                          · {d.countryName}
                        </span>
                      </p>
                      <p className="text-xs text-brand-muted truncate">
                        {d.city} · From {formatINR(d.startingPriceInr)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Hotels */}
          {results.hotels.length > 0 && (
            <section>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-gold-dark mb-2.5 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> Verified Hotels
              </h4>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {results.hotels.map((h) => (
                  <Link
                    key={h.id}
                    to={`/hotels?destination=${h.destinationSlug}&q=${encodeURIComponent(h.name)}`}
                    onClick={onClose}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-100 hover:border-brand-teal/40 hover:bg-brand-cream/60 transition"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-brand-ink truncate">
                        {h.name}
                      </p>
                      <p className="text-xs text-brand-muted truncate">
                        {h.destinationName} · {HOTEL_CATEGORY_META[h.category].shortLabel}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-brand-teal shrink-0">
                      {formatINR(h.approxPriceInr)}/nt
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Tour Packages */}
          {results.tours.length > 0 && (
            <section>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-gold-dark mb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Tour Packages
              </h4>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {results.tours.map((t) => (
                  <Link
                    key={t.id}
                    to={`/tours?destination=${t.destinationSlug}`}
                    onClick={onClose}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-100 hover:border-brand-teal/40 hover:bg-brand-cream/60 transition"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-brand-ink truncate">
                        {t.title}
                      </p>
                      <p className="text-xs text-brand-muted truncate">
                        {t.destinationName} · {t.durationDays}D · {t.travelType}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-brand-teal shrink-0">
                      {formatINR(t.pricePerPersonInr)}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Attractions & Countries */}
          <div className="grid sm:grid-cols-2 gap-6">
            {results.attractions.length > 0 && (
              <section>
                <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-gold-dark mb-2 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Tourist Attractions
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {results.attractions.map((item, idx) => (
                    <Link
                      key={idx}
                      to={`/destinations/${item.destination.slug}`}
                      onClick={onClose}
                      className="px-3 py-1.5 rounded-full bg-brand-teal-soft text-brand-teal-dark text-xs font-semibold hover:bg-brand-teal hover:text-white transition"
                    >
                      {item.attraction}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {results.countries.length > 0 && (
              <section>
                <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-gold-dark mb-2 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" /> Countries
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {results.countries.map((c) => {
                    const dest = destinations.find((d) => d.countryId === c.id);
                    return (
                      <Link
                        key={c.id}
                        to={
                          dest
                            ? `/destinations/${dest.slug}`
                            : "/destinations"
                        }
                        onClick={onClose}
                        className="px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-brand-ink hover:border-brand-teal hover:text-brand-teal transition"
                      >
                        {c.name}
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {results.destinations.length === 0 &&
            results.hotels.length === 0 &&
            results.tours.length === 0 &&
            results.attractions.length === 0 && (
              <div className="text-center py-10">
                <p className="font-bold text-brand-ink">
                  No matches found for "{query}"
                </p>
                <p className="text-sm text-brand-muted mt-1">
                  Try searching for Bali, Paris, Tokyo, Dubai, Maldives, Swiss Alps, Singapore, or London.
                </p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};
