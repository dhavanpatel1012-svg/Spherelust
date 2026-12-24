import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Info, Search, SlidersHorizontal } from "lucide-react";
import { useData } from "../context/DataContext";
import { useEnquiryModal } from "../context/EnquiryModalContext";
import { ALL_HOTEL_FACILITIES } from "../data/catalog";
import { Hotel, HotelCategory } from "../types";
import { HOTEL_CATEGORY_META } from "../lib/pricing";
import { HotelCard } from "../components/HotelCard";
import { HotelDetailModal } from "../components/HotelDetailModal";

const CATEGORY_ORDER: HotelCategory[] = [
  "budget",
  "3-star",
  "4-star",
  "5-star",
  "luxury-resort",
];

export const HotelsPage: React.FC = () => {
  const { hotels, destinations } = useData();
  const { openEnquiry } = useEnquiryModal();
  const [params] = useSearchParams();

  const [query, setQuery] = useState(params.get("q") || "");
  const [destSlug, setDestSlug] = useState(params.get("destination") || "all");
  const [category, setCategory] = useState<"all" | HotelCategory>("all");
  const [minStars, setMinStars] = useState(0);
  const [maxPrice, setMaxPrice] = useState(250000);
  const [facility, setFacility] = useState("all");
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hotels.filter((h) => {
      const okDest = destSlug === "all" || h.destinationSlug === destSlug;
      const okCat = category === "all" || h.category === category;
      const okStars = h.starRating >= minStars;
      const okPrice = h.approxPriceInr <= maxPrice;
      const okFac =
        facility === "all" ||
        h.amenities.some((a) => a.toLowerCase().includes(facility.toLowerCase()));
      const okQ =
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.area.toLowerCase().includes(q) ||
        h.destinationName.toLowerCase().includes(q) ||
        h.fullAddress.toLowerCase().includes(q);
      return okDest && okCat && okStars && okPrice && okFac && okQ;
    });
  }, [hotels, query, destSlug, category, minStars, maxPrice, facility]);

  const grouped = useMemo(() => {
    return CATEGORY_ORDER.map((cat) => ({
      cat,
      meta: HOTEL_CATEGORY_META[cat],
      items: filtered.filter((h) => h.category === cat),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <div className="bg-brand-cream min-h-screen">
      {/* Banner */}
      <section className="bg-brand-teal-dark text-white py-14">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> 40 Verified Real Properties
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-brand-gold-light text-xs font-semibold">
              Minimum 5 Hotels Per Destination
            </span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold">
            Curated Global Hotels & Resorts
          </h1>
          <p className="text-sm sm:text-base text-white/80 mt-3 max-w-2xl">
            Every hotel is a real, verified property with full address, distance
            to landmarks, Google Maps pin, official website, and room categories.
          </p>
          <p className="text-xs text-brand-gold-light/90 mt-2 inline-flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5" /> Nightly INR prices shown are indicative sample estimates — verify live rates via official sites or request a consultant quote.
          </p>
        </div>
      </section>

      {/* Filter Panel */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-10">
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hotel name, area, or city..."
                className="w-full rounded-xl border border-slate-200 pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
              />
            </div>

            <select
              value={destSlug}
              onChange={(e) => setDestSlug(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white text-brand-ink"
            >
              <option value="all">All Locations / Destinations</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.slug}>
                  {d.name} ({d.countryName})
                </option>
              ))}
            </select>

            <select
              value={minStars}
              onChange={(e) => setMinStars(Number(e.target.value))}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white text-brand-ink"
            >
              <option value={0}>Any Star Rating</option>
              <option value={3}>3-Star & above</option>
              <option value={4}>4-Star & above</option>
              <option value={5}>5-Star Only</option>
            </select>

            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white text-brand-ink"
            >
              <option value={250000}>Any Nightly Price</option>
              <option value={10000}>Under ₹10,000 / night</option>
              <option value={25000}>Under ₹25,000 / night</option>
              <option value={50000}>Under ₹50,000 / night</option>
              <option value={100000}>Under ₹1,00,000 / night</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setCategory("all")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  category === "all"
                    ? "bg-brand-teal text-white"
                    : "bg-brand-cream text-brand-ink hover:bg-brand-teal-soft"
                }`}
              >
                All Categories ({hotels.length})
              </button>
              {CATEGORY_ORDER.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    category === cat
                      ? "bg-brand-teal text-white"
                      : "bg-brand-cream text-brand-ink hover:bg-brand-teal-soft"
                  }`}
                >
                  {HOTEL_CATEGORY_META[cat].label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-brand-teal" />
              <select
                value={facility}
                onChange={(e) => setFacility(e.target.value)}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 bg-white font-semibold text-brand-ink"
              >
                <option value="all">All Facilities</option>
                {ALL_HOTEL_FACILITIES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Categorized Hotel Sections */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {grouped.map(({ cat, meta, items }) => (
          <div key={cat}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 pb-3 border-b border-slate-200">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-ink">
                  {meta.label}
                </h2>
                <p className="text-xs sm:text-sm text-brand-muted mt-0.5">
                  {meta.description}
                </p>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-teal bg-brand-teal-soft px-3 py-1 rounded-full w-fit">
                {items.length} {items.length === 1 ? "Property" : "Properties"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((hotel) => (
                <HotelCard
                  key={hotel.id}
                  hotel={hotel}
                  onViewDetails={setSelectedHotel}
                  onEnquireHotel={(h) =>
                    openEnquiry({
                      enquiryType: "enquire_now",
                      destinationId: h.destinationId,
                      destinationName: h.destinationName,
                      hotelPreference: `${h.name} (${HOTEL_CATEGORY_META[h.category].shortLabel})`,
                    })
                  }
                />
              ))}
            </div>
          </div>
        ))}

        {grouped.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <p className="font-bold text-brand-ink">No hotels match your selected filters.</p>
            <button
              onClick={() => {
                setQuery("");
                setDestSlug("all");
                setCategory("all");
                setMinStars(0);
                setMaxPrice(250000);
                setFacility("all");
              }}
              className="mt-3 px-5 py-2 rounded-full bg-brand-teal text-white text-xs font-bold"
            >
              Reset Hotel Filters
            </button>
          </div>
        )}
      </section>

      <HotelDetailModal
        hotel={selectedHotel}
        onClose={() => setSelectedHotel(null)}
        onEnquireHotel={(h) =>
          openEnquiry({
            enquiryType: "enquire_now",
            destinationId: h.destinationId,
            destinationName: h.destinationName,
            hotelPreference: `${h.name} (${HOTEL_CATEGORY_META[h.category].shortLabel})`,
          })
        }
      />
    </div>
  );
};
