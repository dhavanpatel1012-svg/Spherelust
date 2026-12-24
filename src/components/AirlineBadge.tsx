import React from "react";
import { Plane } from "lucide-react";

const AIRLINE_STYLES: Record<
  string,
  { bg: string; text: string; accent: string; short: string }
> = {
  AI: { bg: "bg-[#8B1A2B]", text: "text-white", accent: "text-[#F2C14E]", short: "AI" },
  EK: { bg: "bg-[#C8102E]", text: "text-white", accent: "text-white", short: "EK" },
  QR: { bg: "bg-[#5C0632]", text: "text-white", accent: "text-[#D9B8C4]", short: "QR" },
  EY: { bg: "bg-[#3B2F20]", text: "text-[#E6C97A]", accent: "text-white", short: "EY" },
  SQ: { bg: "bg-[#002663]", text: "text-white", accent: "text-[#F4B41A]", short: "SQ" },
  LH: { bg: "bg-[#05164D]", text: "text-white", accent: "text-[#F9BA00]", short: "LH" },
  BA: { bg: "bg-[#075AAA]", text: "text-white", accent: "text-[#EB2226]", short: "BA" },
  JL: { bg: "bg-[#FFFFFF] border border-slate-200", text: "text-[#CC0000]", accent: "text-[#CC0000]", short: "JL" },
  "6E": { bg: "bg-[#001B94]", text: "text-white", accent: "text-sky-300", short: "6E" },
};

interface AirlineBadgeProps {
  airlineCode: string;
  airlineName: string;
  size?: "sm" | "md";
}

export const AirlineBadge: React.FC<AirlineBadgeProps> = ({
  airlineCode,
  airlineName,
  size = "md",
}) => {
  const style = AIRLINE_STYLES[airlineCode] || {
    bg: "bg-brand-teal",
    text: "text-white",
    accent: "text-brand-gold",
    short: airlineCode.slice(0, 2).toUpperCase(),
  };

  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl font-bold tracking-tight shrink-0 shadow-sm ${
        size === "sm" ? "w-9 h-9 text-xs" : "w-12 h-12 text-sm"
      } ${style.bg} ${style.text}`}
      title={`${airlineName} (${airlineCode})`}
      aria-label={`${airlineName} logo badge`}
    >
      <div className="flex flex-col items-center leading-none">
        <span>{style.short}</span>
        <Plane className={`w-2.5 h-2.5 mt-0.5 ${style.accent}`} />
      </div>
    </div>
  );
};
