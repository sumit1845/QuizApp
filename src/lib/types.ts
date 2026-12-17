export type UserRole = "student" | "teacher";
export type Difficulty = "easy" | "medium" | "hard";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  department: string;
  bio: string;
  avatar_url?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface Quiz {
  id: string;
  teacher_id: string;
  title: string;
  description: string;
  subject: string;
  difficulty: Difficulty;
  time_limit_minutes: number;
  passing_score: number;
  is_published: boolean;
  created_at: string;
  updated_at?: string;
  question_count?: number;
  teacher_name?: string;
}

export interface Question {
  id: string;
  quiz_id: string;
  question_text: string;
  options: string[];
  correct_option_index: number;
  points: number;
  explanation: string;
  order_index: number;
  created_at: string;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  student_id: string;
  score: number;
  total_points: number;
  percentage: number;
  correct_count: number;
  total_questions: number;
  time_taken_seconds: number;
  answers: Record<string, number>;
  status: "in_progress" | "completed";
  started_at: string;
  completed_at: string;
  quiz_title?: string;
  quiz_subject?: string;
  passing_score?: number;
  student_name?: string;
  student_email?: string;
}

export interface LeaderboardEntry {
  student_id: string;
  full_name: string;
  department: string;
  attempts_count: number;
  total_score: number;
  avg_percentage: number;
  best_percentage: number;
}

export interface CreateQuizInput {
  title: string;
  description: string;
  subject: string;
  difficulty: Difficulty;
  time_limit_minutes: number;
  passing_score: number;
  is_published: boolean;
}

export interface CreateQuestionInput {
  quiz_id: string;
  question_text: string;
  options: string[];
  correct_option_index: number;
  points: number;
  explanation?: string;
  order_index?: number;
}

export type QuizMasterPageKind =
  | "landing"
  | "student-dashboard"
  | "student-quizzes"
  | "student-take-quiz"
  | "student-leaderboard"
  | "student-profile"
  | "teacher-dashboard"
  | "teacher-create-quiz"
  | "teacher-add-questions"
  | "teacher-upload-questions"
  | "teacher-manage-quizzes"
  | "teacher-results";
