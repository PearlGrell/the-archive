import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const authRoutes = [
  "/auth/login",
  "/auth/refresh",
  "/auth/signup",
  "/auth/reset-password",
];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const isAuthRoute = authRoutes.some((route) =>
      originalRequest.url.includes(route)
    );

    if (isAuthRoute) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const res = await api.post("/auth/refresh");
      if (res.status === 200) {
        localStorage.setItem("accessToken", res.data.accessToken);
        return api(originalRequest);
      }
      originalRequest.headers.Authorization = `Bearer ${localStorage.getItem(
        "accessToken"
      )}`;
      return api(originalRequest);
    }

    return Promise.reject(error);
  }
);

export default api;
