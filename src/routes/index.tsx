import { createFileRoute } from "@tanstack/react-router";
import { QuizMasterPage, quizMasterHead } from "../components/quizmaster/quizmaster-ui";

export const Route = createFileRoute("/")({
  head: () => quizMasterHead("Welcome"),
  component: () => <QuizMasterPage page="landing" />,
});
