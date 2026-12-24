import React from "react";
import { Award, Compass, Globe, ShieldCheck } from "lucide-react";
import { useEnquiryModal } from "../context/EnquiryModalContext";

export const AboutPage: React.FC = () => {
  const { openEnquiry } = useEnquiryModal();

  return (
    <div className="bg-brand-cream min-h-screen">
      <section className="bg-brand-teal-dark text-white py-16">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold">
            Our Philosophy
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold mt-2">
            Crafted by Travelers, Designed for Real Journeys
          </h1>
          <p className="text-sm sm:text-base text-white/80 mt-4 max-w-2xl mx-auto leading-relaxed">
            Spherelust exists to replace rushed booking checklists and opaque
            checkout fees with transparent discovery, verified global stays, and
            human travel consultants who craft every detail around you.
          </p>
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Globe, title: "8 Iconic Regions", desc: "Carefully curated routes across Asia, Europe, Middle East & Indian Ocean." },
            { icon: ShieldCheck, title: "Verified Stays", desc: "Minimum 5 real hotels per destination linked directly to official websites." },
            { icon: Compass, title: "Enquiry-First Model", desc: "Zero online payment gates. You approve every line item before booking." },
            { icon: Award, title: "Dedicated Concierge", desc: "From visas and dietary preferences to private transfers and spa reservations." },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm"
            >
              <div className="w-11 h-11 rounded-xl bg-brand-teal-soft text-brand-teal flex items-center justify-center mb-4">
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-brand-ink">{item.title}</h3>
              <p className="text-sm text-brand-muted mt-1.5 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 text-center">
          <h2 className="font-serif text-3xl font-bold text-brand-ink">
            Ready to start planning?
          </h2>
          <p className="text-sm text-brand-muted mt-2 max-w-lg mx-auto">
            Share your dates, wishlist, and budget — we will respond with a
            thoughtful, line-by-line personalized proposal.
          </p>
          <button
            onClick={() => openEnquiry({ enquiryType: "plan_my_trip" })}
            className="mt-6 px-8 py-3.5 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm hover:bg-brand-gold-light transition"
          >
            Plan My Trip
          </button>
        </div>
      </section>
    </div>
  );
};
