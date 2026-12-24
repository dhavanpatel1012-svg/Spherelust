import React from "react";

interface BrandLogoProps {
  variant?: "dark" | "light";
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = "dark" }) => {
  const isLight = variant === "light";
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="36"
        height="36"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <circle
          cx="20"
          cy="20"
          r="17"
          stroke={isLight ? "#FFFFFF" : "#0B4B5C"}
          strokeWidth="1.8"
        />
        <ellipse
          cx="20"
          cy="20"
          rx="8"
          ry="17"
          stroke="#C9A452"
          strokeWidth="1.5"
        />
        <path
          d="M3.5 20H36.5"
          stroke={isLight ? "rgba(255,255,255,0.65)" : "#0B4B5C"}
          strokeWidth="1.3"
        />
        <path
          d="M7 12.5C11 14.5 15.5 15.5 20 15.5C24.5 15.5 29 14.5 33 12.5"
          stroke={isLight ? "rgba(255,255,255,0.5)" : "rgba(11,75,92,0.5)"}
          strokeWidth="1.2"
        />
        <path
          d="M7 27.5C11 25.5 15.5 24.5 20 24.5C24.5 24.5 29 25.5 33 27.5"
          stroke={isLight ? "rgba(255,255,255,0.5)" : "rgba(11,75,92,0.5)"}
          strokeWidth="1.2"
        />
        <circle cx="28" cy="11.5" r="2.2" fill="#C9A452" />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif text-lg sm:text-[19px] font-bold tracking-[0.14em] ${
            isLight ? "text-white" : "text-brand-teal-dark"
          }`}
        >
          SPHERE<span className="text-brand-gold">LUST</span>
        </span>
        <span
          className={`text-[9px] font-semibold uppercase tracking-[0.28em] mt-0.5 ${
            isLight ? "text-white/65" : "text-brand-muted"
          }`}
        >
          Global Journeys
        </span>
      </div>
    </div>
  );
};
