// axiosInstance.js
import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "https://acad-sync-backend.onrender.com/api/v1" || "http://localhost:8000/api/v1";

const axiosInstance = axios.create({
  baseURL,
  withCredentials: true,
});

const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let refreshPromise = null;

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      localStorage.getItem("refreshToken")
    ) {
      if (!isRefreshing) {
        isRefreshing = true;
        originalRequest._retry = true;

        refreshPromise = refreshClient
          .post("/student/refresh-token", {
            refreshToken: localStorage.getItem("refreshToken"),
          })
          .then((res) => {
            const newToken = res.data?.data?.accessToken;
            if (newToken) {
              localStorage.setItem("token", newToken);
              window.dispatchEvent(
                new CustomEvent("auth:token-refreshed", {
                  detail: { accessToken: newToken },
                })
              );
            }
            return newToken;
          })
          .finally(() => {
            isRefreshing = false;
          });
      }

      const newAccessToken = await refreshPromise;
      if (newAccessToken) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
