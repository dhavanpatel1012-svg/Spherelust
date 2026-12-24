import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { BrandLogo } from "../components/BrandLogo";

export const ForgotPasswordPage: React.FC = () => {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await requestPasswordReset(email);
    setLoading(false);
    if (res.error) setError(res.error);
    else setSentMessage(res.message || "Reset link sent.");
  };

  return (
    <div className="min-h-[80vh] bg-brand-cream flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-card border border-slate-100 p-7 sm:p-9">
        <div className="flex justify-center mb-4">
          <BrandLogo variant="dark" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-brand-ink text-center">
          Forgot Password
        </h1>
        <p className="text-sm text-brand-muted text-center mt-1 mb-6">
          Enter your registered email address and we'll send password reset
          instructions.
        </p>

        {sentMessage ? (
          <div className="text-center space-y-4 py-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <p className="text-sm font-medium text-brand-ink leading-relaxed">
              {sentMessage}
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-brand-teal text-white text-sm font-bold"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                Registered Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-brand-teal text-white font-bold text-sm hover:bg-brand-teal-light transition inline-flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Send Password Reset Link
            </button>

            <p className="text-center text-xs text-brand-muted pt-2">
              <Link to="/login" className="font-semibold text-brand-teal hover:underline">
                ← Return to Login
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};
