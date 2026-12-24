import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, MapPin, Search, Star } from "lucide-react";
import { useData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatINR } from "../lib/pricing";
import { useNavigate } from "react-router-dom";

export const DestinationsPage: React.FC = () => {
  const { destinations, savedDestinationIds, toggleSaveDestination } = useData();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("All");
  const [maxPrice, setMaxPrice] = useState(200000);

  const regions = ["All", "Southeast Asia", "Europe", "East Asia", "Middle East", "Indian Ocean"];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return destinations.filter((d) => {
      const okRegion = region === "All" || d.region === region;
      const okPrice = d.startingPriceInr <= maxPrice;
      const okQ =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.countryName.toLowerCase().includes(q) ||
        d.attractions.some((a) => a.toLowerCase().includes(q));
      return okRegion && okPrice && okQ;
    });
  }, [destinations, query, region, maxPrice]);

  const handleSave = async (e: React.MouseEvent, id: string, name: string) => {
    e.preventDefault();
    if (!user) {
      showToast("Sign in to save destinations.", "info");
      navigate("/login");
      return;
    }
    const added = await toggleSaveDestination(id);
    showToast(
      added ? `${name} added to Saved Destinations.` : `${name} removed.`,
      "success"
    );
  };

  return (
    <div className="bg-brand-cream min-h-screen">
      {/* Banner */}
      <section className="bg-brand-teal-dark text-white py-14 sm:py-18">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold">
            Global Directory
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold mt-2">
            Destinations Across Continents
          </h1>
          <p className="text-sm sm:text-base text-white/80 mt-3 max-w-2xl">
            Every destination includes at least 5 verified real hotels across
            all categories, 3 airline flight options with live search links, and
            curated enquiry-ready tour packages.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-10">
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-4 sm:p-5 flex flex-col lg:flex-row gap-4 lg:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country, city, or attraction..."
              className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {regions.map((r) => (
              <button
                key={r}
                onClick={() => setRegion(r)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  region === r
                    ? "bg-brand-teal text-white"
                    : "bg-brand-cream text-brand-ink hover:bg-brand-teal-soft"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold bg-white text-brand-ink focus:outline-none focus:border-brand-teal"
          >
            <option value={200000}>Any Starting Price</option>
            <option value={60000}>Under ₹60,000</option>
            <option value={100000}>Under ₹1,00,000</option>
            <option value={150000}>Under ₹1,50,000</option>
          </select>
        </div>
      </section>

      {/* Grid */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((d) => {
            const saved = savedDestinationIds.includes(d.id);
            return (
              <Link
                key={d.id}
                to={`/destinations/${d.slug}`}
                className="group bg-white rounded-2.5xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-card transition-all flex flex-col"
              >
                <div className="relative h-60 overflow-hidden">
                  <img
                    src={d.heroImage}
                    alt={d.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <button
                    onClick={(e) => handleSave(e, d.id, d.name)}
                    aria-label="Save destination"
                    className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center hover:bg-white transition"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        saved ? "fill-rose-500 text-rose-500" : "text-brand-ink"
                      }`}
                    />
                  </button>
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-brand-gold-light">
                        {d.region} · {d.countryName}
                      </p>
                      <h2 className="font-serif text-2xl font-bold">{d.name}</h2>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold bg-black/45 px-2.5 py-1 rounded-full">
                      <Star className="w-3 h-3 fill-brand-gold text-brand-gold" />
                      {d.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-brand-muted flex items-center gap-1.5 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-brand-teal" /> {d.city} · Best time: {d.bestTime}
                  </p>
                  <p className="text-sm text-brand-ink/80 mt-2.5 line-clamp-2 leading-relaxed">
                    {d.tagline}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {d.attractions.slice(0, 3).map((a) => (
                      <span
                        key={a}
                        className="px-2.5 py-0.5 rounded-full bg-brand-teal-soft text-brand-teal-dark text-[11px] font-medium"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider font-semibold text-brand-muted">
                        Indicative From
                      </p>
                      <p className="text-lg font-extrabold text-brand-teal-dark">
                        {formatINR(d.startingPriceInr)}*
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-gold/15 text-brand-teal-dark font-bold text-xs group-hover:bg-brand-gold transition">
                      Explore Guide <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <p className="font-bold text-brand-ink">No destinations match your filters.</p>
            <button
              onClick={() => {
                setQuery("");
                setRegion("All");
                setMaxPrice(200000);
              }}
              className="mt-3 px-5 py-2 rounded-full bg-brand-teal text-white text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
