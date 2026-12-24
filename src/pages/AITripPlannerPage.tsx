import React, { useMemo, useState } from "react";
import { Building2, CalendarDays, Plane, Sparkles } from "lucide-react";
import { useData } from "../context/DataContext";
import { useEnquiryModal } from "../context/EnquiryModalContext";
import { HotelCategory } from "../types";
import { formatINR, HOTEL_CATEGORY_META } from "../lib/pricing";

const DAY_TEMPLATES = [
  { morning: "Private airport arrival & hotel check-in", afternoon: "Leisure stroll & neighborhood café discovery", evening: "Welcome sunset dinner overlooking the skyline" },
  { morning: "Guided cultural & landmark highlights tour", afternoon: "Explore iconic museum / heritage quarter", evening: "Signature local dining experience" },
  { morning: "Signature excursion & panoramic viewpoints", afternoon: "Waterfront cruise, nature reserve or reef activity", evening: "Free evening for shopping or spa relaxation" },
  { morning: "Artisan market walk & culinary tasting", afternoon: "Optional private excursion or leisure pool time", evening: "Rooftop lounge & panoramic night views" },
  { morning: "Hidden gem neighborhood exploration", afternoon: "Scenic train, island hop or wellness ritual", evening: "Farewell gourmet dinner" },
  { morning: "Relaxed breakfast & souvenir shopping", afternoon: "Optional café hopping / photography walk", evening: "Chauffeured transfer to airport for departure" },
];

