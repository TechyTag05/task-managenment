import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const ApiInstance = axios.create({
  baseURL: apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

ApiInstance.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error),
);

export default ApiInstance;
