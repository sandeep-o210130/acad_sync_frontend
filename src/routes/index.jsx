import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useContext, useEffect } from "react";
import Home from "../pages/Home";
import { studentContext } from "../store/AuthStore";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const { loginData, authInitialised } = useContext(studentContext);

  useEffect(() => {
    if (authInitialised && loginData) {
      navigate({ to: "/dashboard" });
    }
  }, [authInitialised, loginData, navigate]);

  return <Home />;
}
