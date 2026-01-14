import axios from "axios";

const http = axios.create({
  baseURL: "", // Use empty string to let Vite proxy handle the requests
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token automatically
http.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default http;
