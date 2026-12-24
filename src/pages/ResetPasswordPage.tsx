import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { BrandLogo } from "../components/BrandLogo";
import { useToast } from "../context/ToastContext";

export const ResetPasswordPage: React.FC = () => {
  const { user, changePassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    const res = await changePassword(newPassword);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setDone(true);
    showToast("Password updated! You can now continue.", "success");
    setTimeout(() => navigate("/profile"), 1600);
  };

  return (
    <div className="min-h-[80vh] bg-brand-cream flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-card border border-slate-100 p-7 sm:p-9">
        <div className="flex justify-center mb-4">
          <BrandLogo variant="dark" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-brand-ink text-center">
          Set New Password
        </h1>
        <p className="text-sm text-brand-muted text-center mt-1 mb-6">
          Choose a strong password for your account.
        </p>

        {done ? (
          <div className="text-center space-y-4 py-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <p className="text-sm font-medium text-brand-ink">
              Your password has been updated securely. Redirecting to your account...
            </p>
            <Link
              to="/profile"
              className="inline-block px-6 py-2.5 rounded-full bg-brand-teal text-white text-sm font-bold"
            >
              Go to My Account
            </Link>
          </div>
        ) : !user ? (
          <div className="text-center space-y-4 py-4">
            <p className="text-sm text-brand-muted leading-relaxed">
              This link requires an active password recovery session. Please open the latest password reset link from your email inbox, or request a new one.
            </p>
            <Link
              to="/forgot-password"
              className="inline-block px-6 py-2.5 rounded-full bg-brand-teal text-white text-sm font-bold"
            >
              Request Reset Link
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
                New Password (min. 8 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPwd ? "text" : "password"}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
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

            <div>
              <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPwd ? "text" : "password"}
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-teal"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-brand-teal text-white font-bold text-sm hover:bg-brand-teal-light transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
