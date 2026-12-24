import React from "react";
import { ArrowRight, Clock, ExternalLink, PlaneTakeoff, Search } from "lucide-react";
import { FlightOption } from "../types";
import { formatINR } from "../lib/pricing";
import { AirlineBadge } from "./AirlineBadge";
import { buildGoogleFlightsUrl, buildSkyscannerUrl } from "../lib/urls";

interface FlightCardProps {
  flight: FlightOption;
  overrideFromCode?: string;
  overrideFromCity?: string;
  onEnquireFlight: (flight: FlightOption) => void;
}

export const FlightCard: React.FC<FlightCardProps> = ({
  flight,
  overrideFromCode,
  overrideFromCity,
  onEnquireFlight,
}) => {
  const fromCode = overrideFromCode || flight.departureAirportCode;
  const fromCity = overrideFromCity || flight.departureCity;
  const gfUrl = overrideFromCode
    ? buildGoogleFlightsUrl(fromCode, flight.arrivalAirportCode, flight.arrivalCity)
    : flight.googleFlightsUrl;
  const skyUrl = overrideFromCode
    ? buildSkyscannerUrl(fromCode, flight.arrivalAirportCode)
    : flight.skyscannerUrl;

  return (
    <article className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-soft transition-all flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <AirlineBadge
            airlineCode={flight.airlineCode}
            airlineName={flight.airlineName}
          />
          <div>
            <h3 className="font-bold text-brand-ink text-base leading-tight">
              {flight.airlineName}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  flight.flightType === "Direct"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {flight.flightType}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-brand-teal-soft text-brand-teal-dark">
                {flight.travelClass}
              </span>
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
            Est. Return Fare*
          </p>
          <p className="text-xl font-extrabold text-brand-teal-dark">
            {formatINR(flight.estimatedReturnInr)}
          </p>
          <p className="text-[10px] text-amber-700 font-medium">
            Sample estimate
          </p>
        </div>
      </div>

      {/* Route Diagram */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-brand-cream border border-slate-200/60">
        <div>
          <p className="text-lg font-extrabold text-brand-ink tracking-tight">
            {fromCode}
          </p>
          <p className="text-xs text-brand-muted">{fromCity}</p>
        </div>

        <div className="flex-1 flex flex-col items-center px-2">
          <span className="text-[11px] font-semibold text-brand-teal flex items-center gap-1">
            <Clock className="w-3 h-3" /> {flight.durationText}
          </span>
          <div className="w-full flex items-center gap-1 my-1">
            <div className="h-[1.5px] flex-1 bg-slate-300" />
            <PlaneTakeoff className="w-3.5 h-3.5 text-brand-gold-dark" />
            <div className="h-[1.5px] flex-1 bg-slate-300" />
          </div>
          <span className="text-[10px] text-brand-muted text-center">
            {flight.stopsSummary}
          </span>
        </div>

        <div className="text-right">
          <p className="text-lg font-extrabold text-brand-ink tracking-tight">
            {flight.arrivalAirportCode}
          </p>
          <p className="text-xs text-brand-muted">{flight.arrivalCity}</p>
        </div>
      </div>

      {/* External Flight Search & Booking Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <a
          href={gfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-slate-200 text-xs font-semibold text-brand-ink hover:border-brand-teal hover:text-brand-teal transition"
        >
          <Search className="w-3.5 h-3.5" /> Google Flights
        </a>
        <a
          href={skyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-slate-200 text-xs font-semibold text-brand-ink hover:border-brand-teal hover:text-brand-teal transition"
        >
          <ExternalLink className="w-3.5 h-3.5" /> Skyscanner
        </a>
        <a
          href={flight.bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-brand-teal text-white text-xs font-bold hover:bg-brand-teal-light transition"
        >
          Airline Site <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>

      <button
        onClick={() => onEnquireFlight(flight)}
        className="w-full py-2 rounded-full bg-brand-gold/15 text-brand-teal-dark hover:bg-brand-gold hover:text-brand-teal-dark text-xs font-bold transition"
      >
        Include This Flight Preference in My Enquiry
      </button>
    </article>
  );
};
