import { Link, useNavigate } from "@tanstack/react-router";
import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Database,
  FilePlus2,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PlusCircle,
  Sun,
  Upload,
  User,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import type { QuizMasterPageKind } from "../../lib/types";
import { useQuizMaster } from "./quizmaster-context";

interface NavItem {
  label: string;
  to: string;
  page: QuizMasterPageKind;
  icon: typeof LayoutDashboard;
}

const STUDENT_NAV: NavItem[] = [
  { label: "Dashboard", to: "/student/dashboard", page: "student-dashboard", icon: LayoutDashboard },
  { label: "Available Quizzes", to: "/student/quizzes", page: "student-quizzes", icon: BookOpen },
  { label: "Take Quiz & Attempts", to: "/student/attempts", page: "student-take-quiz", icon: ClipboardCheck },
  { label: "Leaderboard", to: "/student/leaderboard", page: "student-leaderboard", icon: Award },
  { label: "Profile", to: "/student/profile", page: "student-profile", icon: User },
];

const TEACHER_NAV: NavItem[] = [
  { label: "Dashboard", to: "/teacher/dashboard", page: "teacher-dashboard", icon: LayoutDashboard },
  { label: "Create Quiz", to: "/teacher/create-quiz", page: "teacher-create-quiz", icon: PlusCircle },
  { label: "Add Questions", to: "/teacher/add-questions", page: "teacher-add-questions", icon: FilePlus2 },
  { label: "Bulk Upload", to: "/teacher/upload-questions", page: "teacher-upload-questions", icon: Upload },
  { label: "Manage Quizzes", to: "/teacher/manage-quizzes", page: "teacher-manage-quizzes", icon: FolderKanban },
  { label: "Student Results", to: "/teacher/results", page: "teacher-results", icon: BarChart3 },
];

export function AppShell({
  title,
  subtitle,
  activePage,
  children,
}: {
  title: string;
  subtitle?: string;
  activePage: QuizMasterPageKind;
  children: ReactNode;
}) {
  const { profile, isLiveSupabase, darkMode, toggleDarkMode, signOut } = useQuizMaster();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = profile?.role === "teacher" ? TEACHER_NAV : STUDENT_NAV;

  async function handleSignOut() {
    await signOut();
    await navigate({ to: "/" });
  }

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-68 bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-sidebar-primary text-sidebar-primary-foreground flex items-center justify-center shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold tracking-tight text-base leading-none">QuizMaster</p>
              <p className="text-xs text-sidebar-foreground/65 mt-1 capitalize">
                {profile?.role ?? "Portal"} Workspace
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-sidebar-accent"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.page;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border space-y-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-sidebar-accent/70 text-xs">
            <Database className="h-3.5 w-3.5 shrink-0 text-sidebar-primary" />
            <span className="truncate">
              {isLiveSupabase ? "Supabase Postgres Connected" : "Local Demo Mode (No .env)"}
            </span>
          </div>

          {profile && (
            <div className="px-2">
              <p className="text-sm font-semibold truncate">{profile.full_name}</p>
              <p className="text-xs text-sidebar-foreground/65 truncate">{profile.email}</p>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-sidebar-accent hover:bg-sidebar-accent/80 transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {darkMode ? "Light" : "Dark"}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-destructive/15 text-red-200 hover:bg-destructive/25 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-card/85 backdrop-blur border-b border-border px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-border hover:bg-muted"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight truncate">{title}</h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-muted-foreground truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <span
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
              isLiveSupabase
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isLiveSupabase ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            {isLiveSupabase ? "Supabase Live" : "Demo Mode"}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
