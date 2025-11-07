import * as React from "react";
import { Outlet, createRootRoute } from "@tanstack/react-router";

import { studentContext } from "../store/AuthStore";
import { Loader2 } from "lucide-react";
import Navbar from "../components/Navbar";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  const { authInitialised, authLoading, refreshProfile } = React.useContext(studentContext);

  React.useEffect(() => {
    if (!authInitialised) {
      refreshProfile().catch(() => {
        // Swallow errors; refreshProfile handles logout on failure
      });
    }
  }, [authInitialised, refreshProfile]);

  if (!authInitialised && authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white px-6 py-4 rounded-lg shadow-sm flex items-center space-x-3">
          <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
          <span className="text-sm text-gray-700">Preparing your session...</span>
        </div>
      </div>
    );
  }

  return (
    <React.Fragment>
      <Navbar />
      <Outlet />
    </React.Fragment>
  );
}
