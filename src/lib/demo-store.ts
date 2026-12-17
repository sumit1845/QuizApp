import type {
  CreateQuestionInput,
  CreateQuizInput,
  LeaderboardEntry,
  Profile,
  Question,
  Quiz,
  QuizAttempt,
  UserRole,
} from "./types";

const STORAGE_KEY = "quizmaster_demo_state_v1";

interface DemoState {
  currentUserId: string | null;
  profiles: Profile[];
  quizzes: Quiz[];
  questions: Question[];
  attempts: QuizAttempt[];
}

const DEMO_TEACHER_ID = "demo-teacher-001";
const DEMO_STUDENT_ID = "demo-student-001";
const DEMO_STUDENT_2_ID = "demo-student-002";

function createInitialState(): DemoState {
  const now = new Date().toISOString();
  return {
    currentUserId: null,
    profiles: [
      {
        id: DEMO_TEACHER_ID,
        email: "teacher@quizmaster.demo",
        full_name: "Dr. Elena Vance",
        role: "teacher",
        department: "Computer Science",
        bio: "Educator building interactive computer science & database assessments.",
        created_at: now,
      },
      {
        id: DEMO_STUDENT_ID,
        email: "student@quizmaster.demo",
        full_name: "Alex Rivera",
        role: "student",
        department: "Software Engineering",
        bio: "Full-stack learner practicing TypeScript, React, and PostgreSQL.",
        created_at: now,
      },
      {
        id: DEMO_STUDENT_2_ID,
        email: "maya@quizmaster.demo",
        full_name: "Maya Lin",
        role: "student",
        department: "Data Engineering",
        bio: "Focused on SQL performance and distributed systems.",
        created_at: now,
      },
    ],
    quizzes: [
      {
        id: "quiz-react-101",
        teacher_id: DEMO_TEACHER_ID,
        title: "Modern Web & React Fundamentals",
        description:
          "Core concepts covering React hooks, state management, TypeScript, and browser rendering.",
        subject: "Web Development",
        difficulty: "medium",
        time_limit_minutes: 15,
        passing_score: 60,
        is_published: true,
        created_at: now,
      },
      {
        id: "quiz-supabase-101",
        teacher_id: DEMO_TEACHER_ID,
        title: "PostgreSQL & Supabase Essentials",
        description:
          "Test your understanding of Postgres relational modeling, Row Level Security, and Supabase Auth.",
        subject: "Databases",
        difficulty: "easy",
        time_limit_minutes: 10,
        passing_score: 70,
        is_published: true,
        created_at: now,
      },
      {
        id: "quiz-algorithms-201",
        teacher_id: DEMO_TEACHER_ID,
        title: "Algorithms & Time Complexity",
        description:
          "Draft quiz on Big-O analysis, graph traversal, and dynamic programming patterns.",
        subject: "Algorithms",
        difficulty: "hard",
        time_limit_minutes: 25,
        passing_score: 65,
        is_published: false,
        created_at: now,
      },
    ],
    questions: [
      {
        id: "q-react-1",
        quiz_id: "quiz-react-101",
        question_text:
          "Which React hook is primarily used to synchronize a component with an external system or subscription?",
        options: ["useMemo", "useEffect", "useRef", "useId"],
        correct_option_index: 1,
        points: 2,
        explanation:
          "useEffect lets you synchronize a component with an external system after rendering.",
        order_index: 1,
        created_at: now,
      },
      {
        id: "q-react-2",
        quiz_id: "quiz-react-101",
        question_text: "What does TanStack Query primarily help manage in a React application?",
        options: [
          "CSS animations",
          "Server state caching and synchronization",
          "File system routing",
          "PostgreSQL migrations",
        ],
        correct_option_index: 1,
        points: 2,
        explanation:
          "TanStack Query manages asynchronous server state, caching, background refetching, and mutations.",
        order_index: 2,
        created_at: now,
      },
      {
        id: "q-react-3",
        quiz_id: "quiz-react-101",
        question_text:
          "In TypeScript, which utility type makes all properties of an object type T optional?",
        options: ["Required<T>", "Readonly<T>", "Partial<T>", "Pick<T, K>"],
        correct_option_index: 2,
        points: 1,
        explanation: "Partial<T> constructs a type with all properties of T set to optional.",
        order_index: 3,
        created_at: now,
      },
      {
        id: "q-supa-1",
        quiz_id: "quiz-supabase-101",
        question_text: "What does Row Level Security (RLS) in PostgreSQL control?",
        options: [
          "Database disk encryption",
          "Which rows a user can select, insert, update, or delete",
          "Connection pool size",
          "Index rebuild frequency",
        ],
        correct_option_index: 1,
        points: 2,
        explanation:
          "RLS policies restrict row-level access per database role and JWT claims such as auth.uid().",
        order_index: 1,
        created_at: now,
      },
      {
        id: "q-supa-2",
        quiz_id: "quiz-supabase-101",
        question_text:
          "Which Supabase function returns the currently authenticated user UUID inside an RLS policy?",
        options: [
          "auth.current_email()",
          "auth.uid()",
          "supabase.user_id()",
          "pg.session_user()",
        ],
        correct_option_index: 1,
        points: 2,
        explanation: "auth.uid() extracts the authenticated user ID from the verified JWT.",
        order_index: 2,
        created_at: now,
      },
      {
        id: "q-alg-1",
        quiz_id: "quiz-algorithms-201",
        question_text: "What is the worst-case time complexity of binary search on a sorted array of n items?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
        correct_option_index: 1,
        points: 3,
        explanation: "Binary search halves the search space on every step, giving O(log n).",
        order_index: 1,
        created_at: now,
      },
    ],
    attempts: [
      {
        id: "attempt-demo-1",
        quiz_id: "quiz-supabase-101",
        student_id: DEMO_STUDENT_2_ID,
        score: 4,
        total_points: 4,
        percentage: 100,
        correct_count: 2,
        total_questions: 2,
        time_taken_seconds: 142,
        answers: { "q-supa-1": 1, "q-supa-2": 1 },
        status: "completed",
        started_at: now,
        completed_at: now,
      },
      {
        id: "attempt-demo-2",
        quiz_id: "quiz-react-101",
        student_id: DEMO_STUDENT_ID,
        score: 4,
        total_points: 5,
        percentage: 80,
        correct_count: 2,
        total_questions: 3,
        time_taken_seconds: 215,
        answers: { "q-react-1": 1, "q-react-2": 1, "q-react-3": 0 },
        status: "completed",
        started_at: now,
        completed_at: now,
      },
    ],
  };
}