export const AITripPlannerPage: React.FC = () => {
  const { destinations, hotels, flights } = useData();
  const { openEnquiry } = useEnquiryModal();

  const [destSlug, setDestSlug] = useState("bali");
  const [days, setDays] = useState(6);
  const [daysInput, setDaysInput] = useState("6");
  const [adults, setAdults] = useState(2);
  const [adultsInput, setAdultsInput] = useState("2");
  const [hotelCat, setHotelCat] = useState<HotelCategory>("4-star");
  const [style, setStyle] = useState("Balanced Explorer");
  const [generated, setGenerated] = useState(true);

  const commitDays = (raw: string) => {
    const parsed = parseInt(raw, 10);
    const clamped = Number.isNaN(parsed) ? 6 : Math.max(1, Math.min(30, parsed));
    setDays(clamped);
    setDaysInput(String(clamped));
    return clamped;
  };

  const commitAdults = (raw: string) => {
    const parsed = parseInt(raw, 10);
    const clamped = Number.isNaN(parsed) ? 2 : Math.max(1, Math.min(20, parsed));
    setAdults(clamped);
    setAdultsInput(String(clamped));
    return clamped;
  };

  const destination = useMemo(
    () => destinations.find((d) => d.slug === destSlug) || destinations[0],
    [destinations, destSlug]
  );

  const recommendedHotel = useMemo(() => {
    if (!destination) return undefined;
    return (
      hotels.find(
        (h) => h.destinationId === destination.id && h.category === hotelCat
      ) || hotels.find((h) => h.destinationId === destination.id)
    );
  }, [hotels, destination, hotelCat]);

  const recommendedFlight = useMemo(
    () =>
      destination
        ? flights.find((f) => f.destinationId === destination.id)
        : undefined,
    [flights, destination]
  );

  const itinerary = useMemo(() => {
    if (!destination) return [];
    return Array.from({ length: days }).map((_, idx) => {
      const attraction =
        destination.attractions[idx % Math.max(1, destination.attractions.length)] ||
        destination.name;
      const tpl =
        idx === 0
          ? DAY_TEMPLATES[0]
          : idx === days - 1
            ? DAY_TEMPLATES[DAY_TEMPLATES.length - 1]
            : DAY_TEMPLATES[1 + ((idx - 1) % 4)];
      return {
        day: idx + 1,
        focus: idx === 0 ? `Arrival in ${destination.name}` : idx === days - 1 ? "Departure & Farewell" : attraction,
        morning: idx === 0 ? tpl.morning : `Visit ${attraction} (${style} pace)`,
        afternoon: tpl.afternoon,
        evening: tpl.evening,
      };
    });
  }, [destination, days, style]);

  if (!destination) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-brand-cream">
        <div className="w-8 h-8 rounded-full border-2 border-brand-teal border-t-transparent animate-spin" />
      </div>
    );
  }

  const nights = Math.max(1, days - 1);
  const rooms = Math.max(1, Math.ceil(adults / 2));
  const estHotelTotal = (recommendedHotel?.approxPriceInr || 15000) * rooms * nights;
  const estFlightTotal = (recommendedFlight?.estimatedReturnInr || 35000) * adults;
  const estActivities = 6500 * adults * days;
  const estGrandTotal = estHotelTotal + estFlightTotal + estActivities;

  return (
    <div className="bg-brand-cream min-h-screen">
      <section className="bg-brand-teal-dark text-white py-14">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-gold/20 border border-brand-gold/40 text-brand-gold-light text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Smart Itinerary Designer
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold">
            AI Trip Planner
          </h1>
          <p className="text-sm sm:text-base text-white/80 mt-3 max-w-2xl">
            Build a personalized day-by-day draft itinerary matched with a real
            verified hotel, indicative airline estimate, and transparent INR
            budget breakdown.
          </p>
        </div>
      </section>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid lg:grid-cols-12 gap-8">
        {/* Controls */}
        <aside className="lg:col-span-4">
          <div className="bg-white rounded-3xl shadow-card border border-slate-100 p-6 space-y-5 sticky top-24">
            <h2 className="font-serif text-xl font-bold text-brand-ink">
              Customize Your Trip
            </h2>

            <div>
              <label className="block text-xs font-bold text-brand-ink mb-1.5">
                Destination
              </label>
              <select
                value={destSlug}
                onChange={(e) => setDestSlug(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.slug}>
                    {d.name} ({d.countryName})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="planner-duration"
                  className="block text-xs font-bold text-brand-ink mb-1.5"
                >
                  Duration (Days)
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:border-brand-teal">
                  <button
                    type="button"
                    aria-label="Decrease duration"
                    onClick={() => {
                      const next = Math.max(1, days - 1);
                      setDays(next);
                      setDaysInput(String(next));
                    }}
                    className="px-2.5 py-2.5 text-sm font-bold text-brand-teal hover:bg-brand-teal-soft transition select-none"
                  >
                    −
                  </button>
                  <input
                    id="planner-duration"
                    type="text"
                    inputMode="numeric"
                    value={daysInput}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/[^\d]/g, "");
                      setDaysInput(cleaned);
                      const parsed = parseInt(cleaned, 10);
                      if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 30) {
                        setDays(parsed);
                      }
                    }}
                    onBlur={() => commitDays(daysInput)}
                    className="w-full text-center py-2.5 text-sm font-semibold text-brand-ink focus:outline-none min-w-0"
                  />
                  <button
                    type="button"
                    aria-label="Increase duration"
                    onClick={() => {
                      const next = Math.min(30, days + 1);
                      setDays(next);
                      setDaysInput(String(next));
                    }}
                    className="px-2.5 py-2.5 text-sm font-bold text-brand-teal hover:bg-brand-teal-soft transition select-none"
                  >
                    +
                  </button>
                </div>
                <p className="text-[10px] text-brand-muted mt-1">1 – 30 days</p>
              </div>
              <div>
                <label
                  htmlFor="planner-travelers"
                  className="block text-xs font-bold text-brand-ink mb-1.5"
                >
                  Travelers
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:border-brand-teal">
                  <button
                    type="button"
                    aria-label="Decrease travelers"
                    onClick={() => {
                      const next = Math.max(1, adults - 1);
                      setAdults(next);
                      setAdultsInput(String(next));
                    }}
                    className="px-2.5 py-2.5 text-sm font-bold text-brand-teal hover:bg-brand-teal-soft transition select-none"
                  >
                    −
                  </button>
                  <input
                    id="planner-travelers"
                    type="text"
                    inputMode="numeric"
                    value={adultsInput}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/[^\d]/g, "");
                      setAdultsInput(cleaned);
                      const parsed = parseInt(cleaned, 10);
                      if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 20) {
                        setAdults(parsed);
                      }
                    }}
                    onBlur={() => commitAdults(adultsInput)}
                    className="w-full text-center py-2.5 text-sm font-semibold text-brand-ink focus:outline-none min-w-0"
                  />
                  <button
                    type="button"
                    aria-label="Increase travelers"
                    onClick={() => {
                      const next = Math.min(20, adults + 1);
                      setAdults(next);
                      setAdultsInput(String(next));
                    }}
                    className="px-2.5 py-2.5 text-sm font-bold text-brand-teal hover:bg-brand-teal-soft transition select-none"
                  >
                    +
                  </button>
                </div>
                <p className="text-[10px] text-brand-muted mt-1">1 – 20 travelers</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-ink mb-1.5">
                Hotel Tier Preference
              </label>
              <select
                value={hotelCat}
                onChange={(e) => setHotelCat(e.target.value as HotelCategory)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
              >
                {(Object.keys(HOTEL_CATEGORY_META) as HotelCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {HOTEL_CATEGORY_META[c].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-ink mb-1.5">
                Travel Style
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
              >
                <option>Balanced Explorer</option>
                <option>Relaxed Luxury</option>
                <option>Romantic Honeymoon</option>
                <option>Family Friendly</option>
                <option>Active Adventure</option>
              </select>
            </div>

            <button
              onClick={() => {
                commitDays(daysInput);
                commitAdults(adultsInput);
                setGenerated(true);
              }}
              className="w-full py-3 rounded-full bg-brand-teal text-white font-bold text-sm hover:bg-brand-teal-light transition inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-brand-gold" /> Generate Plan
            </button>

            <div className="p-4 rounded-2xl bg-brand-cream border border-slate-200/70 space-y-2 text-xs">
              <p className="font-bold uppercase tracking-wider text-brand-teal">
                Indicative Total Estimate*
              </p>
              <p className="text-2xl font-extrabold text-brand-teal-dark">
                {formatINR(estGrandTotal)}
              </p>
              <div className="space-y-1 text-brand-muted pt-1 border-t border-slate-200">
                <div className="flex justify-between">
                  <span>Stay ({rooms} rm × {nights} nt)</span>
                  <span className="font-semibold text-brand-ink">{formatINR(estHotelTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Flights ({adults} pax est.)</span>
                  <span className="font-semibold text-brand-ink">{formatINR(estFlightTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Transfers & experiences</span>
                  <span className="font-semibold text-brand-ink">{formatINR(estActivities)}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() =>
                openEnquiry({
                  enquiryType: "plan_my_trip",
                  destinationId: destination.id,
                  destinationName: destination.name,
                  adults,
                  hotelPreference: recommendedHotel
                    ? `${recommendedHotel.name} (${HOTEL_CATEGORY_META[hotelCat].shortLabel})`
                    : HOTEL_CATEGORY_META[hotelCat].label,
                  flightPreference: recommendedFlight
                    ? `${recommendedFlight.airlineName} (${recommendedFlight.travelClass})`
                    : "Economy Class",
                  specialRequests: `AI Trip Planner draft: ${days}-day ${style} itinerary for ${destination.name}.`,
                  basePackagePriceInr: Math.round(
                    (estHotelTotal + estActivities) / adults
                  ),
                })
              }
              className="w-full py-3 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm hover:bg-brand-gold-light transition"
            >
              Send This Plan as Enquiry
            </button>
          </div>
        </aside>

        {/* Output Itinerary */}
        {generated && (
          <div className="lg:col-span-8 space-y-6">
            {/* Matched Hotel & Flight */}
            <div className="grid sm:grid-cols-2 gap-4">
              {recommendedHotel && (
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 flex gap-4 items-center">
                  <img
                    src={recommendedHotel.imageUrl}
                    alt={recommendedHotel.name}
                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brand-gold-dark flex items-center gap-1">
                      <Building2 className="w-3 h-3" /> Matched Verified Hotel
                    </p>
                    <p className="font-bold text-brand-ink truncate mt-0.5">
                      {recommendedHotel.name}
                    </p>
                    <p className="text-xs text-brand-muted">
                      {HOTEL_CATEGORY_META[recommendedHotel.category].shortLabel} ·{" "}
                      {formatINR(recommendedHotel.approxPriceInr)}/nt*
                    </p>
                  </div>
                </div>
              )}

              {recommendedFlight && (
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 flex flex-col justify-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-gold-dark flex items-center gap-1">
                    <Plane className="w-3 h-3" /> Suggested Flight Option
                  </p>
                  <p className="font-bold text-brand-ink mt-1">
                    {recommendedFlight.airlineName} ({recommendedFlight.departureAirportCode} → {recommendedFlight.arrivalAirportCode})
                  </p>
                  <p className="text-xs text-brand-muted mt-0.5">
                    {recommendedFlight.flightType} · {recommendedFlight.durationText} · Est. {formatINR(recommendedFlight.estimatedReturnInr)}*
                  </p>
                </div>
              )}
            </div>

            {/* Day-by-Day Cards */}
            <div className="space-y-4">
              {itinerary.map((d) => (
                <div
                  key={d.day}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="px-3 py-1 rounded-full bg-brand-teal text-white text-xs font-bold inline-flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5" /> Day {d.day}
                    </span>
                    <h3 className="font-serif text-xl font-bold text-brand-ink">
                      {d.focus}
                    </h3>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-brand-cream">
                      <p className="font-bold text-brand-teal-dark uppercase tracking-wider text-[10px]">
                        Morning
                      </p>
                      <p className="text-brand-ink/85 mt-1 leading-relaxed">
                        {d.morning}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-brand-cream">
                      <p className="font-bold text-brand-teal-dark uppercase tracking-wider text-[10px]">
                        Afternoon
                      </p>
                      <p className="text-brand-ink/85 mt-1 leading-relaxed">
                        {d.afternoon}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-brand-cream">
                      <p className="font-bold text-brand-teal-dark uppercase tracking-wider text-[10px]">
                        Evening
                      </p>
                      <p className="text-brand-ink/85 mt-1 leading-relaxed">
                        {d.evening}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
