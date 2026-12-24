import React, { useMemo, useState } from "react";
import { ExternalLink, Info, Plane, Search } from "lucide-react";
import { useData } from "../context/DataContext";
import { useEnquiryModal } from "../context/EnquiryModalContext";
import { FlightCard } from "../components/FlightCard";
import {
  buildGoogleFlightsUrl,
  buildSkyscannerUrl,
  DEPARTURE_HUBS,
} from "../lib/urls";

export const FlightsPage: React.FC = () => {
  const { flights, destinations } = useData();
  const { openEnquiry } = useEnquiryModal();

  const [fromHub, setFromHub] = useState("DEL");
  const [destSlug, setDestSlug] = useState("all");
  const [airlineFilter, setAirlineFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const airlines = useMemo(
    () => Array.from(new Set(flights.map((f) => f.airlineName))).sort(),
    [flights]
  );

  const selectedHub = DEPARTURE_HUBS.find((h) => h.code === fromHub) || DEPARTURE_HUBS[0];

  const filtered = useMemo(() => {
    return flights.filter((f) => {
      const okDest = destSlug === "all" || f.destinationSlug === destSlug;
      const okAirline = airlineFilter === "all" || f.airlineName === airlineFilter;
      const okType = typeFilter === "all" || f.flightType === typeFilter;
      return okDest && okAirline && okType;
    });
  }, [flights, destSlug, airlineFilter, typeFilter]);

  const activeDest =
    destSlug !== "all"
      ? destinations.find((d) => d.slug === destSlug)
      : undefined;

  return (
    <div className="bg-brand-cream min-h-screen">
      {/* Banner */}
      <section className="bg-brand-teal-dark text-white py-14">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-brand-gold-light text-xs font-semibold mb-3">
            <Plane className="w-3.5 h-3.5" /> Minimum 2+ Search & Booking Options Per Destination
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold">
            Global Flight Discovery
          </h1>
          <p className="text-sm sm:text-base text-white/80 mt-3 max-w-2xl">
            Compare top international carriers including Air India, Emirates,
            Qatar Airways, Etihad Airways, Singapore Airlines, Lufthansa,
            British Airways, Japan Airlines & IndiGo.
          </p>
          <p className="text-xs text-amber-200 mt-3 inline-flex items-center gap-1.5 bg-amber-500/15 border border-amber-400/30 rounded-full px-3.5 py-1">
            <Info className="w-3.5 h-3.5" /> Sample fare estimates only — no fabricated schedules or live seat claims. Click Google Flights or Skyscanner for live fares.
          </p>
        </div>
      </section>

      {/* Search & Filter Panel */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-10">
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-brand-muted mb-1">
              Departure Hub (Links Update Live)
            </label>
            <select
              value={fromHub}
              onChange={(e) => setFromHub(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white text-brand-ink"
            >
              {DEPARTURE_HUBS.map((h) => (
                <option key={h.code} value={h.code}>
                  {h.airport}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-brand-muted mb-1">
              Destination Airport
            </label>
            <select
              value={destSlug}
              onChange={(e) => setDestSlug(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white text-brand-ink"
            >
              <option value="all">All Destinations (8)</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.slug}>
                  {d.name} ({d.airportCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-brand-muted mb-1">
              Preferred Airline
            </label>
            <select
              value={airlineFilter}
              onChange={(e) => setAirlineFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white text-brand-ink"
            >
              <option value="all">All Airlines</option>
              {airlines.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-brand-muted mb-1">
              Route Type
            </label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold bg-white text-brand-ink"
            >
              <option value="all">Direct & Connecting</option>
              <option value="Direct">Direct Only</option>
              <option value="Connecting">Connecting Only</option>
            </select>
          </div>
        </div>
      </section>

      {/* Instant External Search Bar when destination chosen */}
      {activeDest && (
        <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <div className="rounded-2xl bg-brand-teal text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-gold">
                Live External Flight Search
              </p>
              <p className="text-lg font-bold mt-0.5">
                {selectedHub.city} ({selectedHub.code}) → {activeDest.name} ({activeDest.airportCode})
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={buildGoogleFlightsUrl(selectedHub.code, activeDest.airportCode, activeDest.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-gold text-brand-teal-dark text-xs font-bold hover:bg-brand-gold-light transition"
              >
                <Search className="w-4 h-4" /> Search Google Flights
              </a>
              <a
                href={buildSkyscannerUrl(selectedHub.code, activeDest.airportCode)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/40 bg-white/10 text-white text-xs font-bold hover:bg-white/20 transition"
              >
                Search Skyscanner <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Results Grid */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((flight) => (
            <FlightCard
              key={flight.id}
              flight={flight}
              overrideFromCode={selectedHub.code}
              overrideFromCity={selectedHub.city}
              onEnquireFlight={(f) =>
                openEnquiry({
                  enquiryType: "enquire_now",
                  destinationId: f.destinationId,
                  destinationName: f.destinationName,
                  flightPreference: `${f.airlineName} (${selectedHub.code}-${f.arrivalAirportCode}, ${f.travelClass})`,
                })
              }
            />
          ))}
        </div>

        {/* All-Destination Quick Search Table */}
        <div className="mt-16 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
          <h2 className="font-serif text-2xl font-bold text-brand-ink mb-2">
            Destination-Specific Flight Search Directory
          </h2>
          <p className="text-xs text-brand-muted mb-6">
            Direct deep-links from <strong>{selectedHub.city} ({selectedHub.code})</strong> to every Spherelust destination on Google Flights and Skyscanner.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {destinations.map((d) => (
              <div
                key={d.id}
                className="p-4 rounded-2xl bg-brand-cream border border-slate-200/70 flex flex-col gap-3"
              >
                <div>
                  <p className="font-bold text-brand-ink">{d.name}</p>
                  <p className="text-xs text-brand-muted">
                    {selectedHub.code} → {d.airportCode} · {d.countryName}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={buildGoogleFlightsUrl(selectedHub.code, d.airportCode, d.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-center py-1.5 rounded-full bg-brand-teal text-white text-[11px] font-bold hover:bg-brand-teal-light transition"
                  >
                    Google Flights
                  </a>
                  <a
                    href={buildSkyscannerUrl(selectedHub.code, d.airportCode)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-center py-1.5 rounded-full border border-brand-teal text-brand-teal text-[11px] font-bold hover:bg-brand-teal-soft transition"
                  >
                    Skyscanner
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