function loadState(): DemoState {
  if (typeof window === "undefined") {
    return createInitialState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as DemoState;
  } catch {
    return createInitialState();
  }
}

function saveState(state: DemoState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export const demoStore = {
  getCurrentProfile(): Profile | null {
    const state = loadState();
    if (!state.currentUserId) return null;
    return state.profiles.find((p) => p.id === state.currentUserId) ?? null;
  },

  signInDemo(role: UserRole): Profile {
    const state = loadState();
    const targetId = role === "teacher" ? DEMO_TEACHER_ID : DEMO_STUDENT_ID;
    state.currentUserId = targetId;
    saveState(state);
    return state.profiles.find((p) => p.id === targetId)!;
  },

  signInOrSignUpLocal(params: {
    email: string;
    fullName?: string;
    role?: UserRole;
    mode: "login" | "signup";
  }): Profile {
    const state = loadState();
    const normalizedEmail = params.email.trim().toLowerCase();
    const existing = state.profiles.find((p) => p.email.toLowerCase() === normalizedEmail);

    if (params.mode === "login") {
      if (!existing) {
        throw new Error("Account not found in Demo Mode. Use Sign Up or Quick Demo Login.");
      }
      state.currentUserId = existing.id;
      saveState(state);
      return existing;
    }

    if (existing) {
      state.currentUserId = existing.id;
      saveState(state);
      return existing;
    }

    const newProfile: Profile = {
      id: `demo-${crypto.randomUUID()}`,
      email: normalizedEmail,
      full_name: params.fullName?.trim() || normalizedEmail.split("@")[0] || "User",
      role: params.role ?? "student",
      department: "General Studies",
      bio: "",
      created_at: new Date().toISOString(),
    };
    state.profiles.push(newProfile);
    state.currentUserId = newProfile.id;
    saveState(state);
    return newProfile;
  },

  signOut(): void {
    const state = loadState();
    state.currentUserId = null;
    saveState(state);
  },

  updateProfile(userId: string, patch: Partial<Pick<Profile, "full_name" | "department" | "bio">>): Profile {
    const state = loadState();
    const idx = state.profiles.findIndex((p) => p.id === userId);
    if (idx === -1) throw new Error("Profile not found");
    const updated: Profile = {
      ...state.profiles[idx],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    state.profiles[idx] = updated;
    saveState(state);
    return updated;
  },

  listQuizzes(options: { includeUnpublishedForTeacherId?: string }): Quiz[] {
    const state = loadState();
    const teacherMap = new Map(state.profiles.map((p) => [p.id, p.full_name]));
    return state.quizzes
      .filter(
        (q) =>
          q.is_published ||
          (options.includeUnpublishedForTeacherId &&
            q.teacher_id === options.includeUnpublishedForTeacherId),
      )
      .map((q) => ({
        ...q,
        question_count: state.questions.filter((ques) => ques.quiz_id === q.id).length,
        teacher_name: teacherMap.get(q.teacher_id) ?? "Instructor",
      }))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  createQuiz(teacherId: string, input: CreateQuizInput): Quiz {
    const state = loadState();
    const newQuiz: Quiz = {
      id: `quiz-${crypto.randomUUID()}`,
      teacher_id: teacherId,
      ...input,
      created_at: new Date().toISOString(),
      question_count: 0,
    };
    state.quizzes.unshift(newQuiz);
    saveState(state);
    return newQuiz;
  },

  updateQuiz(quizId: string, patch: Partial<Quiz>): Quiz {
    const state = loadState();
    const idx = state.quizzes.findIndex((q) => q.id === quizId);
    if (idx === -1) throw new Error("Quiz not found");
    state.quizzes[idx] = {
      ...state.quizzes[idx],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    saveState(state);
    return state.quizzes[idx];
  },

  deleteQuiz(quizId: string): void {
    const state = loadState();
    state.quizzes = state.quizzes.filter((q) => q.id !== quizId);
    state.questions = state.questions.filter((q) => q.quiz_id !== quizId);
    state.attempts = state.attempts.filter((a) => a.quiz_id !== quizId);
    saveState(state);
  },

  listQuestions(quizId: string): Question[] {
    const state = loadState();
    return state.questions
      .filter((q) => q.quiz_id === quizId)
      .sort((a, b) => a.order_index - b.order_index);
  },

  addQuestions(inputs: CreateQuestionInput[]): Question[] {
    const state = loadState();
    const created: Question[] = [];
    for (const input of inputs) {
      const existingCount = state.questions.filter((q) => q.quiz_id === input.quiz_id).length;
      const item: Question = {
        id: `q-${crypto.randomUUID()}`,
        quiz_id: input.quiz_id,
        question_text: input.question_text,
        options: input.options,
        correct_option_index: input.correct_option_index,
        points: input.points,
        explanation: input.explanation ?? "",
        order_index: input.order_index ?? existingCount + 1,
        created_at: new Date().toISOString(),
      };
      state.questions.push(item);
      created.push(item);
    }
    saveState(state);
    return created;
  },

  deleteQuestion(questionId: string): void {
    const state = loadState();
    state.questions = state.questions.filter((q) => q.id !== questionId);
    saveState(state);
  },

  submitAttempt(params: {
    quizId: string;
    studentId: string;
    answers: Record<string, number>;
    timeTakenSeconds: number;
  }): QuizAttempt {
    const state = loadState();
    const quiz = state.quizzes.find((q) => q.id === params.quizId);
    if (!quiz) throw new Error("Quiz not found");
    const questions = state.questions.filter((q) => q.quiz_id === params.quizId);

    let score = 0;
    let totalPoints = 0;
    let correctCount = 0;

    for (const q of questions) {
      totalPoints += q.points;
      if (params.answers[q.id] === q.correct_option_index) {
        score += q.points;
        correctCount += 1;
      }
    }

    const percentage = totalPoints > 0 ? Math.round((score / totalPoints) * 1000) / 10 : 0;
    const now = new Date().toISOString();

    const attempt: QuizAttempt = {
      id: `attempt-${crypto.randomUUID()}`,
      quiz_id: params.quizId,
      student_id: params.studentId,
      score,
      total_points: totalPoints,
      percentage,
      correct_count: correctCount,
      total_questions: questions.length,
      time_taken_seconds: params.timeTakenSeconds,
      answers: params.answers,
      status: "completed",
      started_at: now,
      completed_at: now,
    };

    state.attempts.unshift(attempt);
    saveState(state);
    return attempt;
  },

  listAttemptsForStudent(studentId: string): QuizAttempt[] {
    const state = loadState();
    const quizMap = new Map(state.quizzes.map((q) => [q.id, q]));
    return state.attempts
      .filter((a) => a.student_id === studentId)
      .map((a) => {
        const quiz = quizMap.get(a.quiz_id);
        return {
          ...a,
          quiz_title: quiz?.title ?? "Untitled Quiz",
          quiz_subject: quiz?.subject ?? "General",
          passing_score: quiz?.passing_score ?? 60,
        };
      })
      .sort((a, b) => b.completed_at.localeCompare(a.completed_at));
  },

  listAttemptsForTeacher(teacherId: string): QuizAttempt[] {
    const state = loadState();
    const teacherQuizIds = new Set(
      state.quizzes.filter((q) => q.teacher_id === teacherId).map((q) => q.id),
    );
    const quizMap = new Map(state.quizzes.map((q) => [q.id, q]));
    const profileMap = new Map(state.profiles.map((p) => [p.id, p]));

    return state.attempts
      .filter((a) => teacherQuizIds.has(a.quiz_id))
      .map((a) => {
        const quiz = quizMap.get(a.quiz_id);
        const student = profileMap.get(a.student_id);
        return {
          ...a,
          quiz_title: quiz?.title ?? "Untitled Quiz",
          quiz_subject: quiz?.subject ?? "General",
          passing_score: quiz?.passing_score ?? 60,
          student_name: student?.full_name ?? "Student",
          student_email: student?.email ?? "",
        };
      })
      .sort((a, b) => b.completed_at.localeCompare(a.completed_at));
  },

  getLeaderboard(): LeaderboardEntry[] {
    const state = loadState();
    const byStudent = new Map<string, QuizAttempt[]>();
    for (const attempt of state.attempts) {
      const list = byStudent.get(attempt.student_id) ?? [];
      list.push(attempt);
      byStudent.set(attempt.student_id, list);
    }

    const entries: LeaderboardEntry[] = [];
    for (const [studentId, attempts] of byStudent.entries()) {
      const profile = state.profiles.find((p) => p.id === studentId);
      if (!profile) continue;
      const totalScore = attempts.reduce((sum, a) => sum + a.score, 0);
      const avgPct =
        attempts.reduce((sum, a) => sum + Number(a.percentage), 0) / attempts.length;
      const bestPct = Math.max(...attempts.map((a) => Number(a.percentage)));
      entries.push({
        student_id: studentId,
        full_name: profile.full_name,
        department: profile.department,
        attempts_count: attempts.length,
        total_score: totalScore,
        avg_percentage: Math.round(avgPct * 10) / 10,
        best_percentage: Math.round(bestPct * 10) / 10,
      });
    }

    return entries.sort(
      (a, b) =>
        b.total_score - a.total_score ||
        b.avg_percentage - a.avg_percentage ||
        b.attempts_count - a.attempts_count,
    );
  },
};
