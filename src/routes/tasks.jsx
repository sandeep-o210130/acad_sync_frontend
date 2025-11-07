import { createFileRoute } from "@tanstack/react-router";
import RequireAuth from "../components/RequireAuth";
import TaskManager from "../pages/Tasks/TaskManager";

export const Route = createFileRoute("/tasks")({
  component: () => (
    <RequireAuth>
      <TaskManager />
    </RequireAuth>
  ),
});
