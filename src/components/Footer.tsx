import React from "react";
import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ADMIN_CONTACT_EMAIL, SUPPORT_WHATSAPP } from "../lib/supabase";
import { useEnquiryModal } from "../context/EnquiryModalContext";

export const Footer: React.FC = () => {
  const { openEnquiry } = useEnquiryModal();

  return (
    <footer className="bg-brand-teal-dark text-white">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <BrandLogo variant="light" />
            <p className="mt-4 text-sm text-white/75 leading-relaxed">
              Curated global travel discovery paired with human-crafted,
              enquiry-based itineraries. Verified hotels, transparent flight
              guidance, and dedicated concierge planning worldwide.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-brand-gold-light">
              <ShieldCheck className="w-3.5 h-3.5" />
              Enquiry-only · Zero online payment risk
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-brand-gold mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/destinations" className="hover:text-white transition">
                  Global Destinations
                </Link>
              </li>
              <li>
                <Link to="/tours" className="hover:text-white transition">
                  Signature Tour Packages
                </Link>
              </li>
              <li>
                <Link to="/hotels" className="hover:text-white transition">
                  Verified Hotels (40+)
                </Link>
              </li>
              <li>
                <Link to="/flights" className="hover:text-white transition">
                  Flight Options & Search
                </Link>
              </li>
              <li>
                <Link to="/ai-planner" className="hover:text-white transition">
                  AI Trip Planner
                </Link>
              </li>
            </ul>
          </div>

          {/* Destinations */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-brand-gold mb-4">
              Top Destinations
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-white/75">
              {[
                { slug: "bali", label: "Bali" },
                { slug: "switzerland", label: "Swiss Alps" },
                { slug: "maldives", label: "Maldives" },
                { slug: "tokyo", label: "Tokyo" },
                { slug: "paris", label: "Paris" },
                { slug: "dubai", label: "Dubai" },
                { slug: "singapore", label: "Singapore" },
                { slug: "london", label: "London" },
              ].map((d) => (
                <li key={d.slug}>
                  <Link
                    to={`/destinations/${d.slug}`}
                    className="hover:text-white transition"
                  >
                    {d.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & CTA */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-brand-gold mb-4">
              Travel Concierge
            </h3>
            <ul className="space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-brand-gold mt-0.5 shrink-0" />
                <a
                  href={`mailto:${ADMIN_CONTACT_EMAIL}`}
                  className="hover:text-white transition break-all"
                >
                  {ADMIN_CONTACT_EMAIL}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-brand-gold mt-0.5 shrink-0" />
                <span>+{SUPPORT_WHATSAPP.replace(/^(\d{2})/, "$1 ")}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-gold mt-0.5 shrink-0" />
                <span>Bandra Kurla Complex, Mumbai · Serving Travelers Worldwide</span>
              </li>
            </ul>
            <button
              onClick={() => openEnquiry({ enquiryType: "plan_my_trip" })}
              className="mt-5 w-full px-5 py-2.5 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm hover:bg-brand-gold-light transition"
            >
              Plan My Trip
            </button>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
          <p>© {new Date().getFullYear()} Spherelust Global Travel. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Prices shown are indicative sample estimates in INR. Hotel details verified against official properties; no online payments collected.
          </p>
        </div>
      </div>
    </footer>
  );
};
