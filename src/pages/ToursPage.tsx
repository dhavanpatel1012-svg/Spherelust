import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { useData } from "../context/DataContext";
import { BUDGET_TIERS, TRAVEL_TYPES } from "../data/catalog";
import { TourCard } from "../components/TourCard";

export const ToursPage: React.FC = () => {
  const { tours, destinations } = useData();
  const [params] = useSearchParams();

  const [query, setQuery] = useState("");
  const [destSlug, setDestSlug] = useState(params.get("destination") || "all");
  const [travelType, setTravelType] = useState("all");
  const [budgetTier, setBudgetTier] = useState("all");
  const [maxDays, setMaxDays] = useState(14);
  const [maxPrice, setMaxPrice] = useState(400000);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tours.filter((t) => {
      const okDest = destSlug === "all" || t.destinationSlug === destSlug;
      const okType = travelType === "all" || t.travelType === travelType;
      const okBudget = budgetTier === "all" || t.budgetTier === budgetTier;
      const okDays = t.durationDays <= maxDays;
      const okPrice = t.pricePerPersonInr <= maxPrice;
      const okQ =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.destinationName.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q);
      return okDest && okType && okBudget && okDays && okPrice && okQ;
    });
  }, [tours, query, destSlug, travelType, budgetTier, maxDays, maxPrice]);

  return (
    <div className="bg-brand-cream min-h-screen">
      <section className="bg-brand-teal-dark text-white py-14">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold">
            Curated Experiences · Enquiry Only
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold mt-2">
            Global Tour Packages
          </h1>
          <p className="text-sm sm:text-base text-white/80 mt-3 max-w-2xl">
            Every tour package supports Enquire Now, Request a Callback, and
            Plan My Trip — zero online payment required.
          </p>
        </div>
      </section>

      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-10">
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tour packages..."
              className="w-full rounded-xl border border-slate-200 pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
            />
          </div>

          <select
            value={destSlug}
            onChange={(e) => setDestSlug(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white text-brand-ink"
          >
            <option value="all">All Destinations</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={travelType}
            onChange={(e) => setTravelType(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white text-brand-ink"
          >
            <option value="all">All Travel Types</option>
            {TRAVEL_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={budgetTier}
            onChange={(e) => setBudgetTier(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white text-brand-ink"
          >
            <option value="all">All Budgets</option>
            {BUDGET_TIERS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={maxDays}
            onChange={(e) => setMaxDays(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white text-brand-ink"
          >
            <option value={14}>Any Duration</option>
            <option value={5}>Up to 5 Days</option>
            <option value={6}>Up to 6 Days</option>
            <option value={8}>Up to 8 Days</option>
          </select>
        </div>
      </section>

      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6 text-sm">
          <p className="font-semibold text-brand-muted">
            Showing <strong className="text-brand-ink">{filtered.length}</strong> of{" "}
            {tours.length} tour packages
          </p>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-brand-muted">Max price:</span>
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="rounded-lg border border-slate-200 px-2.5 py-1 bg-white font-semibold text-brand-ink"
            >
              <option value={400000}>Any</option>
              <option value={75000}>₹75,000</option>
              <option value={150000}>₹1,50,000</option>
              <option value={250000}>₹2,50,000</option>
            </select>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <p className="font-bold text-brand-ink">No tour packages match your filters.</p>
            <button
              onClick={() => {
                setQuery("");
                setDestSlug("all");
                setTravelType("all");
                setBudgetTier("all");
                setMaxDays(14);
                setMaxPrice(400000);
              }}
              className="mt-3 px-5 py-2 rounded-full bg-brand-teal text-white text-xs font-bold"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
