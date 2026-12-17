import { demoStore } from "./demo-store";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";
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

async function ensureSupabaseProfile(userId: string, email: string, metadata?: Record<string, unknown>): Promise<Profile> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase is not configured");

  const { data: existing, error: selectErr } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (selectErr) throw selectErr;
  if (existing) return existing as Profile;

  const fallbackRole: UserRole =
    metadata?.role === "teacher" ? "teacher" : "student";
  const fallbackName =
    typeof metadata?.full_name === "string" && metadata.full_name.trim()
      ? metadata.full_name.trim()
      : email.split("@")[0] || "User";

  const { data: inserted, error: insertErr } = await supabase
    .from("profiles")
    .upsert({
      id: userId,
      email,
      full_name: fallbackName,
      role: fallbackRole,
    })
    .select("*")
    .single();

  if (insertErr) throw insertErr;
  return inserted as Profile;
}

export const quizService = {
  isLiveSupabase(): boolean {
    return isSupabaseConfigured;
  },

  async getSessionProfile(): Promise<Profile | null> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return demoStore.getCurrentProfile();
    }

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;

    return ensureSupabaseProfile(
      data.user.id,
      data.user.email ?? "",
      data.user.user_metadata,
    );
  },

  async signInWithEmail(email: string, password: string): Promise<Profile> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return demoStore.signInOrSignUpLocal({ email, mode: "login" });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error("Sign in did not return a user session.");

    return ensureSupabaseProfile(
      data.user.id,
      data.user.email ?? email,
      data.user.user_metadata,
    );
  },

  async signUpWithEmail(params: {
    email: string;
    password: string;
    fullName: string;
    role: UserRole;
  }): Promise<{ profile: Profile | null; needsEmailConfirmation: boolean }> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      const profile = demoStore.signInOrSignUpLocal({
        email: params.email,
        fullName: params.fullName,
        role: params.role,
        mode: "signup",
      });
      return { profile, needsEmailConfirmation: false };
    }

    const { data, error } = await supabase.auth.signUp({
      email: params.email.trim(),
      password: params.password,
      options: {
        data: {
          full_name: params.fullName.trim(),
          role: params.role,
        },
      },
    });
    if (error) throw new Error(error.message);

    if (!data.session || !data.user) {
      return { profile: null, needsEmailConfirmation: true };
    }

    const profile = await ensureSupabaseProfile(
      data.user.id,
      data.user.email ?? params.email,
      data.user.user_metadata,
    );
    return { profile, needsEmailConfirmation: false };
  },

  async signInDemo(role: UserRole): Promise<Profile> {
    if (isSupabaseConfigured) {
      throw new Error("Quick Demo Login is only available when Supabase env keys are not set.");
    }
    return demoStore.signInDemo(role);
  },

  async signOut(): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      demoStore.signOut();
      return;
    }
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
  },

  async updateProfile(
    userId: string,
    patch: Partial<Pick<Profile, "full_name" | "department" | "bio">>,
  ): Promise<Profile> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return demoStore.updateProfile(userId, patch);
    }

    const { data, error } = await supabase
      .from("profiles")
      .update(patch)
      .eq("id", userId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Profile;
  },

  async listQuizzes(options: { includeUnpublishedForTeacherId?: string } = {}): Promise<Quiz[]> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return demoStore.listQuizzes(options);
    }

    let query = supabase
      .from("quizzes")
      .select("*, questions(count), teacher:profiles!quizzes_teacher_id_fkey(full_name)")
      .order("created_at", { ascending: false });

    if (options.includeUnpublishedForTeacherId) {
      query = query.eq("teacher_id", options.includeUnpublishedForTeacherId);
    } else {
      query = query.eq("is_published", true);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    return (data ?? []).map((row: Record<string, unknown>) => {
      const qCountArr = row.questions as Array<{ count: number }> | undefined;
      const teacherObj = row.teacher as { full_name?: string } | null | undefined;
      return {
        id: row.id as string,
        teacher_id: row.teacher_id as string,
        title: row.title as string,
        description: (row.description as string) ?? "",
        subject: (row.subject as string) ?? "General",
        difficulty: (row.difficulty as Quiz["difficulty"]) ?? "medium",
        time_limit_minutes: Number(row.time_limit_minutes ?? 15),
        passing_score: Number(row.passing_score ?? 60),
        is_published: Boolean(row.is_published),
        created_at: row.created_at as string,
        updated_at: row.updated_at as string | undefined,
        question_count: qCountArr?.[0]?.count ?? 0,
        teacher_name: teacherObj?.full_name ?? "Instructor",
      };
    });
  },

  async createQuiz(teacherId: string, input: CreateQuizInput): Promise<Quiz> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return demoStore.createQuiz(teacherId, input);
    }

    const { data, error } = await supabase
      .from("quizzes")
      .insert({
        teacher_id: teacherId,
        ...input,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return { ...(data as Quiz), question_count: 0 };
  },

  async updateQuiz(quizId: string, patch: Partial<Quiz>): Promise<Quiz> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return demoStore.updateQuiz(quizId, patch);
    }

    const { data, error } = await supabase
      .from("quizzes")
      .update(patch)
      .eq("id", quizId)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as Quiz;
  },

  async deleteQuiz(quizId: string): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      demoStore.deleteQuiz(quizId);
      return;
    }

    const { error } = await supabase.from("quizzes").delete().eq("id", quizId);
    if (error) throw new Error(error.message);
  },

  async listQuestions(quizId: string): Promise<Question[]> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return demoStore.listQuestions(quizId);
    }

    const { data, error } = await supabase
      .from("questions")
      .select("*")
      .eq("quiz_id", quizId)
      .order("order_index", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => ({
      ...(row as Question),
      options: Array.isArray(row.options) ? (row.options as string[]) : [],
    }));
  },

  async addQuestions(inputs: CreateQuestionInput[]): Promise<Question[]> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return demoStore.addQuestions(inputs);
    }

    if (inputs.length === 0) return [];

    const existing = await this.listQuestions(inputs[0].quiz_id);
    const startOrder = existing.length + 1;

    const payload = inputs.map((item, idx) => ({
      quiz_id: item.quiz_id,
      question_text: item.question_text,
      options: item.options,
      correct_option_index: item.correct_option_index,
      points: item.points,
      explanation: item.explanation ?? "",
      order_index: item.order_index ?? startOrder + idx,
    }));

    const { data, error } = await supabase.from("questions").insert(payload).select("*");
    if (error) throw new Error(error.message);
    return (data ?? []) as Question[];
  },

  async deleteQuestion(questionId: string): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      demoStore.deleteQuestion(questionId);
      return;
    }

    const { error } = await supabase.from("questions").delete().eq("id", questionId);
    if (error) throw new Error(error.message);
  },

  async submitAttempt(params: {
    quizId: string;
    studentId: string;
    answers: Record<string, number>;
    timeTakenSeconds: number;
  }): Promise<QuizAttempt> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return demoStore.submitAttempt(params);
    }

    const questions = await this.listQuestions(params.quizId);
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

    const { data, error } = await supabase
      .from("quiz_attempts")
      .insert({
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
        completed_at: new Date().toISOString(),
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as QuizAttempt;
  },

  async listAttemptsForStudent(studentId: string): Promise<QuizAttempt[]> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return demoStore.listAttemptsForStudent(studentId);
    }

    const { data, error } = await supabase
      .from("quiz_attempts")
      .select("*, quiz:quizzes(title, subject, passing_score)")
      .eq("student_id", studentId)
      .order("completed_at", { ascending: false });

    if (error) throw new Error(error.message);

    return (data ?? []).map((row: Record<string, unknown>) => {
      const quizObj = row.quiz as { title?: string; subject?: string; passing_score?: number } | null;
      return {
        ...(row as unknown as QuizAttempt),
        percentage: Number(row.percentage ?? 0),
        quiz_title: quizObj?.title ?? "Quiz",
        quiz_subject: quizObj?.subject ?? "General",
        passing_score: quizObj?.passing_score ?? 60,
      };
    });
  },

  async listAttemptsForTeacher(teacherId: string): Promise<QuizAttempt[]> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return demoStore.listAttemptsForTeacher(teacherId);
    }

    const teacherQuizzes = await this.listQuizzes({
      includeUnpublishedForTeacherId: teacherId,
    });
    const quizIds = teacherQuizzes.map((q) => q.id);
    if (quizIds.length === 0) return [];

    const { data, error } = await supabase
      .from("quiz_attempts")
      .select(
        "*, quiz:quizzes(title, subject, passing_score), student:profiles!quiz_attempts_student_id_fkey(full_name, email)",
      )
      .in("quiz_id", quizIds)
      .order("completed_at", { ascending: false });

    if (error) throw new Error(error.message);

    return (data ?? []).map((row: Record<string, unknown>) => {
      const quizObj = row.quiz as { title?: string; subject?: string; passing_score?: number } | null;
      const studentObj = row.student as { full_name?: string; email?: string } | null;
      return {
        ...(row as unknown as QuizAttempt),
        percentage: Number(row.percentage ?? 0),
        quiz_title: quizObj?.title ?? "Quiz",
        quiz_subject: quizObj?.subject ?? "General",
        passing_score: quizObj?.passing_score ?? 60,
        student_name: studentObj?.full_name ?? "Student",
        student_email: studentObj?.email ?? "",
      };
    });
  },

  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return demoStore.getLeaderboard();
    }

    const { data, error } = await supabase.rpc("get_leaderboard");
    if (error) throw new Error(error.message);

    return (data ?? []).map((row: Record<string, unknown>) => ({
      student_id: row.student_id as string,
      full_name: row.full_name as string,
      department: (row.department as string) ?? "General Studies",
      attempts_count: Number(row.attempts_count ?? 0),
      total_score: Number(row.total_score ?? 0),
      avg_percentage: Number(row.avg_percentage ?? 0),
      best_percentage: Number(row.best_percentage ?? 0),
    }));
  },
};
