import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import type { ProfileData } from "@stylo/shared";
import { getMobileEnv } from "@/lib/env";
import { getSupabaseClient } from "@/lib/supabase";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: ProfileData | null;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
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
  const [loading, setLoading] = useState(true);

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
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    const supabase = getSupabaseClient();
    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        if (data.session?.user) {
          await loadProfile(data.session.user.id);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        void loadProfile(nextSession.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [isSupabaseConfigured, loadProfile]);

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
    const supabase = getSupabaseClient();
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user?.id) {
      await loadProfile(session.user.id);
    }
  }, [session?.user?.id, loadProfile]);

  const updateProfile = useCallback(
    async (patch: Partial<Omit<ProfileData, "id" | "updated_at">>) => {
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
    [session?.user?.id]
  );

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        session,
        profile,
        loading,
        isConfigured: isSupabaseConfigured,
        signIn,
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
