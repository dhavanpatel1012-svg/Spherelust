import React, { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { BrandLogo } from "../components/BrandLogo";

export const LoginPage: React.FC = () => {
  const { signIn, signInWithGoogle, resendVerificationEmail } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const from = (location.state as { from?: string })?.from || "/profile";
  const justVerified = params.get("verified") === "true";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [showResend, setShowResend] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setShowResend(false);
    setLoading(true);
    const res = await signIn(email, password, remember);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      if (
        res.error.toLowerCase().includes("confirm") ||
        res.error.toLowerCase().includes("not verified")
      ) {
        setShowResend(true);
      }
      return;
    }
    showToast("Welcome back!", "success");
    navigate(from, { replace: true });
  };

  const handleResend = async () => {
    if (!email.trim()) {
      setError("Enter your email address first to resend verification.");
      return;
    }
    setResending(true);
    const res = await resendVerificationEmail(email);
    setResending(false);
    if (res.error) setError(res.error);
    else showToast(res.message || "Verification email resent!", "success");
  };

  const handleGoogle = async () => {
    setError("");
    const res = await signInWithGoogle();
    if (res.error) setError(res.error);
  };

  return (
    <div className="min-h-[85vh] bg-brand-cream flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-card border border-slate-100 p-7 sm:p-9">
        <div className="text-center mb-7">
          <div className="flex justify-center mb-4">
            <BrandLogo variant="dark" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-brand-ink">
            Welcome Back
          </h1>
          <p className="text-sm text-brand-muted mt-1">
            Sign in with your Supabase-secured account to track enquiries and saved escapes.
          </p>
        </div>

        {justVerified && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Email verified successfully! You can now sign in.
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium space-y-2">
            <p>{error}</p>
            {showResend && (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="underline font-bold text-rose-800 hover:text-rose-950"
              >
                {resending ? "Sending..." : "Resend verification email"}
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-brand-ink mb-1.5">
              Email Address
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

          <div>
            <label className="block text-xs font-semibold text-brand-ink mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPwd ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-ink"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-brand-ink cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-slate-300 text-brand-teal focus:ring-brand-teal"
              />
              Remember me
            </label>
            <Link
              to="/forgot-password"
              className="font-semibold text-brand-teal hover:text-brand-gold-dark"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-brand-teal text-white font-bold text-sm hover:bg-brand-teal-light transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Login
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-brand-muted">
          <div className="h-px flex-1 bg-slate-200" />
          <span>or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          className="w-full py-2.5 rounded-full border border-slate-300 hover:bg-slate-50 text-sm font-semibold text-brand-ink transition inline-flex items-center justify-center gap-2.5"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <p className="mt-6 text-center text-xs text-brand-muted">
          New here?{" "}
          <Link
            to="/signup"
            className="font-bold text-brand-teal hover:text-brand-gold-dark"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};
