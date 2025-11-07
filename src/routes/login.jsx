import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useContext, useEffect } from "react";
import Login from "../pages/Auth/Login";
import { studentContext } from "../store/AuthStore";

export const Route = createFileRoute("/login")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const { loginData, authInitialised, authLoading } = useContext(studentContext);

  useEffect(() => {
    if (authInitialised && loginData) {
      navigate({ to: "/me", replace: true });
    }
  }, [authInitialised, loginData, navigate]);

  if (!authInitialised && authLoading) {
    return null;
  }

  if (loginData) {
    return null;
  }

  return <Login />;
}
