import { useContext, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, CheckCircle, Lock, LogIn, Mail } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { studentContext } from "../../store/AuthStore";

const Login = () => {
  const navigate = useNavigate();
  const { setLoginData } = useContext(studentContext);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!identifier.trim() || !password) {
      setError("Please provide both identifier and password.");
      return;
    }

    try {
      setLoading(true);
      const response = await axiosInstance.post("/student/login", {
        identifier,
        password,
      });

      const payload = response.data?.data;
      if (!payload) {
        throw new Error("Unexpected server response");
      }

      const { accessToken, refreshToken, ...user } = payload;
      if (accessToken) {
        localStorage.setItem("token", accessToken);
      }
      if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken);
      }

      setLoginData(user, { accessToken, refreshToken });
      setSuccess("Login successful! Redirecting to dashboard...");

      setTimeout(() => {
        navigate({ to: "/dashboard" });
      }, 800);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to login right now. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="bg-white shadow-2xl rounded-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-8 text-white">
            <h1 className="text-3xl font-bold">Welcome Back</h1>
            <p className="text-indigo-100 mt-2">
              Sign in to continue to AcadSync University Portal
            </p>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-8 space-y-5">
            {error && (
              <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 px-3 py-2 rounded-lg text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 bg-green-50 text-green-700 border border-green-200 px-3 py-2 rounded-lg text-sm">
                <CheckCircle className="w-4 h-4" />
                <span>{success}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email or Roll Number
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. alice@university.edu or 21CS123"
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>

            <p className="text-sm text-gray-600 text-center">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => navigate({ to: "/register" })}
                className="text-blue-600 hover:text-blue-700 font-semibold"
              >
                Register here
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;

