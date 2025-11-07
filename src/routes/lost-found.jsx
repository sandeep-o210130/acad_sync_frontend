import { createFileRoute } from "@tanstack/react-router";
import RequireAuth from "../components/RequireAuth";
import LostFoundPage from "../pages/LostFound/LostFoundPage";

export const Route = createFileRoute("/lost-found")({
  component: () => (
    <RequireAuth>
      <LostFoundPage />
    </RequireAuth>
  ),
});

