import React, { useContext, useState } from "react";
import {
  Mail,
  Lock,
  LogIn,
  GraduationCap,
  ArrowRight,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import axiosInstance from "../api/axiosInstance";
import { useNavigate } from "@tanstack/react-router";
import { studentContext } from "../store/AuthStore";


// The main component which simulates a modern login screen
const Auth = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();

  const {setLoginData} = useContext(studentContext)

  const handleLogin = async (e) => {
    console.log("hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh");
    
  e.preventDefault();
  setError("");
  setSuccessMessage("");

  if (!identifier || !password) {
    setError("Please enter both your Roll Number/Email and Password.");
    return;
  }

  setLoading(true);

  // 1. Prepare data
  const payload = {
    identifier,
    password,
  };

  try {
    // 2. Send POST request using shared axios instance
    const response = await axiosInstance.post("/student/login", payload);

    // 3. Handle a successful response (Axios handles status codes 2xx)
    if (response.status === 200 || response.status === 201) {
      setSuccessMessage("Login successful! Redirecting to dashboard...");
      
      setIdentifier("");
      setPassword("");
    }
    const { accessToken, refreshToken, ...user } = response?.data?.data || {};
    if (accessToken) {
      localStorage.setItem("token", accessToken);
    }
    if (refreshToken) {
      localStorage.setItem("refreshToken", refreshToken);
    }

    setLoginData(user, { accessToken, refreshToken });
    navigate({
      to:"/me"
    })
  } catch (error) {
    // 4. Handle errors (Axios throws an error for status codes outside of 2xx)
    console.error("Login attempt failed:", error);

    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx (e.g., 401, 404, 500)
      if (error.response.status === 401) {
        setError(
          "Invalid credentials. Please check your Roll Number/Email and Password."
        );
      } else {
        // Use a generic server error message
        setError(`Login failed: Server Error (${error.response.status})`);
      }
    } else if (error.request) {
      // The request was made but no response was received (e.g., server offline)
      setError("Could not connect to the server. Please check the network.");
    } else {
      // Something happened in setting up the request that triggered an Error
      setError("An unexpected error occurred during the login process.");
    }
  } finally {
    // 5. Always set loading to false
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 sm:p-6 font-sans">
      {/* Reduced size: max-w-sm */}
      <div className="w-full max-w-sm">
        {/* Login Card */}
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
          {/* Header Section (Themed like the profile page) - Padding reduced to p-6 */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
            <div className="flex items-center space-x-3 mb-2">
              <GraduationCap className="w-7 h-7" />
              <h1 className="text-2xl font-extrabold tracking-tight">
                Student Portal
              </h1>
            </div>
            <p className="text-blue-100 text-base">
              Sign in to view your profile
            </p>
          </div>

          {/* Form Section - Padding reduced to p-6 */}
          <form onSubmit={handleLogin} className="p-6 space-y-5">
            <h2 className="text-xl font-semibold text-gray-800">
              Welcome Back
            </h2>

            {/* Status Messages */}
            {error && (
              <div className="p-3 bg-red-100 text-red-700 border-l-4 border-red-500 rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}
            {successMessage && (
              <div className="p-3 bg-green-100 text-green-700 border-l-4 border-green-500 rounded-lg flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium">{successMessage}</span>
              </div>
            )}

            {/* Email/Roll Number Input */}
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Roll Number or Email (e.g., alice.johnson@university.edu)"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 transition duration-150 text-sm"
                aria-label="Roll Number or Email"
              />
            </div>

            {/* Password Input */}
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                placeholder="Password (e.g., 12345)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 transition duration-150 text-sm"
                aria-label="Password"
              />
            </div>

            {/* Forgot Password Link */}
            <div className="flex justify-end">
              <a
                href="#"
                className="text-xs font-medium text-blue-600 hover:text-blue-700 transition duration-150"
                onClick={(e) => {
                  e.preventDefault();
                  /* Custom Modal/Dialog for reset */ console.log(
                    "Redirecting to password reset page..."
                  );
                }}
              >
                Forgot Password?
              </a>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full flex items-center justify-center space-x-2 py-3 px-4 text-white font-semibold rounded-lg shadow-lg transition duration-300 ${
                loading
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 transform hover:scale-[1.01] active:scale-[0.99] focus:outline-none focus:ring-4 focus:ring-blue-300"
              }`}
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span>Logging In...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>Log In</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Auth;
