import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { quizService } from "../../lib/quiz-service";
import { getSupabaseClient, isSupabaseConfigured } from "../../lib/supabase";
import type { Profile } from "../../lib/types";

interface QuizMasterContextValue {
  profile: Profile | null;
  loading: boolean;
  isLiveSupabase: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  setProfile: (profile: Profile | null) => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const QuizMasterContext = createContext<QuizMasterContextValue | undefined>(undefined);

export function QuizMasterProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const refreshProfile = useCallback(async () => {
    try {
      const current = await quizService.getSessionProfile();
      setProfile(current);
    } catch (err) {
      console.error("Failed to load profile:", err);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProfile();

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      void refreshProfile();
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [refreshProfile]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const signOut = useCallback(async () => {
    await quizService.signOut();
    setProfile(null);
  }, []);

  return (
    <QuizMasterContext.Provider
      value={{
        profile,
        loading,
        isLiveSupabase: isSupabaseConfigured,
        darkMode,
        toggleDarkMode,
        setProfile,
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </QuizMasterContext.Provider>
  );
}

export function useQuizMaster(): QuizMasterContextValue {
  const ctx = useContext(QuizMasterContext);
  if (!ctx) {
    throw new Error("useQuizMaster must be used inside QuizMasterProvider");
  }
  return ctx;
}
