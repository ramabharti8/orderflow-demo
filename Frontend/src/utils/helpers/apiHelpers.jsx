/**
 * Axios wrappers for all API calls.
 * JWT is auto-attached via axios default headers set in AuthProvider.
 */
import axios from "axios";

export const get = async (url, params = {}) => {
  const res = await axios.get(url, { params });
  return res.data;
};

export const post = async (url, data = {}) => {
  const res = await axios.post(url, data);
  return res.data;
};

export const del = async (url) => {
  const res = await axios.delete(url);
  return res.data;
};

// Intercept 401 → auto logout
axios.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);
