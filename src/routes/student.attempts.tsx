import { createFileRoute } from "@tanstack/react-router";
import { QuizMasterPage, quizMasterHead } from "../components/quizmaster/quizmaster-ui";

export const Route = createFileRoute("/student/attempts")({
  validateSearch: (search: Record<string, unknown>): { quizId?: string } => ({
    quizId: typeof search.quizId === "string" ? search.quizId : undefined,
  }),
  head: () => quizMasterHead("Take Quiz"),
  component: () => <QuizMasterPage page="student-take-quiz" />,
});
