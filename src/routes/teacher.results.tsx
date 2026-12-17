import { createFileRoute } from "@tanstack/react-router";
import { QuizMasterPage, quizMasterHead } from "../components/quizmaster/quizmaster-ui";

export const Route = createFileRoute("/teacher/results")({
  head: () => quizMasterHead("Student Results"),
  component: () => <QuizMasterPage page="teacher-results" />,
});
