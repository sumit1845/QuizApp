import { useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Database,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { quizService } from "../../lib/quiz-service";
import type { UserRole } from "../../lib/types";
import { useQuizMaster } from "./quizmaster-context";

export function LandingView() {
  const { profile, isLiveSupabase, setProfile } = useQuizMaster();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [role, setRole] = useState<UserRole>("student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function goToRoleDashboard(userRole: UserRole) {
    await navigate({
      to: userRole === "teacher" ? "/teacher/dashboard" : "/student/dashboard",
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);

    try {
      if (mode === "login") {
        const loggedIn = await quizService.signInWithEmail(email, password);
        setProfile(loggedIn);
        await goToRoleDashboard(loggedIn.role);
      } else {
        const result = await quizService.signUpWithEmail({
          email,
          password,
          fullName,
          role,
        });
        if (result.needsEmailConfirmation) {
          setNotice(
            "Check your email inbox to confirm your account, then sign in here.",
          );
        } else if (result.profile) {
          setProfile(result.profile);
          await goToRoleDashboard(result.profile.role);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoLogin(demoRole: UserRole) {
    setError(null);
    setBusy(true);
    try {
      const demoProfile = await quizService.signInDemo(demoRole);
      setProfile(demoProfile);
      await goToRoleDashboard(demoProfile.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border bg-card/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">QuizMaster</span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                isLiveSupabase
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              {isLiveSupabase ? "Supabase Connected" : "Demo Mode (Add .env for Live Supabase)"}
            </span>

            {profile && (
              <button
                type="button"
                onClick={() => void goToRoleDashboard(profile.role)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-95 cursor-pointer"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 grid lg:grid-cols-12 gap-10 items-center">
        {/* Hero Column */}
        <section className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary text-secondary-foreground text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            Full-Stack TanStack Start + Supabase PostgreSQL
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">
            Interactive Quizzes, Instant Grading &amp; Live Leaderboards
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Built with separate portals for <strong>Teachers</strong> (create quizzes, add or bulk-upload
            CSV/JSON questions, inspect student analytics) and <strong>Students</strong> (timed quiz
            runner, attempt history, and class leaderboard), backed by Supabase Auth &amp; Row Level Security.
          </p>

          <div className="grid sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-card border border-border space-y-1.5">
              <BookOpen className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-sm">Timed Assessments</h3>
              <p className="text-xs text-muted-foreground">
                Countdown timer, auto-scoring, and instant answer explanations.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-card border border-border space-y-1.5">
              <Users className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-sm">Teacher Studio</h3>
              <p className="text-xs text-muted-foreground">
                Create drafts, bulk-import CSV/JSON questions, and export results.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-card border border-border space-y-1.5">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-sm">Supabase RLS</h3>
              <p className="text-xs text-muted-foreground">
                Role-scoped Postgres policies for profiles, quizzes, and attempts.
              </p>
            </div>
          </div>
        </section>

        {/* Auth Card */}
        <section className="lg:col-span-5">
          <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex p-1 rounded-xl bg-muted">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setNotice(null);
                }}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  mode === "login"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError(null);
                  setNotice(null);
                }}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  mode === "signup"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Account Role
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(["student", "teacher"] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRole(r)}
                          className={`py-2.5 px-3 rounded-xl border text-sm font-semibold capitalize transition-colors cursor-pointer ${
                            role === r
                              ? "border-primary bg-secondary text-secondary-foreground"
                              : "border-border hover:bg-muted"
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={isLiveSupabase ? 6 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-xs font-medium">
                  {error}
                </div>
              )}

              {notice && (
                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{notice}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {busy
                  ? "Please wait..."
                  : mode === "login"
                    ? "Sign In to QuizMaster"
                    : "Create QuizMaster Account"}
              </button>
            </form>

            {!isLiveSupabase && (
              <div className="pt-4 border-t border-border space-y-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-semibold">Instant Local Demo Access</span>
                  <Award className="h-3.5 w-3.5 text-primary" />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDemoLogin("student")}
                    className="py-2 px-3 rounded-xl border border-border bg-secondary/50 hover:bg-secondary text-xs font-semibold cursor-pointer"
                  >
                    Demo Student
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDemoLogin("teacher")}
                    className="py-2 px-3 rounded-xl border border-border bg-secondary/50 hover:bg-secondary text-xs font-semibold cursor-pointer"
                  >
                    Demo Teacher
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
