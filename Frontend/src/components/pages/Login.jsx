/**
 * Login page — calls Auth Gateway /login, stores JWT + service URLs.
 */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../auth/AuthProvider";
import { API } from "../../config/ApiConfig";

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]     = useState({ email_id: "", password: "" });
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(API.auth.login, form);
      const { token, user, services } = res.data;
      login(user, token, services);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form onSubmit={handleSubmit} className="login-form">
        <h2>OrderFlow Login</h2>

        <input
          type="email"
          placeholder="Email"
          value={form.email_id}
          onChange={(e) => setForm({ ...form, email_id: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Logging in…" : "Login"}
        </button>

        <a href="/register">Create account</a>
        <a href="/forgot-password">Forgot password?</a>
      </form>
    </div>
  );
}
