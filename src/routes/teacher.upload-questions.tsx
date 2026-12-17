import { createFileRoute } from "@tanstack/react-router";
import { QuizMasterPage, quizMasterHead } from "../components/quizmaster/quizmaster-ui";

export const Route = createFileRoute("/teacher/upload-questions")({
  validateSearch: (search: Record<string, unknown>): { quizId?: string } => ({
    quizId: typeof search.quizId === "string" ? search.quizId : undefined,
  }),
  head: () => quizMasterHead("Upload Questions"),
  component: () => <QuizMasterPage page="teacher-upload-questions" />,
});
