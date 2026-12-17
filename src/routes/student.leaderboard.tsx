import { createFileRoute } from "@tanstack/react-router";
import { QuizMasterPage, quizMasterHead } from "../components/quizmaster/quizmaster-ui";

export const Route = createFileRoute("/student/leaderboard")({
  head: () => quizMasterHead("Leaderboard"),
  component: () => <QuizMasterPage page="student-leaderboard" />,
});
