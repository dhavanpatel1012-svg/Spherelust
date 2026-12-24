import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { UserProfile } from "../types";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

interface AuthResult {
  error?: string;
  message?: string;
  needsEmailVerification?: boolean;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isDemoMode: boolean;
  isPasswordRecovery: boolean;
  signUp: (input: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    country?: string;
  }) => Promise<AuthResult>;
  signIn: (email: string, password: string, remember?: boolean) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  resendVerificationEmail: (email: string) => Promise<AuthResult>;
  updateProfile: (updates: {
    fullName: string;
    phone: string;
    country: string;
  }) => Promise<AuthResult>;
  changePassword: (newPassword: string, currentPassword?: string) => Promise<AuthResult>;
  refreshProfile: () => Promise<void>;
  clearPasswordRecovery: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const loadSupabaseProfile = useCallback(
    async (
      userId: string,
      fallbackEmail = "",
      emailConfirmedAt?: string | null
    ): Promise<UserProfile> => {
      if (!supabase) {
        return {
          id: userId,
          fullName: "",
          email: fallbackEmail,
          phone: "",
          country: "India",
          role: "customer",
          emailVerified: Boolean(emailConfirmedAt),
          createdAt: new Date().toISOString(),
        };
      }
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, phone, country, avatar_url, role, created_at")
        .eq("id", userId)
        .single();

      if (error || !data) {
        return {
          id: userId,
          fullName: "",
          email: fallbackEmail,
          phone: "",
          country: "India",
          role: "customer",
          emailVerified: Boolean(emailConfirmedAt),
          createdAt: new Date().toISOString(),
        };
      }

      return {
        id: data.id,
        fullName: data.full_name || "",
        email: data.email || fallbackEmail,
        phone: data.phone || "",
        country: data.country || "India",
        avatarUrl: data.avatar_url || undefined,
        role: (data.role as "customer" | "admin") || "customer",
        emailVerified: Boolean(emailConfirmedAt),
        createdAt: data.created_at,
      };
    },
    []
  );

  const refreshProfile = useCallback(async () => {
    if (!supabase) return;
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    if (!authUser) {
      setUser(null);
      return;
    }
    const prof = await loadSupabaseProfile(
      authUser.id,
      authUser.email || "",
      authUser.email_confirmed_at
    );
    setUser(prof);
  }, [loadSupabaseProfile]);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    async function init() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) setLoading(false);
        return;
      }

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user && active) {
          const prof = await loadSupabaseProfile(
            session.user.id,
            session.user.email || "",
            session.user.email_confirmed_at
          );
          if (active) setUser(prof);
        }
      } finally {
        if (active) setLoading(false);
      }

      const { data: sub } = supabase.auth.onAuthStateChange(
        (event, session) => {
          if (!active) return;
          if (event === "PASSWORD_RECOVERY") {
            setIsPasswordRecovery(true);
          }
          if (session?.user) {
            // Defer profile fetch outside the auth callback lock to prevent deadlocks
            setTimeout(async () => {
              if (!active) return;
              const prof = await loadSupabaseProfile(
                session.user.id,
                session.user.email || "",
                session.user.email_confirmed_at
              );
              if (active) setUser(prof);
            }, 0);
          } else {
            setUser(null);
          }
        }
      );
      unsubscribe = () => sub.subscription.unsubscribe();
    }

    init();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [loadSupabaseProfile]);

  const signUp: AuthContextValue["signUp"] = async ({
    fullName,
    email,
    phone,
    password,
    country = "India",
  }) => {
    if (!supabase) {
      return {
        error:
          "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local.",
      };
    }

    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login?verified=true`,
        data: { full_name: fullName.trim(), phone: phone.trim(), country },
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("rate limit") || msg.includes("too many")) {
        return {
          error:
            "Supabase's default email limit was reached. Please wait a bit, configure Custom SMTP in Supabase Dashboard, or disable 'Confirm email' for local testing.",
        };
      }
      if (msg.includes("invalid") && msg.includes("email")) {
        return {
          error:
            "Please use a real, valid email address (Supabase rejects placeholder domains like @example.com).",
        };
      }
      return { error: error.message };
    }

    if (data.user && data.session) {
      const prof = await loadSupabaseProfile(
        data.user.id,
        cleanEmail,
        data.user.email_confirmed_at
      );
      setUser(prof);
      return {
        message: "Account created! Welcome aboard.",
        needsEmailVerification: !data.user.email_confirmed_at,
      };
    }

    return {
      message:
        "Account created! Please check your email inbox and click the verification link before logging in.",
      needsEmailVerification: true,
    };
  };

  const signIn: AuthContextValue["signIn"] = async (
    email,
    password
  ) => {
    if (!supabase) {
      return {
        error:
          "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local.",
      };
    }

    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("email not confirmed")) {
        return {
          error:
            "Your email is not verified yet. Please click the confirmation link sent to your inbox (or resend it below).",
        };
      }
      if (msg.includes("invalid login credentials")) {
        return {
          error:
            "Invalid email or password. If you haven't created an account on WanderLust yet, click 'Create an account' below.",
        };
      }
      return { error: error.message };
    }

    if (data.user) {
      const prof = await loadSupabaseProfile(
        data.user.id,
        cleanEmail,
        data.user.email_confirmed_at
      );
      setUser(prof);
    }
    return { message: "Welcome back!" };
  };

  const signInWithGoogle: AuthContextValue["signInWithGoogle"] = async () => {
    if (!supabase) {
      return {
        error:
          "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local.",
      };
    }

    // Pre-check whether Google OAuth is enabled in Supabase so we never redirect
    // the browser to a raw JSON 400 error page.
    try {
      const baseUrl = import.meta.env.VITE_SUPABASE_URL as string;
      const pubKey =
        (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string) ||
        (import.meta.env.VITE_SUPABASE_ANON_KEY as string);
      const res = await fetch(`${baseUrl}/auth/v1/settings`, {
        headers: { apikey: pubKey },
      });
      if (res.ok) {
        const settings = await res.json();
        if (!settings?.external?.google) {
          return {
            error:
              "Google Sign-In is not enabled yet in your Supabase project. Enable it in Supabase Dashboard → Authentication → Providers → Google, then add your Google OAuth Client ID & Secret.",
          };
        }
      }
    } catch {
      // Fall through to normal OAuth call if pre-check network call fails
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/profile`,
      },
    });
    if (error) return { error: error.message };
    return { message: "Redirecting to Google Sign-In..." };
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setIsPasswordRecovery(false);
  };

  const requestPasswordReset: AuthContextValue["requestPasswordReset"] = async (
    email
  ) => {
    if (!supabase) {
      return { error: "Supabase is not configured." };
    }
    const cleanEmail = email.trim().toLowerCase();
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return { error: error.message };
    return {
      message:
        "If an account exists for that email address, a password reset link has been sent. Please check your inbox.",
    };
  };

  const resendVerificationEmail: AuthContextValue["resendVerificationEmail"] = async (
    email
  ) => {
    if (!supabase) {
      return { error: "Supabase is not configured." };
    }
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: `${window.location.origin}/login?verified=true`,
      },
    });
    if (error) return { error: error.message };
    return { message: "Verification email resent! Please check your inbox." };
  };

  const updateProfile: AuthContextValue["updateProfile"] = async ({
    fullName,
    phone,
    country,
  }) => {
    if (!user || !supabase) return { error: "Not authenticated." };
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName.trim(), phone: phone.trim(), country })
      .eq("id", user.id);
    if (error) return { error: error.message };
    setUser({
      ...user,
      fullName: fullName.trim(),
      phone: phone.trim(),
      country,
    });
    return { message: "Profile updated successfully." };
  };

  const changePassword: AuthContextValue["changePassword"] = async (
    newPassword,
    currentPassword
  ) => {
    if (!supabase) return { error: "Supabase is not configured." };
    if (newPassword.length < 8) {
      return { error: "New password must be at least 8 characters long." };
    }

    // Re-authenticate with current password when provided
    if (currentPassword && user?.email) {
      const { error: reauthErr } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (reauthErr) {
        return { error: "Current password is incorrect." };
      }
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) return { error: error.message };
    setIsPasswordRecovery(false);
    return { message: "Password updated successfully." };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode: !isSupabaseConfigured,
        isPasswordRecovery,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        requestPasswordReset,
        resendVerificationEmail,
        updateProfile,
        changePassword,
        refreshProfile,
        clearPasswordRecovery: () => setIsPasswordRecovery(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
