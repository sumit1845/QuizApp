import { createFileRoute } from "@tanstack/react-router";
import { QuizMasterPage, quizMasterHead } from "../components/quizmaster/quizmaster-ui";

export const Route = createFileRoute("/student/profile")({
  head: () => quizMasterHead("Profile"),
  component: () => <QuizMasterPage page="student-profile" />,
});
