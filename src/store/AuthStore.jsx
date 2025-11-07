import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import axiosInstance from "../api/axiosInstance";

export const studentContext = createContext(null);

const initialTokens = {
  accessToken: typeof window !== "undefined" ? localStorage.getItem("token") : null,
  refreshToken:
    typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null,
};

const LoginProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    user: null,
    tokens: initialTokens,
    loading: false,
    initialised: false,
  });

  const setTokens = useCallback((tokens) => {
    setAuthState((prev) => ({
      ...prev,
      tokens: {
        accessToken: tokens.accessToken ?? prev.tokens.accessToken,
        refreshToken: tokens.refreshToken ?? prev.tokens.refreshToken,
      },
    }));
  }, []);

  const setLoginData = useCallback((user, tokens = {}) => {
    setAuthState((prev) => ({
      ...prev,
      user,
      tokens: {
        accessToken: tokens.accessToken ?? prev.tokens.accessToken,
        refreshToken: tokens.refreshToken ?? prev.tokens.refreshToken,
      },
      initialised: true,
    }));
  }, []);

  const setLoading = useCallback((loading) => {
    setAuthState((prev) => ({
      ...prev,
      loading,
    }));
  }, []);

  const logout = useCallback(() => {
    setAuthState({
      user: null,
      tokens: { accessToken: null, refreshToken: null },
      loading: false,
      initialised: true,
    });
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      logout();
      return null;
    }

    try {
      setLoading(true);
      const response = await axiosInstance.get("/student/profile");
      const user = response.data?.data;
      if (user) {
        setLoginData(user);
      }
      return user;
    } catch (error) {
      logout();
      throw error;
    } finally {
      setLoading(false);
      setAuthState((prev) => ({ ...prev, initialised: true }));
    }
  }, [logout, setLoading, setLoginData]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const handleTokenRefresh = (event) => {
      const newToken = event.detail?.accessToken;
      if (newToken) {
        setTokens({ accessToken: newToken });
        localStorage.setItem("token", newToken);
      }
    };

    window.addEventListener("auth:token-refreshed", handleTokenRefresh);

    return () => {
      window.removeEventListener("auth:token-refreshed", handleTokenRefresh);
    };
  }, [setTokens]);

  const value = useMemo(
    () => ({
      loginData: authState.user,
      setLoginData,
      tokens: authState.tokens,
      setTokens,
      logout,
      refreshProfile,
      authLoading: authState.loading,
      authInitialised: authState.initialised,
      setAuthLoading: setLoading,
    }),
    [authState, setLoginData, setTokens, logout, refreshProfile, setLoading]
  );

  return <studentContext.Provider value={value}>{children}</studentContext.Provider>;
};

export default LoginProvider;