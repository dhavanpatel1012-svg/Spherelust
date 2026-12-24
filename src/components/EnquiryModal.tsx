import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Copy,
  Info,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEnquiryModal } from "../context/EnquiryModalContext";
import { useAuth } from "../context/AuthContext";
import { useData, type EnquiryEmailStatus } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import {
  calculateEstimatedTourCost,
  computeNightsBetween,
  formatINR,
} from "../lib/pricing";
import { Enquiry, EnquiryType } from "../types";
import { DEPARTURE_HUBS } from "../lib/urls";

const TYPE_LABELS: Record<EnquiryType, { title: string; subtitle: string }> = {
  enquire_now: {
    title: "Enquire Now",
    subtitle: "Receive a customized proposal from your dedicated travel consultant.",
  },
  callback_request: {
    title: "Request a Callback",
    subtitle: "Tell us when and where you'd like to go — our specialist will call you.",
  },
  plan_my_trip: {
    title: "Plan My Trip",
    subtitle: "Design a bespoke global itinerary tailored to your style and budget.",
  },
  contact: {
    title: "Send an Enquiry",
    subtitle: "Reach the Spherelust concierge team directly.",
  },
};

export const EnquiryModal: React.FC = () => {
  const { isOpen, draft, closeEnquiry } = useEnquiryModal();
  const { user } = useAuth();
  const { destinations, tours, submitEnquiry } = useData();
  const { showToast } = useToast();

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<Enquiry | null>(null);
  const [emailStatus, setEmailStatus] = useState<EnquiryEmailStatus | null>(null);
  const [error, setError] = useState("");

  // Form fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("India");

  const [destinationName, setDestinationName] = useState("Bali");
  const [selectedPackageTitle, setSelectedPackageTitle] = useState("");
  const [departureCity, setDepartureCity] = useState("Mumbai (BOM)");
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [hotelPreference, setHotelPreference] = useState("4-Star Hotels");
  const [flightPreference, setFlightPreference] = useState("Economy Class");
  const [travelBudget, setTravelBudget] = useState("₹1,50,000 – ₹3,00,000");

  const [specialRequests, setSpecialRequests] = useState("");
  const [dietaryPreferences, setDietaryPreferences] = useState("No preference");
  const [otherRequirements, setOtherRequirements] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setSubmitted(null);
    setEmailStatus(null);
    setError("");
    setFullName(user?.fullName || "");
    setEmail(user?.email || "");
    setPhone(user?.phone || "");
    setCountry(user?.country || "India");

    setDestinationName(draft.destinationName || "Bali");
    setSelectedPackageTitle(draft.selectedPackageTitle || "");
    setHotelPreference(draft.hotelPreference || "4-Star Hotels");
    setFlightPreference(draft.flightPreference || "Economy Class");
    setTravelBudget(draft.travelBudget || "₹1,50,000 – ₹3,00,000");
    setAdults(draft.adults || 2);
    setChildren(draft.children || 0);
    setSpecialRequests(draft.specialRequests || "");

    const start = new Date();
    start.setDate(start.getDate() + 45);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    setDepartureDate(draft.departureDate || start.toISOString().slice(0, 10));
    setReturnDate(draft.returnDate || end.toISOString().slice(0, 10));
  }, [isOpen, draft, user]);

  const matchedDestination = useMemo(
    () => destinations.find((d) => d.name === destinationName),
    [destinations, destinationName]
  );

  const destinationTours = useMemo(
    () =>
      matchedDestination
        ? tours.filter((t) => t.destinationId === matchedDestination.id)
        : tours,
    [matchedDestination, tours]
  );

  const matchedTour = useMemo(
    () => tours.find((t) => t.title === selectedPackageTitle),
    [tours, selectedPackageTitle]
  );

  const estimate = useMemo(() => {
    const nights = computeNightsBetween(departureDate, returnDate);
    return calculateEstimatedTourCost({
      adults,
      children,
      nights,
      basePackagePriceInr:
        matchedTour?.pricePerPersonInr || draft.basePackagePriceInr,
      destinationStartingPriceInr: matchedDestination?.startingPriceInr,
      hotelPreference,
      flightPreference,
    });
  }, [
    adults,
    children,
    departureDate,
    returnDate,
    matchedTour,
    matchedDestination,
    draft.basePackagePriceInr,
    hotelPreference,
    flightPreference,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeEnquiry();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeEnquiry]);

  if (!isOpen) return null;

  const enquiryType = draft.enquiryType || "enquire_now";
  const header = TYPE_LABELS[enquiryType] || TYPE_LABELS.enquire_now;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 8) {
      setError("Please enter a valid contact phone number.");
      return;
    }
    if (departureDate && returnDate && new Date(returnDate) < new Date(departureDate)) {
      setError("Return date cannot be earlier than departure date.");
      return;
    }

    setSubmitting(true);
    const {
      enquiry,
      emailStatus: mailStatus,
      error: submitErr,
    } = await submitEnquiry({
      userId: user?.id || null,
      enquiryType,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      country: country.trim() || "India",
      destinationId: matchedDestination?.id,
      destinationName,
      tourPackageId: matchedTour?.id,
      selectedPackageTitle: selectedPackageTitle || "Custom Bespoke Itinerary",
      departureCity,
      departureDate,
      returnDate,
      adults,
      children,
      hotelPreference,
      flightPreference,
      travelBudget,
      specialRequests: specialRequests.trim(),
      dietaryPreferences,
      otherRequirements: otherRequirements.trim(),
      estimatedCostInr: estimate.totalInr,
    });
    setSubmitting(false);

    if (submitErr || !enquiry) {
      setError(submitErr || "Something went wrong while submitting your enquiry.");
      return;
    }

    setSubmitted(enquiry);
    setEmailStatus(mailStatus || null);
    showToast(`Enquiry ${enquiry.enquiryCode} received!`, "success");
  };

  const copyRef = () => {
    if (!submitted) return;
    navigator.clipboard?.writeText(submitted.enquiryCode);
    showToast("Enquiry tracking reference copied!", "info");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Travel Enquiry Gateway"
      className="fixed inset-0 z-[95] bg-brand-teal-dark/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={closeEnquiry}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-float animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="sticky top-0 z-10 bg-brand-teal-dark text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold">
              Spherelust Enquiry Gateway · No Online Payments
            </p>
            <h2 className="font-serif text-2xl sm:text-[26px] font-bold mt-0.5">
              {submitted ? "Enquiry Confirmed" : header.title}
            </h2>
            {!submitted && (
              <p className="text-xs sm:text-sm text-white/75 mt-0.5">
                {header.subtitle}
              </p>
            )}
          </div>
          <button
            onClick={closeEnquiry}
            aria-label="Close enquiry modal"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success View */}
        {submitted ? (
          <div className="p-6 sm:p-10 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="max-w-xl mx-auto">
              <p className="text-base sm:text-lg font-medium text-brand-ink leading-relaxed">
                "Thank you for choosing Spherelust! Your travel enquiry has been
                received successfully. Our travel consultant will contact you
                shortly with a personalized travel proposal."
              </p>
            </div>

            <div className="max-w-lg mx-auto grid sm:grid-cols-2 gap-4 text-left p-5 rounded-2xl bg-brand-cream border border-slate-200/80">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-bold text-brand-muted">
                  Tracking Reference
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-lg font-extrabold text-brand-teal-dark tracking-wide">
                    {submitted.enquiryCode}
                  </span>
                  <button
                    onClick={copyRef}
                    title="Copy reference"
                    className="p-1.5 rounded-lg hover:bg-white text-brand-teal transition"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider font-bold text-brand-muted">
                  Estimated Tour Cost*
                </p>
                <p className="text-lg font-extrabold text-brand-teal-dark mt-1">
                  {formatINR(submitted.estimatedCostInr)}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider font-bold text-brand-muted">
                  Destination & Package
                </p>
                <p className="text-sm font-semibold text-brand-ink mt-0.5">
                  {submitted.destinationName}
                  {submitted.selectedPackageTitle
                    ? ` · ${submitted.selectedPackageTitle}`
                    : ""}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider font-bold text-brand-muted">
                  Email Confirmation
                </p>
                {emailStatus?.customerSent ? (
                  <p className="text-xs text-emerald-700 font-semibold mt-0.5">
                    Confirmation email sent to <strong>{submitted.email}</strong>!
                  </p>
                ) : (
                  <p className="text-xs text-brand-ink/80 mt-0.5">
                    Enquiry saved safely under{" "}
                    <strong>{submitted.enquiryCode}</strong> for{" "}
                    <strong>{submitted.email}</strong>. Our consultant will
                    follow up shortly.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {user && (
                <Link
                  to="/my-enquiries"
                  onClick={closeEnquiry}
                  className="px-6 py-3 rounded-full bg-brand-teal text-white text-sm font-bold hover:bg-brand-teal-light transition"
                >
                  Track in My Enquiries
                </Link>
              )}
              <button
                onClick={closeEnquiry}
                className="px-6 py-3 rounded-full bg-brand-gold text-brand-teal-dark text-sm font-bold hover:bg-brand-gold-light transition"
              >
                Continue Exploring
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-7">
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
                {error}
              </div>
            )}

            {/* Personal Information */}
            <fieldset className="space-y-4">
              <legend className="text-xs font-bold uppercase tracking-[0.18em] text-brand-teal border-b border-slate-200 pb-2 w-full">
                1. Personal Information
              </legend>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Aarav Mehta"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Country
                  </label>
                  <input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="India"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                  />
                </div>
              </div>
            </fieldset>

            {/* Travel Information */}
            <fieldset className="space-y-4">
              <legend className="text-xs font-bold uppercase tracking-[0.18em] text-brand-teal border-b border-slate-200 pb-2 w-full">
                2. Travel Information
              </legend>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Destination *
                  </label>
                  <select
                    value={destinationName}
                    onChange={(e) => {
                      setDestinationName(e.target.value);
                      setSelectedPackageTitle("");
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-brand-teal"
                  >
                    {destinations.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name} ({d.countryName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Selected Package
                  </label>
                  <select
                    value={selectedPackageTitle}
                    onChange={(e) => setSelectedPackageTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-brand-teal"
                  >
                    <option value="">Custom Bespoke Itinerary</option>
                    {destinationTours.map((t) => (
                      <option key={t.id} value={t.title}>
                        {t.title} ({t.durationDays}D)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Departure City *
                  </label>
                  <select
                    value={departureCity}
                    onChange={(e) => setDepartureCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-brand-teal"
                  >
                    {DEPARTURE_HUBS.map((h) => (
                      <option key={h.code} value={`${h.city} (${h.code})`}>
                        {h.city} ({h.code})
                      </option>
                    ))}
                    <option value="Other International City">
                      Other International City
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Departure Date
                  </label>
                  <input
                    type="date"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Return Date
                  </label>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                      Adults *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={adults === 0 ? "" : adults}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === "") {
                          setAdults(0);
                          return;
                        }
                        const n = parseInt(raw, 10);
                        if (!Number.isNaN(n)) setAdults(Math.min(20, n));
                      }}
                      onBlur={() => setAdults((a) => Math.max(1, a || 1))}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                      Children
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={12}
                      value={children}
                      onChange={(e) =>
                        setChildren(Math.max(0, Number(e.target.value)))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Hotel Preference
                  </label>
                  <select
                    value={hotelPreference}
                    onChange={(e) => setHotelPreference(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-brand-teal"
                  >
                    <option value="Budget Hotels">Budget Hotels</option>
                    <option value="3-Star Hotels">3-Star Hotels</option>
                    <option value="4-Star Hotels">4-Star Hotels</option>
                    <option value="5-Star Hotels">5-Star Hotels</option>
                    <option value="Luxury Resorts">Luxury Resorts</option>
                    {draft.hotelPreference &&
                      ![
                        "Budget Hotels",
                        "3-Star Hotels",
                        "4-Star Hotels",
                        "5-Star Hotels",
                        "Luxury Resorts",
                      ].includes(draft.hotelPreference) && (
                        <option value={draft.hotelPreference}>
                          {draft.hotelPreference}
                        </option>
                      )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Flight Preference
                  </label>
                  <select
                    value={flightPreference}
                    onChange={(e) => setFlightPreference(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-brand-teal"
                  >
                    <option value="Economy Class">Economy Class</option>
                    <option value="Premium Economy">Premium Economy</option>
                    <option value="Business Class">Business Class</option>
                    <option value="First Class">First Class</option>
                    <option value="No Flight Needed (Land Only)">
                      No Flight Needed (Land Only)
                    </option>
                    {draft.flightPreference &&
                      ![
                        "Economy Class",
                        "Premium Economy",
                        "Business Class",
                        "First Class",
                        "No Flight Needed (Land Only)",
                      ].includes(draft.flightPreference) && (
                        <option value={draft.flightPreference}>
                          {draft.flightPreference}
                        </option>
                      )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Travel Budget (Total)
                  </label>
                  <select
                    value={travelBudget}
                    onChange={(e) => setTravelBudget(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-brand-teal"
                  >
                    <option value="Under ₹1,50,000">Under ₹1,50,000</option>
                    <option value="₹1,50,000 – ₹3,00,000">
                      ₹1,50,000 – ₹3,00,000
                    </option>
                    <option value="₹3,00,000 – ₹5,00,000">
                      ₹3,00,000 – ₹5,00,000
                    </option>
                    <option value="₹5,00,000 – ₹10,00,000">
                      ₹5,00,000 – ₹10,00,000
                    </option>
                    <option value="₹10,00,000+ Ultra-Luxury">
                      ₹10,00,000+ Ultra-Luxury
                    </option>
                  </select>
                </div>
              </div>
            </fieldset>

            {/* Additional Information */}
            <fieldset className="space-y-4">
              <legend className="text-xs font-bold uppercase tracking-[0.18em] text-brand-teal border-b border-slate-200 pb-2 w-full">
                3. Additional Information
              </legend>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Dietary Preferences
                  </label>
                  <select
                    value={dietaryPreferences}
                    onChange={(e) => setDietaryPreferences(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-brand-teal"
                  >
                    <option value="No preference">No preference</option>
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Jain">Jain</option>
                    <option value="Vegan">Vegan</option>
                    <option value="Halal">Halal</option>
                    <option value="Gluten-free">Gluten-free</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Other Requirements
                  </label>
                  <input
                    value={otherRequirements}
                    onChange={(e) => setOtherRequirements(e.target.value)}
                    placeholder="e.g., Wheelchair access, visa guidance, child seat"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                    Special Requests / Occasion Notes
                  </label>
                  <textarea
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Honeymoon surprises, preferred areas, specific tours or excursions..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                  />
                </div>
              </div>
            </fieldset>

            {/* Live Cost Estimate Summary */}
            <div className="rounded-2xl bg-brand-teal-soft/70 border border-brand-teal/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">
                  Live Estimated Tour Cost (Indicative)
                </p>
                <p className="text-2xl font-extrabold text-brand-teal-dark mt-0.5">
                  {formatINR(estimate.totalInr)}
                </p>
                <p className="text-[11px] text-brand-muted mt-1 flex items-center gap-1">
                  <Info className="w-3 h-3 shrink-0" />
                  Includes approx. package/stay ({formatINR(estimate.breakdown.packageOrStay)}),
                  flights ({formatINR(estimate.breakdown.flightsEstimate)}) & 5% taxes/concierge.
                </p>
              </div>
              <div className="flex flex-col items-stretch sm:items-end gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm hover:bg-brand-gold-light transition disabled:opacity-60 whitespace-nowrap"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? "Submitting Enquiry..." : "Submit Travel Enquiry"}
                </button>
                <span className="inline-flex items-center justify-center sm:justify-end gap-1 text-[11px] text-brand-teal-dark/75 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" /> No payment required today
                </span>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
