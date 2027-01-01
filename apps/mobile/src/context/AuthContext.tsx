import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import type { ProfileData } from "@stylo/shared";
import {
  DEMO_MOBILE_USER,
  getDemoProfile,
  getPersistedDemoMode,
  persistDemoMode,
  setMobileDemoModeActive,
  updateDemoProfile,
} from "@/lib/demoMode";
import { getMobileEnv } from "@/lib/env";
import { getSupabaseClient } from "@/lib/supabase";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: ProfileData | null;
  loading: boolean;
  isConfigured: boolean;
  isDemoMode: boolean;
  splashCycle: number;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signInAsDemo: () => Promise<void>;
  signUp: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ error?: string; needsConfirmation?: boolean }>;
  resendConfirmation: (email: string) => Promise<{ error?: string }>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (
    patch: Partial<Omit<ProfileData, "id" | "updated_at">>
  ) => Promise<{ error?: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { isSupabaseConfigured } = getMobileEnv();
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [splashCycle, setSplashCycle] = useState(0);

  const loadProfile = useCallback(async (userId: string) => {
    const supabase = getSupabaseClient();
    const { data } = await supabase
      .from("profiles")
      .select("id, name, age, city, gender, referral_source, updated_at")
      .eq("id", userId)
      .maybeSingle();

    if (data) {
      setProfile(data as ProfileData);
    } else {
      setProfile({
        id: userId,
        name: null,
        age: null,
        city: null,
        gender: null,
        referral_source: null,
      });
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | null = null;

    async function bootstrapAuth() {
      const savedDemo = await getPersistedDemoMode();
      if (!mounted) return;
      if (savedDemo) {
        setMobileDemoModeActive(true);
        setIsDemoMode(true);
        setProfile(getDemoProfile());
        setLoading(false);
        return;
      }

      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      const supabase = getSupabaseClient();
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setSession(data.session);
        if (data.session?.user) {
          await loadProfile(data.session.user.id);
        }
      } finally {
        if (mounted) setLoading(false);
      }

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, nextSession) => {
        setSession(nextSession);
        if (nextSession?.user) {
          setIsDemoMode(false);
          setMobileDemoModeActive(false);
          void loadProfile(nextSession.user.id);
        } else {
          setProfile(null);
        }
      });
      unsubscribe = () => subscription.unsubscribe();
    }

    void bootstrapAuth();

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, [isSupabaseConfigured, loadProfile]);

  const signInAsDemo = useCallback(async () => {
    await persistDemoMode(true);
    setSession(null);
    setIsDemoMode(true);
    setProfile(getDemoProfile());
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!getMobileEnv().isSupabaseConfigured) {
      return {
        error:
          "Supabase is not configured. Copy apps/mobile/.env.example to apps/mobile/.env first.",
      };
    }
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      const env = getMobileEnv();
      if (!env.isSupabaseConfigured) {
        return {
          error:
            "Supabase is not configured. Copy apps/mobile/.env.example to apps/mobile/.env first.",
        };
      }
      const supabase = getSupabaseClient();
      const emailRedirectTo = env.apiBaseUrl
        ? `${env.apiBaseUrl}/auth/callback?next=/dashboard`
        : undefined;

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: name.trim(), name: name.trim() },
          ...(emailRedirectTo ? { emailRedirectTo } : {}),
        },
      });
      if (error) return { error: error.message };

      // Supabase returns empty identities when an account already exists and
      // does not send a new signup confirmation email.
      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        return {
          error:
            "An account with this email already exists. Try signing in or resetting your password.",
        };
      }

      return { needsConfirmation: !data.session };
    },
    []
  );

  const resendConfirmation = useCallback(async (email: string) => {
    const env = getMobileEnv();
    if (!env.isSupabaseConfigured) {
      return { error: "Supabase is not configured." };
    }
    const supabase = getSupabaseClient();
    const emailRedirectTo = env.apiBaseUrl
      ? `${env.apiBaseUrl}/auth/callback?next=/dashboard`
      : undefined;
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
      options: emailRedirectTo ? { emailRedirectTo } : undefined,
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!getMobileEnv().isSupabaseConfigured) {
      return { error: "Supabase is not configured." };
    }
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    if (error) return { error: error.message };
    return {};
  }, []);

  const signOut = useCallback(async () => {
    try {
      await persistDemoMode(false);
      if (getMobileEnv().isSupabaseConfigured) {
        const supabase = getSupabaseClient();
        await supabase.auth.signOut();
      }
    } catch {
      // Clear local session state even if network sign-out fails
    } finally {
      setIsDemoMode(false);
      setMobileDemoModeActive(false);
      setSession(null);
      setProfile(null);
      setSplashCycle((prev) => prev + 1);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (isDemoMode) {
      setProfile(getDemoProfile());
      return;
    }
    if (session?.user?.id) {
      await loadProfile(session.user.id);
    }
  }, [isDemoMode, session?.user?.id, loadProfile]);

  const updateProfile = useCallback(
    async (patch: Partial<Omit<ProfileData, "id" | "updated_at">>) => {
      if (isDemoMode) {
        setProfile(updateDemoProfile(patch));
        return {};
      }
      if (!session?.user?.id) return { error: "Not signed in." };
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("profiles")
        .update(patch)
        .eq("id", session.user.id)
        .select("id, name, age, city, gender, referral_source, updated_at")
        .single();
      if (error) return { error: error.message };
      setProfile(data as ProfileData);
      return {};
    },
    [isDemoMode, session?.user?.id]
  );

  return (
    <AuthContext.Provider
      value={{
        user: isDemoMode ? DEMO_MOBILE_USER : (session?.user ?? null),
        session,
        profile,
        loading,
        isConfigured: isSupabaseConfigured,
        isDemoMode,
        splashCycle,
        signIn,
        signInAsDemo,
        signUp,
        resendConfirmation,
        resetPassword,
        signOut,
        refreshProfile,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
