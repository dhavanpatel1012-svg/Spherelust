import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  ClipboardList,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

interface NavbarProps {
  onOpenSearch: () => void;
}

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/destinations", label: "Destinations" },
  { to: "/tours", label: "Tours" },
  { to: "/hotels", label: "Hotels" },
  { to: "/flights", label: "Flights" },
  { to: "/ai-planner", label: "AI Trip Planner" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact Us" },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch }) => {
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleLogout = async () => {
    await signOut();
    setMenuOpen(false);
    setMobileOpen(false);
    showToast("You have been logged out safely.", "info");
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px] gap-4">
          <Link to="/" className="shrink-0 focus:outline-none">
            <BrandLogo variant="dark" />
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden xl:flex items-center gap-6"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `text-[12px] font-semibold uppercase tracking-[0.09em] transition-colors whitespace-nowrap ${
                    isActive
                      ? "text-brand-gold-dark"
                      : "text-brand-ink/80 hover:text-brand-teal"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenSearch}
              aria-label="Global Search"
              title="Search destinations, hotels, tours & attractions"
              className="p-2 rounded-full text-brand-ink hover:bg-brand-teal-soft hover:text-brand-teal transition"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={2.2} />
            </button>

            {!user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-xs font-semibold uppercase tracking-wider text-brand-ink/80 hover:text-brand-teal px-3 py-2 rounded-full transition"
                >
                  Login / Sign Up
                </Link>
              </div>
            ) : (
              <div className="relative hidden sm:block" ref={dropdownRef}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 hover:border-brand-teal/40 bg-white transition"
                >
                  <div className="w-7 h-7 rounded-full bg-brand-teal text-white text-xs font-bold flex items-center justify-center uppercase">
                    {(user.fullName || user.email || "U").slice(0, 1)}
                  </div>
                  <span className="text-xs font-semibold text-brand-ink max-w-[110px] truncate">
                    {user.fullName || "My Account"}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-brand-muted" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white shadow-float border border-slate-100 py-2 animate-modal-in">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-bold text-brand-ink truncate">
                        {user.fullName || "Traveler"}
                      </p>
                      <p className="text-xs text-brand-muted truncate">
                        {user.email}
                      </p>
                      {user.role === "admin" && (
                        <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full bg-brand-gold/15 text-brand-gold-dark text-[10px] font-bold uppercase tracking-wider">
                          <ShieldCheck className="w-3 h-3" /> Administrator
                        </span>
                      )}
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-brand-ink hover:bg-brand-cream transition"
                    >
                      <User className="w-4 h-4 text-brand-teal" /> My Account
                    </Link>
                    <Link
                      to="/my-enquiries"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-brand-ink hover:bg-brand-cream transition"
                    >
                      <ClipboardList className="w-4 h-4 text-brand-teal" /> My
                      Enquiries
                    </Link>
                    {user.role === "admin" && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-brand-teal hover:bg-brand-teal-soft transition"
                      >
                        <ShieldCheck className="w-4 h-4 text-brand-gold-dark" />{" "}
                        Admin Dashboard
                      </Link>
                    )}
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 transition"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle Menu"
              className="xl:hidden p-2 rounded-full text-brand-ink hover:bg-slate-100 transition"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-white border-t border-slate-200 px-4 pt-3 pb-6 shadow-lg max-h-[85vh] overflow-y-auto">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? "bg-brand-teal-soft text-brand-teal"
                      : "text-brand-ink hover:bg-brand-cream"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col gap-2">
            {!user ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-full bg-brand-teal text-white text-sm font-semibold"
                >
                  Login / Sign Up
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-brand-ink bg-brand-cream"
                >
                  <User className="w-4 h-4 text-brand-teal" /> My Account (
                  {user.fullName || user.email})
                </Link>
                <Link
                  to="/my-enquiries"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-brand-ink hover:bg-brand-cream"
                >
                  <ClipboardList className="w-4 h-4 text-brand-teal" /> My
                  Enquiries
                </Link>
                {user.role === "admin" && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-brand-teal bg-brand-teal-soft"
                  >
                    <ShieldCheck className="w-4 h-4 text-brand-gold-dark" />{" "}
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
