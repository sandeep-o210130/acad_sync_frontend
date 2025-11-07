import { createFileRoute } from "@tanstack/react-router";
import RequireAuth from "../components/RequireAuth";
import AttendancePage from "../pages/Attendance/AttendancePage";

export const Route = createFileRoute("/attendance")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <RequireAuth roles={["CR", "FACULTY", "ADMIN"]}>
      <AttendancePage />
    </RequireAuth>
  );
}
