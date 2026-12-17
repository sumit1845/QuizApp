import { createFileRoute } from "@tanstack/react-router";
import { QuizMasterPage, quizMasterHead } from "../components/quizmaster/quizmaster-ui";

export const Route = createFileRoute("/teacher/manage-quizzes")({
  head: () => quizMasterHead("Manage Quizzes"),
  component: () => <QuizMasterPage page="teacher-manage-quizzes" />,
});
