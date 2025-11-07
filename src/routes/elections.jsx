import { createFileRoute } from "@tanstack/react-router";
import RequireAuth from "../components/RequireAuth";
import ElectionPage from "../pages/Elections/ElectionPage";

export const Route = createFileRoute("/elections")({
  component: () => (
    <RequireAuth>
      <ElectionPage />
    </RequireAuth>
  ),
});
