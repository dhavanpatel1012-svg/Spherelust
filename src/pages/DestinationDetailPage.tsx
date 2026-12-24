import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Heart,
  MapPin,
  Plane,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useEnquiryModal } from "../context/EnquiryModalContext";
import { useToast } from "../context/ToastContext";
import { Hotel, HotelCategory } from "../types";
import { formatINR, HOTEL_CATEGORY_META } from "../lib/pricing";
import { HotelCard } from "../components/HotelCard";
import { HotelDetailModal } from "../components/HotelDetailModal";
import { FlightCard } from "../components/FlightCard";
import { TourCard } from "../components/TourCard";

export const DestinationDetailPage: React.FC = () => {
  const { slug } = useParams();
  const {
    destinations,
    countries,
    hotels,
    flights,
    tours,
    savedDestinationIds,
    toggleSaveDestination,
  } = useData();
  const { user } = useAuth();
  const { openEnquiry } = useEnquiryModal();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [hotelTab, setHotelTab] = useState<"all" | HotelCategory>("all");
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  const destination = destinations.find((d) => d.slug === slug);
  if (!destination) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-brand-ink">Destination not found</h1>
        <Link
          to="/destinations"
          className="mt-4 inline-block px-6 py-2.5 rounded-full bg-brand-teal text-white text-sm font-bold"
        >
          Browse Destinations
        </Link>
      </div>
    );
  }

  const country = countries.find((c) => c.id === destination.countryId);
  const destHotels = hotels.filter((h) => h.destinationId === destination.id);
  const filteredHotels =
    hotelTab === "all"
      ? destHotels
      : destHotels.filter((h) => h.category === hotelTab);
  const destFlights = flights.filter((f) => f.destinationId === destination.id);
  const destTours = tours.filter((t) => t.destinationId === destination.id);
  const isSaved = savedDestinationIds.includes(destination.id);

  const handleSave = async () => {
    if (!user) {
      showToast("Sign in to save destinations.", "info");
      navigate("/login");
      return;
    }
    const added = await toggleSaveDestination(destination.id);
    showToast(
      added
        ? `${destination.name} saved to My Account.`
        : `${destination.name} removed from saved list.`,
      "success"
    );
  };

  return (
    <div className="bg-brand-cream min-h-screen">
      {/* Hero */}
      <section className="relative h-[420px] sm:h-[480px] text-white overflow-hidden">
        <img
          src={destination.heroImage}
          alt={destination.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 hero-overlay" />
        <div className="relative max-w-[1380px] mx-auto h-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col justify-between">
          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/90 hover:text-brand-gold transition w-fit"
          >
            <ArrowLeft className="w-4 h-4" /> All Destinations
          </Link>

          <div className="max-w-2xl pb-4">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold">
              {destination.region} · {destination.countryName}
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl font-bold mt-1">
              {destination.name}
            </h1>
            <p className="text-sm sm:text-base text-white/90 mt-3 leading-relaxed">
              {destination.description}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={() =>
                  openEnquiry({
                    enquiryType: "plan_my_trip",
                    destinationId: destination.id,
                    destinationName: destination.name,
                    basePackagePriceInr: destination.startingPriceInr,
                  })
                }
                className="px-6 py-3 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm hover:bg-brand-gold-light transition"
              >
                Plan My {destination.name} Trip
              </button>
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/50 bg-white/10 backdrop-blur-sm text-white text-sm font-semibold hover:bg-white/20 transition"
              >
                <Heart
                  className={`w-4 h-4 ${isSaved ? "fill-rose-400 text-rose-400" : ""}`}
                />
                {isSaved ? "Saved" : "Save Destination"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Info Bar */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-5 grid grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-brand-muted flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-brand-teal" /> Best Season
            </p>
            <p className="font-bold text-brand-ink mt-1">{destination.bestTime}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-brand-muted flex items-center gap-1">
              <Plane className="w-3.5 h-3.5 text-brand-teal" /> Gateway Airport
            </p>
            <p className="font-bold text-brand-ink mt-1">
              {destination.airportName} ({destination.airportCode})
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-brand-muted flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-brand-gold" /> Traveler Rating
            </p>
            <p className="font-bold text-brand-ink mt-1">
              {destination.rating.toFixed(1)} / 5.0 · Ideal {destination.idealDuration}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-brand-muted flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Indicative From
            </p>
            <p className="font-extrabold text-brand-teal-dark mt-1">
              {formatINR(destination.startingPriceInr)}* / person
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        {/* Attractions & Visa */}
        <section className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80">
            <h2 className="font-serif text-2xl font-bold text-brand-ink mb-4">
              Top Attractions & Experiences
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {destination.attractions.map((a) => (
                <div
                  key={a}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-brand-cream text-sm font-medium text-brand-ink"
                >
                  <MapPin className="w-4 h-4 text-brand-gold-dark shrink-0" />
                  <span>{a}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-brand-teal-dark text-white rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold">
                Entry & Currency
              </p>
              <h3 className="font-serif text-xl font-bold mt-1">
                {country?.name} Essentials
              </h3>
              <p className="text-sm text-white/80 mt-3 leading-relaxed">
                {country?.visaInfo}
              </p>
              <p className="text-xs text-brand-gold-light mt-3 font-semibold">
                Local currency: {country?.currencyCode}
              </p>
            </div>
            <button
              onClick={() =>
                openEnquiry({
                  enquiryType: "callback_request",
                  destinationId: destination.id,
                  destinationName: destination.name,
                })
              }
              className="mt-6 w-full py-2.5 rounded-full bg-brand-gold text-brand-teal-dark text-xs font-bold hover:bg-brand-gold-light transition"
            >
              Ask a Visa & Travel Specialist
            </button>
          </div>
        </section>

        {/* Tour Packages */}
        <section>
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
              Enquiry-Ready Itineraries
            </p>
            <h2 className="font-serif text-3xl font-bold text-brand-ink mt-1">
              {destination.name} Tour Packages
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {destTours.map((t) => (
              <TourCard key={t.id} tour={t} />
            ))}
          </div>
        </section>

        {/* Hotels (All 5 Real Properties!) */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
                {destHotels.length} Real Verified Stays
              </p>
              <h2 className="font-serif text-3xl font-bold text-brand-ink mt-1">
                Where to Stay in {destination.name}
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setHotelTab("all")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  hotelTab === "all"
                    ? "bg-brand-teal text-white"
                    : "bg-white border border-slate-200 text-brand-ink hover:border-brand-teal"
                }`}
              >
                All ({destHotels.length})
              </button>
              {(Object.keys(HOTEL_CATEGORY_META) as HotelCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setHotelTab(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    hotelTab === cat
                      ? "bg-brand-teal text-white"
                      : "bg-white border border-slate-200 text-brand-ink hover:border-brand-teal"
                  }`}
                >
                  {HOTEL_CATEGORY_META[cat].shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHotels.map((hotel) => (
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
        </section>

        {/* Flights */}
        <section>
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
              Indicative Return Options
            </p>
            <h2 className="font-serif text-3xl font-bold text-brand-ink mt-1">
              Flights to {destination.name} ({destination.airportCode})
            </h2>
            <p className="text-xs text-brand-muted mt-1">
              Sample return estimates in INR — live fares vary by date and availability. Compare live schedules via Google Flights or Skyscanner links below.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {destFlights.map((flight) => (
              <FlightCard
                key={flight.id}
                flight={flight}
                onEnquireFlight={(f) =>
                  openEnquiry({
                    enquiryType: "enquire_now",
                    destinationId: f.destinationId,
                    destinationName: f.destinationName,
                    flightPreference: `${f.airlineName} (${f.departureAirportCode}-${f.arrivalAirportCode}, ${f.travelClass})`,
                  })
                }
              />
            ))}
          </div>
        </section>
      </div>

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
