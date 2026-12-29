import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextType {
  session: Session | null;
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<{ userId: string; isAdmin: boolean } | null>(null);
  const [initializing, setInitializing] = useState(true);
  const user = session?.user ?? null;
  // Never reuse another user's role, and keep the route loading until the
  // current session's role has been resolved.
  const loading = initializing || (!!user && role?.userId !== user.id);
  const isAdmin = !!user && role?.userId === user.id && role.isAdmin;

  useEffect(() => {
    let active = true;
    let currentUserId: string | null | undefined;
    let timer: ReturnType<typeof setTimeout>;
    let version = 0;

    // INITIAL_SESSION supplies the restored session; no parallel getSession
    // request is needed. Defer Supabase queries outside this auth callback.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      const nextUserId = nextSession?.user.id ?? null;
      setSession(nextSession);
      setInitializing(false);

      // Token refreshes and repeated SIGNED_IN events for the same user should
      // not unmount the admin pages and erase unsaved form input.
      if (currentUserId === nextUserId) return;
      currentUserId = nextUserId;
      clearTimeout(timer);
      const request = ++version;
      setRole(null);
      if (!nextUserId) return;

      timer = setTimeout(async () => {
        let allowed = false;
        try {
          const { data, error } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", nextUserId)
            .eq("role", "admin")
            .maybeSingle();
          allowed = !error && data?.role === "admin";
        } catch {
          // Unavailable database or failed role check: deny access.
        }
        if (active && request === version) {
          setRole({ userId: nextUserId, isAdmin: allowed });
        }
      }, 0);
    });

    return () => {
      active = false;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error as Error | null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ session, user, isAdmin, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
