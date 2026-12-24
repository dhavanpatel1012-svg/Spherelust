import React, { useState } from "react";
import { CheckCircle2, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { useData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { ADMIN_CONTACT_EMAIL, SUPPORT_WHATSAPP } from "../lib/supabase";
import { buildWhatsAppUrl } from "../lib/urls";
import { useToast } from "../context/ToastContext";

export const ContactPage: React.FC = () => {
  const { submitEnquiry, destinations } = useData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [destination, setDestination] = useState("Bali");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [refCode, setRefCode] = useState("");
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { enquiry, emailStatus, error } = await submitEnquiry({
      userId: user?.id || null,
      enquiryType: "contact",
      fullName: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      country: user?.country || "India",
      destinationName: destination,
      selectedPackageTitle: "General Contact Enquiry",
      departureCity: "Mumbai (BOM)",
      departureDate: "",
      returnDate: "",
      adults: 2,
      children: 0,
      hotelPreference: "4-Star Hotels",
      flightPreference: "Economy Class",
      travelBudget: "To be discussed",
      specialRequests: message.trim(),
      dietaryPreferences: "No preference",
      otherRequirements: "",
      estimatedCostInr: 0,
    });
    setLoading(false);
    if (error || !enquiry) {
      showToast(error || "Could not send message.", "error");
      return;
    }
    setRefCode(enquiry.enquiryCode);
    setEmailSent(Boolean(emailStatus?.customerSent));
    setMessage("");
    showToast("Message received! Reference " + enquiry.enquiryCode, "success");
  };

  return (
    <div className="bg-brand-cream min-h-screen">
      <section className="bg-brand-teal-dark text-white py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold">
            Concierge Desk
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold mt-2">
            Contact Spherelust
          </h1>
          <p className="text-sm sm:text-base text-white/80 mt-3 max-w-xl">
            Every message creates a tracked enquiry reference so our consultants
            can respond promptly.
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-teal-soft text-brand-teal flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                  Email Concierge
                </p>
                <a
                  href={`mailto:${ADMIN_CONTACT_EMAIL}`}
                  className="text-sm font-bold text-brand-teal hover:underline"
                >
                  {ADMIN_CONTACT_EMAIL}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-teal-soft text-brand-teal flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                  WhatsApp & Phone
                </p>
                <p className="text-sm font-bold text-brand-ink">
                  +{SUPPORT_WHATSAPP.replace(/^(\d{2})/, "$1 ")}
                </p>
                <a
                  href={buildWhatsAppUrl(
                    SUPPORT_WHATSAPP,
                    "Hello Spherelust! I would like assistance planning a trip."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-emerald-700 hover:underline mt-0.5 inline-block"
                >
                  Chat on WhatsApp →
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-teal-soft text-brand-teal flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                  Advisory Studio
                </p>
                <p className="text-sm text-brand-ink/85">
                  One BKC, Bandra Kurla Complex, Mumbai 400051, India
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
          {refCode ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="font-serif text-2xl font-bold text-brand-ink">
                Thank you for contacting Spherelust!
              </h2>
              <p className="text-sm text-brand-muted max-w-md mx-auto">
                Your enquiry has been logged under tracking reference{" "}
                <strong className="text-brand-teal-dark">{refCode}</strong>.{" "}
                {emailSent
                  ? "A confirmation email has been sent to your inbox."
                  : "A travel consultant will respond shortly."}
              </p>
              <button
                onClick={() => setRefCode("")}
                className="px-6 py-2.5 rounded-full bg-brand-teal text-white text-xs font-bold"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-brand-ink mb-2">
                Send Us a Message
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name *"
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address *"
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp *"
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                />
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-brand-teal"
                >
                  {destinations.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your travel dates, group size, or questions..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm hover:bg-brand-gold-light transition disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit Enquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
