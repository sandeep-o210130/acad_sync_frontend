import { useContext } from "react";
import { useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { studentContext } from "../store/AuthStore";

const Navbar = () => {
  const navigate = useNavigate();
  const { loginData, logout } = useContext(studentContext);

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      logout();
      navigate({ to: "/login", replace: true });
    } catch (_) {
      navigate({ to: "/login", replace: true });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        <div className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          AcadSync
        </div>
        <div className="flex items-center gap-4">
          {loginData && (
            <>
              <span className="hidden sm:block text-sm text-gray-600">
                {loginData.name} · {loginData.role}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-red-600"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;



