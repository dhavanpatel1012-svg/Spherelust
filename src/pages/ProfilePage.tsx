import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  Compass,
  Heart,
  KeyRound,
  LogOut,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { TourCard } from "../components/TourCard";
import { formatINR } from "../lib/pricing";

type TabKey = "profile" | "password" | "enquiries" | "destinations" | "tours";

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, changePassword, signOut } = useAuth();
  const {
    destinations,
    tours,
    enquiries,
    savedDestinationIds,
    savedTourIds,
    toggleSaveDestination,
  } = useData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<TabKey>("profile");
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [country, setCountry] = useState(user?.country || "India");
  const [currPwd, setCurrPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  if (!user) return null;

  const myEnquiries = enquiries.filter(
    (e) => e.userId === user.id || e.email.toLowerCase() === user.email.toLowerCase()
  );
  const savedDestinations = destinations.filter((d) =>
    savedDestinationIds.includes(d.id)
  );
  const savedTours = tours.filter((t) => savedTourIds.includes(t.id));

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await updateProfile({ fullName, phone, country });
    if (res.error) showToast(res.error, "error");
    else showToast("Profile updated successfully!", "success");
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) {
      showToast("New passwords do not match.", "error");
      return;
    }
    const res = await changePassword(newPwd, currPwd);
    if (res.error) showToast(res.error, "error");
    else {
      showToast(res.message || "Password changed!", "success");
      setCurrPwd("");
      setNewPwd("");
      setConfirmPwd("");
    }
  };

  const handleLogout = async () => {
    await signOut();
    showToast("Logged out successfully.", "info");
    navigate("/");
  };

  return (
    <div className="bg-brand-cream min-h-screen py-10 sm:py-14">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Card */}
        <div className="bg-brand-teal-dark text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-card mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-brand-gold text-brand-teal-dark font-serif text-3xl font-bold flex items-center justify-center uppercase">
              {(user.fullName || user.email).slice(0, 1)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold">
                  {user.fullName || "Traveler"}
                </h1>
                {user.role === "admin" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-gold text-brand-teal-dark text-[10px] font-extrabold uppercase tracking-wider">
                    <ShieldCheck className="w-3 h-3" /> Admin
                  </span>
                )}
              </div>
              <p className="text-sm text-white/75">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {user.role === "admin" && (
              <Link
                to="/admin"
                className="px-5 py-2.5 rounded-full bg-brand-gold text-brand-teal-dark text-xs font-bold hover:bg-brand-gold-light transition inline-flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" /> Admin Dashboard
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="px-5 py-2.5 rounded-full border border-white/30 bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { key: "profile", label: "Profile & Edit", icon: User },
            { key: "password", label: "Change Password", icon: KeyRound },
            { key: "enquiries", label: `My Enquiries (${myEnquiries.length})`, icon: ClipboardList },
            { key: "destinations", label: `Saved Destinations (${savedDestinations.length})`, icon: Compass },
            { key: "tours", label: `Saved Tours (${savedTours.length})`, icon: Heart },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as TabKey)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition ${
                tab === t.key
                  ? "bg-brand-teal text-white shadow-sm"
                  : "bg-white border border-slate-200 text-brand-ink hover:border-brand-teal"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 max-w-2xl space-y-4"
          >
            <h2 className="font-serif text-2xl font-bold text-brand-ink">
              Profile Information
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                  Full Name
                </label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                  Email Address (read-only)
                </label>
                <input
                  disabled
                  value={user.email}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-brand-muted"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                  Phone Number
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                  Country
                </label>
                <input
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-brand-gold text-brand-teal-dark text-sm font-bold hover:bg-brand-gold-light transition"
            >
              <Save className="w-4 h-4" /> Save Changes
            </button>
          </form>
        )}

        {tab === "password" && (
          <form
            onSubmit={handleChangePassword}
            className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 max-w-xl space-y-4"
          >
            <h2 className="font-serif text-2xl font-bold text-brand-ink">
              Change Password
            </h2>
            <div>
              <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                value={currPwd}
                onChange={(e) => setCurrPwd(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                New Password (min. 8 characters)
              </label>
              <input
                type="password"
                required
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-brand-teal text-white text-sm font-bold hover:bg-brand-teal-light transition"
            >
              Update Password
            </button>
          </form>
        )}

        {tab === "enquiries" && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-2xl font-bold text-brand-ink">
                My Enquiries
              </h2>
              <Link
                to="/my-enquiries"
                className="text-xs font-bold text-brand-teal hover:underline"
              >
                Open Full Tracking Page →
              </Link>
            </div>
            {myEnquiries.length === 0 ? (
              <p className="text-sm text-brand-muted">
                You haven't submitted any enquiries yet.
              </p>
            ) : (
              <div className="space-y-3">
                {myEnquiries.slice(0, 5).map((e) => (
                  <div
                    key={e.id}
                    className="p-4 rounded-2xl bg-brand-cream border border-slate-200/70 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-brand-teal">
                        {e.enquiryCode}
                      </p>
                      <p className="font-bold text-brand-ink">
                        {e.destinationName} · {e.selectedPackageTitle || "Custom"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-brand-teal-dark text-sm">
                        {formatINR(e.estimatedCostInr)}
                      </p>
                      <span className="text-[11px] uppercase font-bold text-brand-muted">
                        {e.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "destinations" && (
          <div>
            {savedDestinations.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-200">
                <p className="text-brand-muted text-sm">No saved destinations yet.</p>
                <Link
                  to="/destinations"
                  className="inline-block mt-3 px-5 py-2 rounded-full bg-brand-teal text-white text-xs font-bold"
                >
                  Explore Destinations
                </Link>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {savedDestinations.map((d) => (
                  <div
                    key={d.id}
                    className="bg-white rounded-2xl overflow-hidden border border-slate-200"
                  >
                    <img
                      src={d.heroImage}
                      alt={d.name}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div>
                        <Link
                          to={`/destinations/${d.slug}`}
                          className="font-bold text-brand-ink hover:text-brand-teal"
                        >
                          {d.name}
                        </Link>
                        <p className="text-xs text-brand-muted">{d.countryName}</p>
                      </div>
                      <button
                        onClick={() => toggleSaveDestination(d.id)}
                        className="text-xs font-semibold text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "tours" && (
          <div>
            {savedTours.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-200">
                <p className="text-brand-muted text-sm">No saved tours yet.</p>
                <Link
                  to="/tours"
                  className="inline-block mt-3 px-5 py-2 rounded-full bg-brand-teal text-white text-xs font-bold"
                >
                  Browse Tours
                </Link>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedTours.map((t) => (
                  <TourCard key={t.id} tour={t} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
