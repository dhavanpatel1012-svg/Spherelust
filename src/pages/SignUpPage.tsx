import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, Loader2, Lock, Mail, Phone, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { BrandLogo } from "../components/BrandLogo";

export const SignUpPage: React.FC = () => {
  const { signUp, signInWithGoogle, resendVerificationEmail } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [verifySent, setVerifySent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!accepted) {
      setError("Please accept the Terms & Conditions to create your account.");
      return;
    }

    setLoading(true);
    const res = await signUp({ fullName, email, phone, password });
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    if (res.needsEmailVerification) {
      setVerifySent(true);
      showToast("Verification link sent to your email!", "info");
      return;
    }
    showToast(res.message || "Account created successfully!", "success");
    navigate("/profile");
  };

  const handleResend = async () => {
    setResending(true);
    const res = await resendVerificationEmail(email);
    setResending(false);
    if (res.error) showToast(res.error, "error");
    else showToast(res.message || "Verification email resent!", "success");
  };

  if (verifySent) {
    return (
      <div className="min-h-[80vh] bg-brand-cream flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-card border border-slate-100 p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-brand-ink">
            Verify Your Email
          </h1>
          <p className="text-sm text-brand-muted leading-relaxed">
            We sent a confirmation link to{" "}
            <strong className="text-brand-ink">{email}</strong>. Click the link
            in your inbox to activate your account and sign in.
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              onClick={handleResend}
              disabled={resending}
              className="w-full py-2.5 rounded-full border border-brand-teal text-brand-teal text-xs font-bold hover:bg-brand-teal-soft transition"
            >
              {resending ? "Resending..." : "Resend Verification Email"}
            </button>
            <Link
              to="/login"
              className="w-full py-3 rounded-full bg-brand-teal text-white text-sm font-bold hover:bg-brand-teal-light transition"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] bg-brand-cream flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-card border border-slate-100 p-7 sm:p-9">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            <BrandLogo variant="dark" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-brand-ink">
            Create Account
          </h1>
          <p className="text-sm text-brand-muted mt-1">
            Save destinations, bookmark tours, and track every enquiry.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-brand-ink mb-1.5">
              Full Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Mehta"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-ink mb-1.5">
              Email Address *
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
              Phone Number *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-ink mb-1.5">
              Password * (min. 8 characters)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-ink mb-1.5">
              Confirm Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-brand-muted cursor-pointer">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-brand-teal focus:ring-brand-teal"
            />
            <span>
              I agree to the Terms & Conditions and Privacy Policy. I understand
              this is an enquiry-based travel platform with no online payments.
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm hover:bg-brand-gold-light transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Create Account
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-brand-muted">
          <div className="h-px flex-1 bg-slate-200" />
          <span>or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={async () => {
            setError("");
            const res = await signInWithGoogle();
            if (res.error) setError(res.error);
          }}
          className="w-full py-2.5 rounded-full border border-slate-300 hover:bg-slate-50 text-sm font-semibold text-brand-ink transition inline-flex items-center justify-center gap-2.5"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Sign up with Google
        </button>

        <p className="mt-6 text-center text-xs text-brand-muted">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-brand-teal hover:text-brand-gold-dark"
          >
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};
