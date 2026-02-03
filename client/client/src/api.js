import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api", // backend ka url
  withCredentials: true, // agar cookies use karni hain
});

// Request interceptor for API calls
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api; // 👈 yeh line default export karegi
