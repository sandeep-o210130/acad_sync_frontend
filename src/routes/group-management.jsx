import { createFileRoute } from "@tanstack/react-router";
import RequireAuth from "../components/RequireAuth";
import GroupDashboard from "../pages/GroupDashboard";

export const Route = createFileRoute("/group-management")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <RequireAuth roles={["CR", "FACULTY", "ADMIN"]}>
      <GroupDashboard />
    </RequireAuth>
  );
}
