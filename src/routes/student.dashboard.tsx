import { createFileRoute } from "@tanstack/react-router";
import { QuizMasterPage, quizMasterHead } from "../components/quizmaster/quizmaster-ui";

export const Route = createFileRoute("/student/dashboard")({
  head: () => quizMasterHead("Student Dashboard"),
  component: () => <QuizMasterPage page="student-dashboard" />,
});
