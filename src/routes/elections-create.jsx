import { createFileRoute } from "@tanstack/react-router";
import RequireAuth from "../components/RequireAuth";
import CreateElection from "../pages/Elections/CreateElection";

export const Route = createFileRoute("/elections-create")({
  component: () => (
    <RequireAuth roles={["CR"]}>
      <CreateElection />
    </RequireAuth>
  ),
});
