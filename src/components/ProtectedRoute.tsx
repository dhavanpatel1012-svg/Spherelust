import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ShieldAlert, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-teal" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
};

export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-teal" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (user.role !== "admin") {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-5">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-brand-ink">
          Administrator Access Required
        </h1>
        <p className="mt-3 text-sm text-brand-muted leading-relaxed">
          This command dashboard is restricted to authorized Spherelust
          administrators. When connected to Supabase, access is strictly
          enforced server-side via Postgres Row-Level Security policies and the{" "}
          <code className="px-1.5 py-0.5 rounded bg-slate-100 text-xs">
            admin-verify
          </code>{" "}
          Edge Function.
        </p>
        <div className="mt-7 flex items-center justify-center gap-3">
          <Link
            to="/my-enquiries"
            className="px-5 py-2.5 rounded-full bg-brand-teal text-white text-sm font-semibold hover:bg-brand-teal-light transition"
          >
            Go to My Enquiries
          </Link>
          <Link
            to="/"
            className="px-5 py-2.5 rounded-full border border-slate-300 text-brand-ink text-sm font-semibold hover:bg-slate-50 transition"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
