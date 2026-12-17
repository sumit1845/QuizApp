import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  PlusCircle,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { quizService } from "../../lib/quiz-service";
import type { CreateQuestionInput, Difficulty, Profile, Quiz } from "../../lib/types";
import { AppShell } from "./app-shell";

export function TeacherDashboardView({ profile }: { profile: Profile }) {
  const { data: quizzes = [] } = useQuery({
    queryKey: ["teacher-quizzes", profile.id],
    queryFn: () => quizService.listQuizzes({ includeUnpublishedForTeacherId: profile.id }),
  });

  const { data: attempts = [] } = useQuery({
    queryKey: ["teacher-results", profile.id],
    queryFn: () => quizService.listAttemptsForTeacher(profile.id),
  });

  const publishedCount = quizzes.filter((q) => q.is_published).length;
  const avgScore =
    attempts.length > 0
      ? Math.round(
          (attempts.reduce((sum, a) => sum + Number(a.percentage), 0) / attempts.length) * 10,
        ) / 10
      : 0;

  return (
    <AppShell
      title={`Teacher Studio · ${profile.full_name}`}
      subtitle="Create quizzes, manage question banks, and review student performance."
      activePage="teacher-dashboard"
    >
      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card border border-border rounded-2xl p-5">
            <p className="text-xs font-semibold text-muted-foreground uppercase">Total Quizzes</p>
            <p className="text-3xl font-bold mt-2">{quizzes.length}</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-5">
            <p className="text-xs font-semibold text-muted-foreground uppercase">Published</p>
            <p className="text-3xl font-bold mt-2">{publishedCount}</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-5">
            <p className="text-xs font-semibold text-muted-foreground uppercase">Student Attempts</p>
            <p className="text-3xl font-bold mt-2">{attempts.length}</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-5">
            <p className="text-xs font-semibold text-muted-foreground uppercase">Class Avg Score</p>
            <p className="text-3xl font-bold mt-2">{avgScore}%</p>
          </div>
        </div>

        {/* Quick Actions */}
        <section className="grid md:grid-cols-3 gap-4">
          <Link
            to="/teacher/create-quiz"
            className="bg-card border border-border rounded-2xl p-5 hover:border-primary/50 transition-colors space-y-2"
          >
            <PlusCircle className="h-6 w-6 text-primary" />
            <h3 className="font-bold">Create New Quiz</h3>
            <p className="text-xs text-muted-foreground">
              Configure title, subject, time limit, passing threshold, and publish status.
            </p>
          </Link>
          <Link
            to="/teacher/add-questions"
            className="bg-card border border-border rounded-2xl p-5 hover:border-primary/50 transition-colors space-y-2"
          >
            <FilePlus2 className="h-6 w-6 text-primary" />
            <h3 className="font-bold">Add Questions</h3>
            <p className="text-xs text-muted-foreground">
              Author multiple-choice questions with points and answer explanations.
            </p>
          </Link>
          <Link
            to="/teacher/upload-questions"
            className="bg-card border border-border rounded-2xl p-5 hover:border-primary/50 transition-colors space-y-2"
          >
            <Upload className="h-6 w-6 text-primary" />
            <h3 className="font-bold">Bulk Upload CSV / JSON</h3>
            <p className="text-xs text-muted-foreground">
              Import an entire question bank into any quiz in one click.
            </p>
          </Link>
        </section>

        {/* Recent Student Results */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent Student Submissions</h2>
            <Link to="/teacher/results" className="text-sm font-semibold text-primary hover:underline">
              View all results
            </Link>
          </div>

          {attempts.length === 0 ? (
            <div className="bg-card border border-border rounded-2xl p-8 text-center text-sm text-muted-foreground">
              No student submissions yet.
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Student</th>
                      <th className="px-5 py-3.5 font-semibold">Quiz</th>
                      <th className="px-5 py-3.5 font-semibold">Score</th>
                      <th className="px-5 py-3.5 font-semibold">Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {attempts.slice(0, 6).map((a) => (
                      <tr key={a.id}>
                        <td className="px-5 py-3.5 font-semibold">{a.student_name ?? "Student"}</td>
                        <td className="px-5 py-3.5">{a.quiz_title}</td>
                        <td className="px-5 py-3.5">
                          {a.score} / {a.total_points}
                        </td>
                        <td className="px-5 py-3.5 font-bold">{a.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

export function TeacherCreateQuizView({ profile }: { profile: Profile }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Computer Science");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [timeLimit, setTimeLimit] = useState(15);
  const [passingScore, setPassingScore] = useState(60);
  const [isPublished, setIsPublished] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      quizService.createQuiz(profile.id, {
        title: title.trim(),
        subject: subject.trim() || "General",
        description: description.trim(),
        difficulty,
        time_limit_minutes: Number(timeLimit) || 15,
        passing_score: Number(passingScore) || 60,
        is_published: isPublished,
      }),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: ["teacher-quizzes", profile.id] });
      await queryClient.invalidateQueries({ queryKey: ["student-quizzes"] });
      await navigate({ to: "/teacher/add-questions", search: { quizId: created.id } });
    },
    onError: (err) => {
      setErrorMsg(err instanceof Error ? err.message : "Failed to create quiz.");
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    mutation.mutate();
  }

  return (
    <AppShell
      title="Create Quiz"
      subtitle="Define quiz metadata and immediately start adding questions."
      activePage="teacher-create-quiz"
    >
      <div className="max-w-2xl bg-card border border-border rounded-2xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Quiz Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Data Structures Midterm"
              className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What topics does this quiz cover?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Time Limit (minutes)
              </label>
              <input
                type="number"
                min={1}
                max={180}
                value={timeLimit}
                onChange={(e) => setTimeLimit(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Passing Score (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={passingScore}
                onChange={(e) => setPassingScore(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded border-input accent-primary"
            />
            Publish immediately for students
          </label>

          {errorMsg && <p className="text-xs font-semibold text-destructive">{errorMsg}</p>}

          <button
            type="submit"
            disabled={mutation.isPending}
            className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {mutation.isPending ? "Creating..." : "Create Quiz & Add Questions"}
          </button>
        </form>
      </div>
    </AppShell>
  );
}

export function TeacherAddQuestionsView({ profile }: { profile: Profile }) {
  const queryClient = useQueryClient();
  const search = useSearch({ strict: false }) as { quizId?: string };

  const { data: quizzes = [] } = useQuery({
    queryKey: ["teacher-quizzes", profile.id],
    queryFn: () => quizService.listQuizzes({ includeUnpublishedForTeacherId: profile.id }),
  });

  const [selectedQuizId, setSelectedQuizId] = useState<string>(search?.quizId ?? "");

  useEffect(() => {
    if (search?.quizId) {
      setSelectedQuizId(search.quizId);
    } else if (!selectedQuizId && quizzes.length > 0) {
      setSelectedQuizId(quizzes[0].id);
    }
  }, [search?.quizId, quizzes, selectedQuizId]);

  const { data: questions = [] } = useQuery({
    queryKey: ["quiz-questions", selectedQuizId],
    queryFn: () => quizService.listQuestions(selectedQuizId),
    enabled: Boolean(selectedQuizId),
  });

  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctIdx, setCorrectIdx] = useState(0);
  const [points, setPoints] = useState(2);
  const [explanation, setExplanation] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const addMutation = useMutation({
    mutationFn: () =>
      quizService.addQuestions([
        {
          quiz_id: selectedQuizId,
          question_text: questionText.trim(),
          options: options.map((o) => o.trim()),
          correct_option_index: correctIdx,
          points: Number(points) || 1,
          explanation: explanation.trim(),
        },
      ]),
    onSuccess: async () => {
      setQuestionText("");
      setOptions(["", "", "", ""]);
      setCorrectIdx(0);
      setExplanation("");
      setNotice("Question added to quiz.");
      await queryClient.invalidateQueries({ queryKey: ["quiz-questions", selectedQuizId] });
      await queryClient.invalidateQueries({ queryKey: ["teacher-quizzes", profile.id] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (questionId: string) => quizService.deleteQuestion(questionId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["quiz-questions", selectedQuizId] });
      await queryClient.invalidateQueries({ queryKey: ["teacher-quizzes", profile.id] });
    },
  });

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (!selectedQuizId) return;
    addMutation.mutate();
  }

  return (
    <AppShell
      title="Add Questions"
      subtitle="Select a quiz and add multiple-choice questions."
      activePage="teacher-add-questions"
    >
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-card border border-border rounded-2xl p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Target Quiz
            </label>
            <select
              value={selectedQuizId}
              onChange={(e) => setSelectedQuizId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {quizzes.length === 0 && <option value="">No quizzes created yet</option>}
              {quizzes.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.title} ({q.is_published ? "Published" : "Draft"})
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Question Prompt
              </label>
              <textarea
                required
                rows={2}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Write the question prompt here..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Answer Options (Select the correct option)
              </label>
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="correctOption"
                    checked={correctIdx === idx}
                    onChange={() => setCorrectIdx(idx)}
                    className="h-4 w-4 accent-primary cursor-pointer"
                    aria-label={`Mark option ${idx + 1} correct`}
                  />
                  <input
                    type="text"
                    required
                    value={opt}
                    onChange={(e) => {
                      const next = [...options];
                      next[idx] = e.target.value;
                      setOptions(next);
                    }}
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    className="flex-1 px-3.5 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Points
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={points}
                  onChange={(e) => setPoints(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Explanation (Optional)
                </label>
                <input
                  type="text"
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Why is this answer right?"
                  className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm"
                />
              </div>
            </div>

            {notice && (
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={!selectedQuizId || addMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              {addMutation.isPending ? "Saving..." : "Add Question"}
            </button>
          </form>
        </div>

        {/* Existing Questions */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-bold">
            Questions in Quiz ({questions.length})
          </h2>
          {questions.length === 0 ? (
            <div className="bg-card border border-border rounded-2xl p-6 text-sm text-muted-foreground">
              No questions in this quiz yet.
            </div>
          ) : (
            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="bg-card border border-border rounded-2xl p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold">
                      {idx + 1}. {q.question_text}
                    </p>
                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(q.id)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                      aria-label="Delete question"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    Correct: {q.options[q.correct_option_index]} ({q.points} pts)
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function parseBulkQuestions(raw: string, quizId: string): CreateQuestionInput[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("[")) {
    const parsed = JSON.parse(trimmed) as Array<{
      question_text?: string;
      question?: string;
      options: string[];
      correct_option_index?: number;
      correctIndex?: number;
      points?: number;
      explanation?: string;
    }>;
    if (!Array.isArray(parsed)) throw new Error("JSON must be an array of questions.");
    return parsed.map((item, idx) => {
      const text = (item.question_text ?? item.question ?? "").trim();
      if (!text || !Array.isArray(item.options) || item.options.length < 2) {
        throw new Error(`Invalid question at JSON index ${idx}`);
      }
      const correct = item.correct_option_index ?? item.correctIndex ?? 0;
      return {
        quiz_id: quizId,
        question_text: text,
        options: item.options.map((o) => String(o).trim()),
        correct_option_index: Number(correct),
        points: Number(item.points ?? 1),
        explanation: item.explanation?.trim() ?? "",
      };
    });
  }

  // CSV format: question_text,optionA,optionB,optionC,optionD,correct_index(0-3),points,explanation
  const lines = trimmed.split(/\r?\n/).filter((line) => line.trim().length > 0);
  const startLine =
    lines[0]?.toLowerCase().includes("question") && lines[0].includes(",") ? 1 : 0;

  return lines.slice(startLine).map((line, i) => {
    const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    if (cols.length < 6) {
      throw new Error(
        `CSV line ${startLine + i + 1} needs at least 6 columns: question,optA,optB,optC,optD,correctIndex`,
      );
    }
    const [question_text, optA, optB, optC, optD, correctStr, pointsStr, explanation] = cols;
    const options = [optA, optB, optC, optD].filter(Boolean);
    return {
      quiz_id: quizId,
      question_text,
      options,
      correct_option_index: Math.max(0, Math.min(options.length - 1, Number(correctStr) || 0)),
      points: Math.max(1, Number(pointsStr) || 1),
      explanation: explanation ?? "",
    };
  });
}

const SAMPLE_JSON = `[
  {
    "question_text": "Which HTTP status code represents Created?",
    "options": ["200", "201", "204", "400"],
    "correct_option_index": 1,
    "points": 2,
    "explanation": "201 Created indicates a new resource was created."
  }
]`;

export function TeacherUploadQuestionsView({ profile }: { profile: Profile }) {
  const queryClient = useQueryClient();
  const search = useSearch({ strict: false }) as { quizId?: string };

  const { data: quizzes = [] } = useQuery({
    queryKey: ["teacher-quizzes", profile.id],
    queryFn: () => quizService.listQuizzes({ includeUnpublishedForTeacherId: profile.id }),
  });

  const [selectedQuizId, setSelectedQuizId] = useState(search?.quizId ?? "");
  const [rawInput, setRawInput] = useState(SAMPLE_JSON);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (search?.quizId) {
      setSelectedQuizId(search.quizId);
    } else if (!selectedQuizId && quizzes.length > 0) {
      setSelectedQuizId(quizzes[0].id);
    }
  }, [search?.quizId, quizzes, selectedQuizId]);

  const parsedPreview = useMemo(() => {
    if (!selectedQuizId) return { items: [] as CreateQuestionInput[], error: null as string | null };
    try {
      return { items: parseBulkQuestions(rawInput, selectedQuizId), error: null };
    } catch (err) {
      return {
        items: [] as CreateQuestionInput[],
        error: err instanceof Error ? err.message : "Invalid format",
      };
    }
  }, [rawInput, selectedQuizId]);

  const uploadMutation = useMutation({
    mutationFn: () => quizService.addQuestions(parsedPreview.items),
    onSuccess: async (inserted) => {
      setSuccessMsg(`Imported ${inserted.length} question(s) successfully.`);
      setErrorMsg(null);
      await queryClient.invalidateQueries({ queryKey: ["quiz-questions", selectedQuizId] });
      await queryClient.invalidateQueries({ queryKey: ["teacher-quizzes", profile.id] });
    },
    onError: (err) => {
      setErrorMsg(err instanceof Error ? err.message : "Failed to import questions.");
      setSuccessMsg(null);
    },
  });

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawInput(text);
  }

  return (
    <AppShell
      title="Bulk Upload Questions"
      subtitle="Paste or upload a JSON or CSV question bank into any quiz."
      activePage="teacher-upload-questions"
    >
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-card border border-border rounded-2xl p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Target Quiz
              </label>
              <select
                value={selectedQuizId}
                onChange={(e) => setSelectedQuizId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm"
              >
                {quizzes.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Load .json or .csv file
              </label>
              <input
                type="file"
                accept=".json,.csv,.txt"
                onChange={(e) => void handleFileChange(e)}
                className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-secondary file:text-secondary-foreground file:font-semibold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              JSON Array or CSV Rows
            </label>
            <textarea
              rows={11}
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border border-input bg-background font-mono text-xs focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="text-xs text-muted-foreground">
              CSV columns: question_text,optionA,optionB,optionC,optionD,correct_index(0-3),points,explanation
            </p>
          </div>

          {(parsedPreview.error || errorMsg) && (
            <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-xs font-medium">
              {parsedPreview.error ?? errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {successMsg}
            </div>
          )}

          <button
            type="button"
            disabled={
              !selectedQuizId ||
              Boolean(parsedPreview.error) ||
              parsedPreview.items.length === 0 ||
              uploadMutation.isPending
            }
            onClick={() => uploadMutation.mutate()}
            className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            {uploadMutation.isPending
              ? "Importing..."
              : `Import ${parsedPreview.items.length} Question(s)`}
          </button>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-bold">
            Parsed Preview ({parsedPreview.items.length})
          </h2>
          <div className="space-y-3">
            {parsedPreview.items.map((item, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl p-4 space-y-1.5">
                <p className="text-sm font-semibold">
                  {i + 1}. {item.question_text}
                </p>
                <p className="text-xs text-muted-foreground">
                  Options: {item.options.join(" | ")}
                </p>
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Correct: {item.options[item.correct_option_index]} · {item.points} pts
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export function TeacherManageQuizzesView({ profile }: { profile: Profile }) {
  const queryClient = useQueryClient();

  const { data: quizzes = [], isLoading } = useQuery({
    queryKey: ["teacher-quizzes", profile.id],
    queryFn: () => quizService.listQuizzes({ includeUnpublishedForTeacherId: profile.id }),
  });

  const togglePublishMutation = useMutation({
    mutationFn: (quiz: Quiz) =>
      quizService.updateQuiz(quiz.id, { is_published: !quiz.is_published }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["teacher-quizzes", profile.id] });
      await queryClient.invalidateQueries({ queryKey: ["student-quizzes"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (quizId: string) => quizService.deleteQuiz(quizId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["teacher-quizzes", profile.id] });
      await queryClient.invalidateQueries({ queryKey: ["student-quizzes"] });
    },
  });

  return (
    <AppShell
      title="Manage Quizzes"
      subtitle="Publish drafts, add questions, or remove outdated quizzes."
      activePage="teacher-manage-quizzes"
    >
      <div className="space-y-4">
        <div className="flex justify-end">
          <Link
            to="/teacher/create-quiz"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
          >
            <PlusCircle className="h-4 w-4" />
            New Quiz
          </Link>
        </div>

        {isLoading ? (
          <div className="text-sm text-muted-foreground">Loading quizzes...</div>
        ) : quizzes.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-10 text-center text-sm text-muted-foreground">
            You have not created any quizzes yet.
          </div>
        ) : (
          <div className="grid gap-4">
            {quizzes.map((quiz) => (
              <div
                key={quiz.id}
                className="bg-card border border-border rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-bold text-base">{quiz.title}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        quiz.is_published
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {quiz.is_published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {quiz.subject} · {quiz.difficulty} · {quiz.question_count ?? 0} questions ·{" "}
                    {quiz.time_limit_minutes}m · Pass {quiz.passing_score}%
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to="/teacher/add-questions"
                    search={{ quizId: quiz.id }}
                    className="px-3.5 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-muted"
                  >
                    Questions
                  </Link>
                  <button
                    type="button"
                    onClick={() => togglePublishMutation.mutate(quiz)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-muted cursor-pointer"
                  >
                    {quiz.is_published ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Publish
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(quiz.id)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-destructive hover:bg-destructive/10 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

export function TeacherResultsView({ profile }: { profile: Profile }) {
  const [quizFilter, setQuizFilter] = useState("all");

  const { data: quizzes = [] } = useQuery({
    queryKey: ["teacher-quizzes", profile.id],
    queryFn: () => quizService.listQuizzes({ includeUnpublishedForTeacherId: profile.id }),
  });

  const { data: attempts = [], isLoading } = useQuery({
    queryKey: ["teacher-results", profile.id],
    queryFn: () => quizService.listAttemptsForTeacher(profile.id),
  });

  const filtered = useMemo(
    () =>
      quizFilter === "all"
        ? attempts
        : attempts.filter((a) => a.quiz_id === quizFilter),
    [attempts, quizFilter],
  );

  function exportCsv() {
    const header = "Student,Email,Quiz,Score,TotalPoints,Percentage,TimeSeconds,CompletedAt";
    const rows = filtered.map((a) =>
      [
        `"${(a.student_name ?? "Student").replace(/"/g, '""')}"`,
        `"${(a.student_email ?? "").replace(/"/g, '""')}"`,
        `"${(a.quiz_title ?? "Quiz").replace(/"/g, '""')}"`,
        a.score,
        a.total_points,
        a.percentage,
        a.time_taken_seconds,
        a.completed_at,
      ].join(","),
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "quizmaster-results.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell
      title="Student Results"
      subtitle="Analyze student scores and export grades to CSV."
      activePage="teacher-results"
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <select
            value={quizFilter}
            onChange={(e) => setQuizFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-input bg-card text-sm"
          >
            <option value="all">All Quizzes</option>
            {quizzes.map((q) => (
              <option key={q.id} value={q.id}>
                {q.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={exportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>

        {isLoading ? (
          <div className="text-sm text-muted-foreground">Loading results...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-10 text-center text-sm text-muted-foreground">
            No student attempts found for this filter.
          </div>
        ) : (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Student</th>
                    <th className="px-5 py-3.5 font-semibold">Quiz</th>
                    <th className="px-5 py-3.5 font-semibold">Score</th>
                    <th className="px-5 py-3.5 font-semibold">Percentage</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((a) => {
                    const passed = Number(a.percentage) >= (a.passing_score ?? 60);
                    return (
                      <tr key={a.id} className="hover:bg-muted/30">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold">{a.student_name ?? "Student"}</p>
                          <p className="text-xs text-muted-foreground">{a.student_email}</p>
                        </td>
                        <td className="px-5 py-3.5">{a.quiz_title}</td>
                        <td className="px-5 py-3.5">
                          {a.score} / {a.total_points}
                        </td>
                        <td className="px-5 py-3.5 font-bold">{a.percentage}%</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              passed
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                            }`}
                          >
                            {passed ? "Passed" : "Failed"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
