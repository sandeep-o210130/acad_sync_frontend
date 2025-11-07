import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useContext, useEffect } from "react";
import Register from "../pages/Auth/Register";
import { studentContext } from "../store/AuthStore";

export const Route = createFileRoute("/register")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const { loginData, authInitialised } = useContext(studentContext);

  useEffect(() => {
    if (authInitialised && loginData) {
      navigate({ to: "/dashboard", replace: true });
    }
  }, [authInitialised, loginData, navigate]);

  if (!authInitialised && loginData === null) {
    return null;
  }

  if (loginData) {
    return null;
  }

  return <Register />;
}
