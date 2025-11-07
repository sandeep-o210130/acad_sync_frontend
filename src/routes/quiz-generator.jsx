import { createFileRoute } from "@tanstack/react-router";
import RequireAuth from "../components/RequireAuth";
import QuizGenerator from "../pages/Quiz/QuizGenerator";

export const Route = createFileRoute("/quiz-generator")({
  component: () => (
    <RequireAuth>
      <QuizGenerator />
    </RequireAuth>
  ),
});
