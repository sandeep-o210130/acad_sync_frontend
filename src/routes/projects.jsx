import { createFileRoute } from "@tanstack/react-router";
import RequireAuth from "../components/RequireAuth";
import ProjectTracker from "../pages/Projects/ProjectTracker";
import GroupDashboard from "../pages/GroupDashboard";

export const Route = createFileRoute("/projects")({
  component: () => (
    <RequireAuth>
      <ProjectTracker />
      {/* <GroupDashboard/> */}
    </RequireAuth>
  ),
});
