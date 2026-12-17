import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Play,
  Search,
  Trophy,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { quizService } from "../../lib/quiz-service";
import type { Profile, Question, Quiz, QuizAttempt } from "../../lib/types";
import { AppShell } from "./app-shell";
import { useQuizMaster } from "./quizmaster-context";

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

function difficultyBadge(difficulty: Quiz["difficulty"]): string {
  switch (difficulty) {
    case "easy":
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
    case "hard":
      return "bg-rose-500/15 text-rose-700 dark:text-rose-300";
    default:
      return "bg-amber-500/15 text-amber-700 dark:text-amber-300";
  }
}

export function StudentDashboardView({ profile }: { profile: Profile }) {
  const { data: quizzes = [] } = useQuery({
    queryKey: ["student-quizzes"],
    queryFn: () => quizService.listQuizzes(),
  });

  const { data: attempts = [] } = useQuery({
    queryKey: ["student-attempts", profile.id],
    queryFn: () => quizService.listAttemptsForStudent(profile.id),
  });

  const avgScore =
    attempts.length > 0
      ? Math.round(
          (attempts.reduce((sum, a) => sum + Number(a.percentage), 0) / attempts.length) * 10,
        ) / 10
      : 0;
  const bestScore =
    attempts.length > 0 ? Math.max(...attempts.map((a) => Number(a.percentage))) : 0;
  const totalPoints = attempts.reduce((sum, a) => sum + a.score, 0);

  return (
    <AppShell
      title={`Welcome back, ${profile.full_name}`}
      subtitle="Track your quiz progress, launch assessments, and climb the leaderboard."
      activePage="student-dashboard"
    >
      <div className="space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card border border-border rounded-2xl p-5">
            <p className="text-xs font-semibold text-muted-foreground uppercase">Quizzes Available</p>
            <p className="text-3xl font-bold mt-2">{quizzes.length}</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-5">
            <p className="text-xs font-semibold text-muted-foreground uppercase">Completed Attempts</p>
            <p className="text-3xl font-bold mt-2">{attempts.length}</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-5">
            <p className="text-xs font-semibold text-muted-foreground uppercase">Average Score</p>
            <p className="text-3xl font-bold mt-2">{avgScore}%</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-5">
            <p className="text-xs font-semibold text-muted-foreground uppercase">Total Points</p>
            <p className="text-3xl font-bold mt-2">{totalPoints}</p>
            <p className="text-xs text-muted-foreground mt-1">Best: {bestScore}%</p>
          </div>
        </div>

        {/* Recommended Quizzes */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Ready to Take</h2>
            <Link
              to="/student/quizzes"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Browse all quizzes
            </Link>
          </div>

          {quizzes.length === 0 ? (
            <div className="bg-card border border-border rounded-2xl p-8 text-center text-sm text-muted-foreground">
              No published quizzes yet. Ask a teacher to publish one!
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {quizzes.slice(0, 3).map((quiz) => (
                <div
                  key={quiz.id}
                  className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-primary">{quiz.subject}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${difficultyBadge(
                          quiz.difficulty,
                        )}`}
                      >
                        {quiz.difficulty}
                      </span>
                    </div>
                    <h3 className="font-bold text-base">{quiz.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{quiz.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-border text-xs text-muted-foreground">
                    <span>
                      {quiz.question_count ?? 0} questions · {quiz.time_limit_minutes}m
                    </span>
                    <Link
                      to="/student/attempts"
                      search={{ quizId: quiz.id }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-95"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Start
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Attempts */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold">Recent Attempts</h2>
          <AttemptsTable attempts={attempts.slice(0, 5)} />
        </section>
      </div>
    </AppShell>
  );
}

export function StudentQuizzesView() {
  const [searchTerm, setSearchTerm] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");

  const { data: quizzes = [], isLoading } = useQuery({
    queryKey: ["student-quizzes"],
    queryFn: () => quizService.listQuizzes(),
  });

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return quizzes.filter((quiz) => {
      const matchesDifficulty =
        difficultyFilter === "all" || quiz.difficulty === difficultyFilter;
      const matchesSearch =
        !q ||
        quiz.title.toLowerCase().includes(q) ||
        quiz.subject.toLowerCase().includes(q) ||
        quiz.description.toLowerCase().includes(q);
      return matchesDifficulty && matchesSearch;
    });
  }, [quizzes, searchTerm, difficultyFilter]);

  return (
    <AppShell
      title="Available Quizzes"
      subtitle="Choose any published assessment to test your skills."
      activePage="student-quizzes"
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title or subject..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-input bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-input bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        {isLoading ? (
          <div className="text-sm text-muted-foreground">Loading quizzes...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-10 text-center text-sm text-muted-foreground">
            No matching quizzes found.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((quiz) => (
              <div
                key={quiz.id}
                className="bg-card border border-border rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-xs"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-primary uppercase tracking-wide">
                      {quiz.subject}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${difficultyBadge(
                        quiz.difficulty,
                      )}`}
                    >
                      {quiz.difficulty}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold leading-snug">{quiz.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {quiz.description || "No description provided."}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-border">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" />
                      {quiz.question_count ?? 0} questions
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {quiz.time_limit_minutes} min
                    </span>
                    <span>Pass: {quiz.passing_score}%</span>
                  </div>

                  <Link
                    to="/student/attempts"
                    search={{ quizId: quiz.id }}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-95"
                  >
                    <Play className="h-4 w-4" />
                    Take Quiz
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

export function StudentTakeQuizView({ profile }: { profile: Profile }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { quizId?: string };
  const selectedQuizId = search?.quizId;

  const { data: quizzes = [] } = useQuery({
    queryKey: ["student-quizzes"],
    queryFn: () => quizService.listQuizzes(),
  });

  const { data: attempts = [] } = useQuery({
    queryKey: ["student-attempts", profile.id],
    queryFn: () => quizService.listAttemptsForStudent(profile.id),
  });

  const activeQuiz = useMemo(
    () => quizzes.find((q) => q.id === selectedQuizId) ?? null,
    [quizzes, selectedQuizId],
  );

  const { data: questions = [], isLoading: loadingQuestions } = useQuery({
    queryKey: ["quiz-questions", activeQuiz?.id],
    queryFn: () => quizService.listQuestions(activeQuiz!.id),
    enabled: Boolean(activeQuiz?.id),
  });

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [submittedAttempt, setSubmittedAttempt] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    if (!activeQuiz) return;
    setAnswers({});
    setCurrentIdx(0);
    setSubmittedAttempt(null);
    setSecondsLeft(activeQuiz.time_limit_minutes * 60);
    setElapsedSeconds(0);
  }, [activeQuiz?.id]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!activeQuiz) throw new Error("No quiz selected");
      return quizService.submitAttempt({
        quizId: activeQuiz.id,
        studentId: profile.id,
        answers,
        timeTakenSeconds: elapsedSeconds,
      });
    },
    onSuccess: (attempt) => {
      setSubmittedAttempt(attempt);
      void queryClient.invalidateQueries({ queryKey: ["student-attempts", profile.id] });
      void queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
    },
  });

  useEffect(() => {
    if (!activeQuiz || submittedAttempt || questions.length === 0) return;

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          if (!submitMutation.isPending) {
            submitMutation.mutate();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [activeQuiz, submittedAttempt, questions.length]);

  const currentQuestion: Question | undefined = questions[currentIdx];

  return (
    <AppShell
      title={activeQuiz ? activeQuiz.title : "Take Quiz & Attempt History"}
      subtitle={
        activeQuiz
          ? `${activeQuiz.subject} · Passing Score ${activeQuiz.passing_score}%`
          : "Select a quiz to start or review your completed attempts."
      }
      activePage="student-take-quiz"
    >
      <div className="space-y-8">
        {/* Quiz Runner or Result */}
        {activeQuiz ? (
          loadingQuestions ? (
            <div className="bg-card border border-border rounded-2xl p-8 text-sm text-muted-foreground">
              Loading quiz questions...
            </div>
          ) : questions.length === 0 ? (
            <div className="bg-card border border-border rounded-2xl p-8 space-y-4 text-center">
              <p className="text-sm text-muted-foreground">
                This quiz has no questions yet.
              </p>
              <Link
                to="/student/quizzes"
                className="inline-flex px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
              >
                Choose another quiz
              </Link>
            </div>
          ) : submittedAttempt ? (
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2">
                    {submittedAttempt.percentage >= activeQuiz.passing_score ? (
                      <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                    ) : (
                      <XCircle className="h-6 w-6 text-rose-500" />
                    )}
                    <h2 className="text-2xl font-bold">
                      {submittedAttempt.percentage >= activeQuiz.passing_score
                        ? "Quiz Passed!"
                        : "Keep Practicing!"}
                    </h2>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    You scored {submittedAttempt.score} / {submittedAttempt.total_points} points (
                    {submittedAttempt.percentage}%) in{" "}
                    {formatDuration(submittedAttempt.time_taken_seconds)}.
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedAttempt(null);
                      setAnswers({});
                      setCurrentIdx(0);
                      setSecondsLeft(activeQuiz.time_limit_minutes * 60);
                      setElapsedSeconds(0);
                    }}
                    className="px-4 py-2 rounded-xl border border-border text-sm font-semibold hover:bg-muted cursor-pointer"
                  >
                    Retake Quiz
                  </button>
                  <button
                    type="button"
                    onClick={() => void navigate({ to: "/student/attempts" })}
                    className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold cursor-pointer"
                  >
                    All Attempts
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-bold text-base">Answer Review</h3>
                {questions.map((q, idx) => {
                  const chosen = submittedAttempt.answers[q.id];
                  const isCorrect = chosen === q.correct_option_index;
                  return (
                    <div
                      key={q.id}
                      className={`p-4 rounded-xl border ${
                        isCorrect
                          ? "border-emerald-500/35 bg-emerald-500/5"
                          : "border-rose-500/35 bg-rose-500/5"
                      } space-y-2`}
                    >
                      <p className="font-semibold text-sm">
                        {idx + 1}. {q.question_text}
                      </p>
                      <p className="text-xs">
                        Your answer:{" "}
                        <span className="font-semibold">
                          {chosen !== undefined ? q.options[chosen] : "Not answered"}
                        </span>{" "}
                        · Correct answer:{" "}
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {q.options[q.correct_option_index]}
                        </span>
                      </p>
                      {q.explanation && (
                        <p className="text-xs text-muted-foreground">{q.explanation}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 space-y-6">
              {/* Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="text-sm font-semibold">
                  Question {currentIdx + 1} of {questions.length}
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-secondary text-secondary-foreground text-sm font-bold">
                  <Clock className="h-4 w-4" />
                  {formatDuration(secondsLeft)}
                </div>
              </div>

              {/* Progress */}
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
                />
              </div>

              {currentQuestion && (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-bold">{currentQuestion.question_text}</h2>
                    <span className="shrink-0 px-2.5 py-1 rounded-lg bg-muted text-xs font-semibold">
                      {currentQuestion.points} pts
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {currentQuestion.options.map((option, optIdx) => {
                      const selected = answers[currentQuestion.id] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [currentQuestion.id]: optIdx,
                            }))
                          }
                          className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer flex items-center gap-3 ${
                            selected
                              ? "border-primary bg-secondary text-secondary-foreground"
                              : "border-border hover:bg-muted/60"
                          }`}
                        >
                          <span
                            className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold border ${
                              selected
                                ? "bg-primary text-primary-foreground border-primary"
                                : "border-border"
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-border">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-xl border border-border text-sm font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>

                <div className="flex items-center gap-2">
                  {currentIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => i + 1)}
                      className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold cursor-pointer"
                    >
                      Next Question
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={submitMutation.isPending}
                      onClick={() => submitMutation.mutate()}
                      className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                    >
                      {submitMutation.isPending ? "Submitting..." : "Submit Quiz"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        ) : (
          <div className="bg-card border border-border rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-base">Start a New Quiz</h2>
              <p className="text-sm text-muted-foreground">
                Pick a published quiz from the catalog to begin a timed attempt.
              </p>
            </div>
            <Link
              to="/student/quizzes"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
            >
              <Play className="h-4 w-4" />
              Browse Quizzes
            </Link>
          </div>
        )}

        {/* Attempt History */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold">My Attempt History</h2>
          <AttemptsTable attempts={attempts} />
        </section>
      </div>
    </AppShell>
  );
}

function AttemptsTable({ attempts }: { attempts: QuizAttempt[] }) {
  if (attempts.length === 0) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center text-sm text-muted-foreground">
        No quiz attempts recorded yet.
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Quiz</th>
              <th className="px-5 py-3.5 font-semibold">Score</th>
              <th className="px-5 py-3.5 font-semibold">Accuracy</th>
              <th className="px-5 py-3.5 font-semibold">Duration</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {attempts.map((a) => {
              const passed = Number(a.percentage) >= (a.passing_score ?? 60);
              return (
                <tr key={a.id} className="hover:bg-muted/30">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold">{a.quiz_title}</p>
                    <p className="text-xs text-muted-foreground">{a.quiz_subject}</p>
                  </td>
                  <td className="px-5 py-3.5 font-medium">
                    {a.score} / {a.total_points} pts
                  </td>
                  <td className="px-5 py-3.5 font-semibold">{a.percentage}%</td>
                  <td className="px-5 py-3.5 text-muted-foreground">
                    {formatDuration(a.time_taken_seconds)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        passed
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                      }`}
                    >
                      {passed ? "Passed" : "Needs Review"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StudentLeaderboardView({ profile }: { profile: Profile }) {
  const { data: entries = [], isLoading } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: () => quizService.getLeaderboard(),
  });

  return (
    <AppShell
      title="Leaderboard"
      subtitle="Top performers ranked by total points and average score."
      activePage="student-leaderboard"
    >
      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading leaderboard...</div>
      ) : entries.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-10 text-center text-sm text-muted-foreground">
          Complete a quiz to appear on the leaderboard!
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Rank</th>
                  <th className="px-5 py-3.5 font-semibold">Student</th>
                  <th className="px-5 py-3.5 font-semibold">Department</th>
                  <th className="px-5 py-3.5 font-semibold">Attempts</th>
                  <th className="px-5 py-3.5 font-semibold">Avg Score</th>
                  <th className="px-5 py-3.5 font-semibold">Total Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {entries.map((entry, idx) => {
                  const isMe = entry.student_id === profile.id;
                  return (
                    <tr
                      key={entry.student_id}
                      className={isMe ? "bg-secondary/50" : "hover:bg-muted/30"}
                    >
                      <td className="px-5 py-3.5 font-bold">
                        <span className="inline-flex items-center gap-1.5">
                          {idx === 0 ? (
                            <Trophy className="h-4 w-4 text-amber-500" />
                          ) : idx < 3 ? (
                            <Award className="h-4 w-4 text-primary" />
                          ) : null}
                          #{idx + 1}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold">
                        {entry.full_name} {isMe && <span className="text-xs text-primary">(You)</span>}
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground">{entry.department}</td>
                      <td className="px-5 py-3.5">{entry.attempts_count}</td>
                      <td className="px-5 py-3.5 font-semibold">{entry.avg_percentage}%</td>
                      <td className="px-5 py-3.5 font-bold text-primary">{entry.total_score}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export function StudentProfileView({ profile }: { profile: Profile }) {
  const { setProfile } = useQuizMaster();
  const [fullName, setFullName] = useState(profile.full_name);
  const [department, setDepartment] = useState(profile.department);
  const [bio, setBio] = useState(profile.bio);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      quizService.updateProfile(profile.id, {
        full_name: fullName.trim(),
        department: department.trim(),
        bio: bio.trim(),
      }),
    onSuccess: (updated) => {
      setProfile(updated);
      setSavedMsg("Profile saved successfully.");
      setErrorMsg(null);
    },
    onError: (err) => {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save profile.");
      setSavedMsg(null);
    },
  });

  function handleSave(e: FormEvent) {
    e.preventDefault();
    mutation.mutate();
  }

  return (
    <AppShell
      title="Student Profile"
      subtitle="Manage your personal information and academic department."
      activePage="student-profile"
    >
      <div className="max-w-2xl bg-card border border-border rounded-2xl p-6 sm:p-8">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Email
              </label>
              <input
                type="email"
                disabled
                value={profile.email}
                className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-muted text-sm text-muted-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Role
              </label>
              <input
                type="text"
                disabled
                value={profile.role}
                className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-muted text-sm capitalize text-muted-foreground"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Department / Track
            </label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {savedMsg && (
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {savedMsg}
            </p>
          )}
          {errorMsg && <p className="text-xs font-semibold text-destructive">{errorMsg}</p>}

          <button
            type="submit"
            disabled={mutation.isPending}
            className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {mutation.isPending ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </AppShell>
  );
}
