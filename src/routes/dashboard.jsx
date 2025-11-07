import { createFileRoute } from "@tanstack/react-router";
import RequireAuth from "../components/RequireAuth";
import StudentDashboard from "../pages/Dashboard/StudentDashboard";

export const Route = createFileRoute("/dashboard")({
  component: () => (
    <RequireAuth>
      <StudentDashboard />
    </RequireAuth>
  ),
});
