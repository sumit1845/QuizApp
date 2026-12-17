import { createFileRoute } from "@tanstack/react-router";
import { QuizMasterPage, quizMasterHead } from "../components/quizmaster/quizmaster-ui";

export const Route = createFileRoute("/teacher/create-quiz")({
  head: () => quizMasterHead("Create Quiz"),
  component: () => <QuizMasterPage page="teacher-create-quiz" />,
});
