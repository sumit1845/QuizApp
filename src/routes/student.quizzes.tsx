import { createFileRoute } from "@tanstack/react-router";
import { QuizMasterPage, quizMasterHead } from "../components/quizmaster/quizmaster-ui";

export const Route = createFileRoute("/student/quizzes")({
  head: () => quizMasterHead("Available Quizzes"),
  component: () => <QuizMasterPage page="student-quizzes" />,
});
