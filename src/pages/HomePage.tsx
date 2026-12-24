import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { useData } from "../context/DataContext";
import { useEnquiryModal } from "../context/EnquiryModalContext";
import { formatINR } from "../lib/pricing";
import { TourCard } from "../components/TourCard";
import { HotelCard } from "../components/HotelCard";
import { HotelDetailModal } from "../components/HotelDetailModal";
import { Hotel } from "../types";

export const HomePage: React.FC = () => {
  const { destinations, tours, hotels, flights, loadingCatalog, catalogError } = useData();
  const { openEnquiry } = useEnquiryModal();
  const [slideIdx, setSlideIdx] = useState(0);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  const heroSlides = destinations.slice(0, 4);
  const activeSlide = heroSlides[slideIdx % Math.max(1, heroSlides.length)];

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((i) => (i + 1) % heroSlides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  if (loadingCatalog || !activeSlide) {
    return (
      <div className="min-h-[75vh] bg-brand-teal-dark text-white flex flex-col items-center justify-center gap-3 px-4 text-center">
        {catalogError ? (
          <>
            <p className="text-lg font-bold text-brand-gold">Unable to load Supabase catalog</p>
            <p className="text-sm text-white/80 max-w-md">{catalogError}</p>
          </>
        ) : (
          <>
            <div className="w-10 h-10 rounded-full border-2 border-brand-gold border-t-transparent animate-spin" />
            <p className="text-sm text-white/80 font-medium">Loading destinations from Supabase...</p>
          </>
        )}
      </div>
    );
  }

  const featuredCards = heroSlides.slice(0, 3).map((d) => ({
    title: d.tagline.split(",")[0] || d.name,
    slug: d.slug,
    image: d.galleryImages[1] || d.heroImage,
  }));

  const showcaseHotels = hotels.filter((h) => h.category === "luxury-resort").slice(0, 3);
  const featuredTours = tours.filter((t) => t.isFeatured).slice(0, 3);

  const prevSlide = () =>
    setSlideIdx((i) => (i - 1 + heroSlides.length) % heroSlides.length);
  const nextSlide = () => setSlideIdx((i) => (i + 1) % heroSlides.length);

  return (
    <div className="bg-brand-cream">
      {/* =================================================================== */}
      {/* HERO — Faithful coastal-editorial adaptation of the uploaded design */}
      {/* =================================================================== */}
      <section className="relative bg-brand-teal-dark text-white overflow-hidden">
        {/* Background photography with crossfade feel */}
        <img
          key={activeSlide.id}
          src={activeSlide.heroImage}
          alt={activeSlide.name}
          className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700"
        />
        <div className="absolute inset-0 hero-overlay" />
        <div className="absolute inset-x-0 bottom-0 h-32 hero-bottom-fade" />

        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 pb-14 lg:pb-16">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center min-h-[460px] lg:min-h-[520px]">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 animate-fade-up">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-[2px] bg-brand-gold rounded-full" />
                <span className="text-xs sm:text-sm font-medium tracking-wider text-white/90 uppercase">
                  Curated Global Journeys · {activeSlide.region}
                </span>
              </div>

              <h1 className="font-sans leading-[0.98] tracking-tight">
                <span className="block text-4xl sm:text-5xl font-light text-white/95">
                  Hello
                </span>
                <span className="block text-5xl sm:text-6xl xl:text-[72px] font-extrabold uppercase tracking-[0.02em] mt-1">
                  {activeSlide.name}
                </span>
              </h1>

              <p className="mt-5 text-sm sm:text-base text-white/85 max-w-lg leading-relaxed">
                {activeSlide.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  onClick={() =>
                    openEnquiry({
                      enquiryType: "plan_my_trip",
                      destinationId: activeSlide.id,
                      destinationName: activeSlide.name,
                      basePackagePriceInr: activeSlide.startingPriceInr,
                    })
                  }
                  className="px-7 py-3.5 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm hover:bg-brand-gold-light transition shadow-float"
                >
                  Plan My Trip
                </button>
                <Link
                  to={`/destinations/${activeSlide.slug}`}
                  className="px-7 py-3.5 rounded-full border border-white/60 bg-white/10 backdrop-blur-sm text-white font-semibold text-sm hover:bg-white/20 transition"
                >
                  Explore {activeSlide.name}
                </Link>
              </div>
            </div>

            {/* Right Floating Preview Cards + Controls */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {featuredCards.map((card) => (
                  <Link
                    key={card.slug}
                    to={`/destinations/${card.slug}`}
                    className="group relative h-64 sm:h-72 rounded-2xl overflow-hidden shadow-float border border-white/20 block"
                  >
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <span className="block w-6 h-[2px] bg-brand-gold mb-2" />
                      <p className="text-sm font-bold text-white leading-snug">
                        {card.title}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Carousel Navigation Bar matching uploaded design */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    onClick={prevSlide}
                    aria-label="Previous destination slide"
                    className="w-10 h-10 rounded-full border border-white/50 bg-white/5 hover:bg-white/20 text-white flex items-center justify-center transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={nextSlide}
                    aria-label="Next destination slide"
                    className="w-10 h-10 rounded-full border border-white/50 bg-white/5 hover:bg-white/20 text-white flex items-center justify-center transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 h-[2px] bg-white/25 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-gold transition-all duration-500"
                    style={{
                      width: `${((slideIdx + 1) / heroSlides.length) * 100}%`,
                    }}
                  />
                </div>

                <div className="shrink-0 font-sans tracking-tight">
                  <span className="text-2xl sm:text-3xl font-extrabold text-white">
                    0{slideIdx + 1}
                  </span>
                  <span className="text-sm text-white/60 font-semibold ml-1">
                    /0{heroSlides.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* DEEP OCEAN TEAL SHOWCASE STRIP — Mirrors lower band of design       */}
      {/* =================================================================== */}
      <section className="bg-brand-teal text-white border-t border-white/10">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Left Image + Glass Feature Box */}
            <div className="lg:col-span-7 grid sm:grid-cols-12 gap-5 items-stretch">
              <div className="sm:col-span-5 rounded-2xl overflow-hidden shadow-float min-h-[200px]">
                <img
                  src={activeSlide.galleryImages[1] || activeSlide.heroImage}
                  alt={`${activeSlide.name} highlight`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 rounded-2xl border border-white/20 bg-brand-teal-dark/35 backdrop-blur-sm p-6 flex flex-col justify-center gap-4">
                <div>
                  <h3 className="text-sm font-bold text-brand-gold-light">
                    Verified Global Hotels (40+)
                  </h3>
                  <p className="text-xs text-white/80 mt-1 leading-relaxed">
                    Minimum 5 real properties per destination across Budget,
                    3-Star, 4-Star, 5-Star & Luxury Resorts.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-brand-gold-light">
                    Transparent Flight Discovery
                  </h3>
                  <p className="text-xs text-white/80 mt-1 leading-relaxed">
                    Compare major international airlines with direct Google
                    Flights & Skyscanner search links.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-brand-gold-light">
                    Personalized Enquiry Concierge
                  </h3>
                  <p className="text-xs text-white/80 mt-1 leading-relaxed">
                    No online payment traps. Receive a human-crafted proposal
                    and track every update in My Enquiries.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Destination Pills */}
            <div className="lg:col-span-5 lg:pl-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-gold">
                Where We Serve
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight mt-2">
                Curated escapes across 8 iconic global destinations
              </h2>
              <p className="text-sm text-white/80 mt-3 leading-relaxed">
                Select a destination to explore handpicked stays, flight
                options, and bespoke tour itineraries.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {destinations.map((d) => (
                  <Link
                    key={d.id}
                    to={`/destinations/${d.slug}`}
                    className="px-4 py-1.5 rounded-full border border-white/35 bg-white/5 hover:bg-brand-gold hover:border-brand-gold hover:text-brand-teal-dark text-xs font-semibold transition"
                  >
                    {d.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* QUICK STATS & TRUST BAR                                             */}
      {/* =================================================================== */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white rounded-2xl shadow-card border border-slate-100 p-5 sm:p-6">
          {[
            { icon: Compass, val: `${destinations.length}`, label: "Iconic Destinations" },
            { icon: Building2, val: `${hotels.length}+`, label: "Verified Real Hotels" },
            { icon: Plane, val: `${flights.length}+`, label: "Flight Route Options" },
            { icon: ShieldCheck, val: "Zero Fees", label: "Enquiry-Only Platform" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-brand-teal-soft text-brand-teal flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-extrabold text-brand-teal-dark leading-none">
                  {item.val}
                </p>
                <p className="text-xs text-brand-muted font-medium mt-1">
                  {item.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* SIGNATURE DESTINATIONS GRID                                         */}
      {/* =================================================================== */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
              Global Collection
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-brand-ink mt-1">
              Explore Our Destinations
            </h2>
          </div>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-teal hover:text-brand-gold-dark transition"
          >
            View all 8 destinations <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {destinations.map((dest) => (
            <Link
              key={dest.id}
              to={`/destinations/${dest.slug}`}
              className="group relative h-80 rounded-2.5xl overflow-hidden shadow-sm hover:shadow-card transition-all duration-300 block"
            >
              <img
                src={dest.heroImage}
                alt={dest.name}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-teal-dark/90 via-brand-teal-dark/20 to-transparent" />
              <div className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur text-white text-xs font-bold inline-flex items-center gap-1">
                <Star className="w-3 h-3 fill-brand-gold text-brand-gold" />
                {dest.rating.toFixed(1)}
              </div>
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold-light">
                  {dest.countryName} · {dest.idealDuration}
                </p>
                <h3 className="font-serif text-2xl font-bold mt-0.5">
                  {dest.name}
                </h3>
                <p className="text-xs text-white/80 mt-1 flex items-center justify-between">
                  <span>From {formatINR(dest.startingPriceInr)}*</span>
                  <span className="inline-flex items-center gap-1 font-semibold group-hover:text-brand-gold transition">
                    Explore <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* FEATURED TOUR PACKAGES                                              */}
      {/* =================================================================== */}
      <section className="bg-white border-y border-slate-200/70 py-16 sm:py-20">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
                Bespoke Itineraries
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-brand-ink mt-1">
                Featured Tour Packages
              </h2>
            </div>
            <Link
              to="/tours"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-teal hover:text-brand-gold-dark transition"
            >
              Browse all {tours.length} tours <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* VERIFIED LUXURY HOTELS PREVIEW                                      */}
      {/* =================================================================== */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
              5 Verified Stays Per Destination
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-brand-ink mt-1">
              Signature Hotels & Resorts
            </h2>
            <p className="text-sm text-brand-muted mt-1.5 max-w-xl">
              From smart budget retreats to official Parisian Palace properties
              and overwater Maldivian resorts — every property is real and
              linked directly to its official website.
            </p>
          </div>
          <Link
            to="/hotels"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-teal hover:text-brand-gold-dark transition"
          >
            Explore all {hotels.length} hotels <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {showcaseHotels.map((hotel) => (
            <HotelCard
              key={hotel.id}
              hotel={hotel}
              onViewDetails={setSelectedHotel}
              onEnquireHotel={(h) =>
                openEnquiry({
                  enquiryType: "enquire_now",
                  destinationId: h.destinationId,
                  destinationName: h.destinationName,
                  hotelPreference: `${h.name} (${h.category})`,
                })
              }
            />
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* AI TRIP PLANNER & ENQUIRY GATEWAY CTA                               */}
      {/* =================================================================== */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative rounded-3xl overflow-hidden bg-brand-teal-dark text-white p-8 sm:p-12 lg:p-16 shadow-float">
          <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-gold/20 border border-brand-gold/40 text-brand-gold-light text-xs font-bold uppercase tracking-wider mb-4">
                <Sparkles className="w-3.5 h-3.5" /> Interactive Itinerary Builder
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
                Not sure where to begin? Let our AI Trip Planner draft your journey.
              </h2>
              <p className="text-sm sm:text-base text-white/80 mt-4 leading-relaxed max-w-xl">
                Choose your destination, duration, budget tier, and travel style
                to generate a tailored day-by-day plan with matched real hotels
                and flight options — then send it straight to our consultants.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/ai-planner"
                  className="px-7 py-3.5 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm hover:bg-brand-gold-light transition inline-flex items-center gap-2"
                >
                  Launch AI Trip Planner <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => openEnquiry({ enquiryType: "callback_request" })}
                  className="px-7 py-3.5 rounded-full border border-white/40 text-white font-semibold text-sm hover:bg-white/15 transition"
                >
                  Request a Callback
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-3">
              {[
                { step: "01", title: "Discover", desc: "Explore destinations, real hotels & indicative flight options." },
                { step: "02", title: "Enquire", desc: "Submit your preferences — zero online payment required." },
                { step: "03", title: "Personalize", desc: "Receive a bespoke proposal from your Spherelust consultant." },
              ].map((s) => (
                <div
                  key={s.step}
                  className="flex items-start gap-4 p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm"
                >
                  <span className="font-serif text-2xl font-bold text-brand-gold">
                    {s.step}
                  </span>
                  <div>
                    <h3 className="font-bold text-sm">{s.title}</h3>
                    <p className="text-xs text-white/75 mt-0.5">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <HotelDetailModal
        hotel={selectedHotel}
        onClose={() => setSelectedHotel(null)}
        onEnquireHotel={(h) =>
          openEnquiry({
            enquiryType: "enquire_now",
            destinationId: h.destinationId,
            destinationName: h.destinationName,
            hotelPreference: `${h.name} (${h.category})`,
          })
        }
      />
    </div>
  );
};
