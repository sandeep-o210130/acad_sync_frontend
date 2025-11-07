import { useContext, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, ShieldAlert } from "lucide-react";
import { studentContext } from "../store/AuthStore";

const RequireAuth = ({ roles, children }) => {
  const navigate = useNavigate();
  const { loginData, authInitialised, authLoading } = useContext(studentContext);

  useEffect(() => {
    if (authInitialised && !loginData) {
      navigate({ to: "/login", replace: true });
    }
  }, [authInitialised, loginData, navigate]);

  if (!authInitialised || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white px-6 py-4 rounded-lg shadow-sm flex items-center space-x-3">
          <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
          <span className="text-sm text-gray-700">Checking permissions...</span>
        </div>
      </div>
    );
  }

  if (!loginData) {
    return null;
  }

  if (roles?.length && !roles.includes(loginData.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-6 rounded-lg shadow-sm text-center max-w-md">
          <ShieldAlert className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Access denied</h2>
          <p className="text-gray-600 text-sm">
            You do not have permission to view this page.
          </p>
        </div>
      </div>
    );
  }

  return children;
};

export default RequireAuth;


