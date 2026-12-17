import { Link } from "@tanstack/react-router";
import type { QuizMasterPageKind } from "../../lib/types";
import { LandingView } from "./landing-view";
import { useQuizMaster } from "./quizmaster-context";
import {
  StudentDashboardView,
  StudentLeaderboardView,
  StudentProfileView,
  StudentQuizzesView,
  StudentTakeQuizView,
} from "./student-views";
import {
  TeacherAddQuestionsView,
  TeacherCreateQuizView,
  TeacherDashboardView,
  TeacherManageQuizzesView,
  TeacherResultsView,
  TeacherUploadQuestionsView,
} from "./teacher-views";

export function quizMasterHead(title: string) {
  return {
    meta: [{ title: `${title} · QuizMaster` }],
  };
}

export function QuizMasterPage({ page }: { page: QuizMasterPageKind }) {
  const { profile, loading } = useQuizMaster();

  if (page === "landing") {
    return <LandingView />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground text-sm">
        Loading QuizMaster session...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold">Sign in required</h1>
          <p className="text-sm text-muted-foreground">
            Please sign in to access your QuizMaster portal.
          </p>
          <Link
            to="/"
            className="inline-flex px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const isTeacherRoute = page.startsWith("teacher-");
  if (isTeacherRoute && profile.role !== "teacher") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold">Teacher access only</h1>
          <p className="text-sm text-muted-foreground">
            You are signed in as a student. Return to your student dashboard or sign out to switch accounts.
          </p>
          <Link
            to="/student/dashboard"
            className="inline-flex px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
          >
            Student Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!isTeacherRoute && profile.role === "teacher") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold">Student portal</h1>
          <p className="text-sm text-muted-foreground">
            You are currently signed in as a teacher. Open your Teacher Studio instead.
          </p>
          <Link
            to="/teacher/dashboard"
            className="inline-flex px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
          >
            Teacher Studio
          </Link>
        </div>
      </div>
    );
  }

  switch (page) {
    case "student-dashboard":
      return <StudentDashboardView profile={profile} />;
    case "student-quizzes":
      return <StudentQuizzesView />;
    case "student-take-quiz":
      return <StudentTakeQuizView profile={profile} />;
    case "student-leaderboard":
      return <StudentLeaderboardView profile={profile} />;
    case "student-profile":
      return <StudentProfileView profile={profile} />;
    case "teacher-dashboard":
      return <TeacherDashboardView profile={profile} />;
    case "teacher-create-quiz":
      return <TeacherCreateQuizView profile={profile} />;
    case "teacher-add-questions":
      return <TeacherAddQuestionsView profile={profile} />;
    case "teacher-upload-questions":
      return <TeacherUploadQuestionsView profile={profile} />;
    case "teacher-manage-quizzes":
      return <TeacherManageQuizzesView profile={profile} />;
    case "teacher-results":
      return <TeacherResultsView profile={profile} />;
    default:
      return <LandingView />;
  }
}
