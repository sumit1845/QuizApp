import { createFileRoute } from "@tanstack/react-router";
import { QuizMasterPage, quizMasterHead } from "../components/quizmaster/quizmaster-ui";

export const Route = createFileRoute("/teacher/dashboard")({
  head: () => quizMasterHead("Teacher Dashboard"),
  component: () => <QuizMasterPage page="teacher-dashboard" />,
});
