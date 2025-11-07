import { createFileRoute } from "@tanstack/react-router";
import RequireAuth from "../components/RequireAuth";
import QuizPage from "../pages/Quiz/QuizPage";
import QuizGenerator from "../pages/Quiz/QuizGenerator";

export const Route = createFileRoute("/quiz")({
  component: () => (
    <RequireAuth>
     <QuizGenerator />
    </RequireAuth>
  ),
});
