/**
 * AuthProvider — global auth context.
 * Stores JWT, user info, and assigned service URLs after login.
 * All protected routes read from this context.
 */
import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session from localStorage on page reload
    const stored = localStorage.getItem("auth");
    if (stored) {
      const { user, token } = JSON.parse(stored);
      setUser(user);
      setToken(token);
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const login = (userData, jwt, services) => {
    setUser(userData);
    setToken(jwt);
    axios.defaults.headers.common["Authorization"] = `Bearer ${jwt}`;

    // Store JWT + dynamic service URLs assigned by Auth Gateway
    localStorage.setItem("auth", JSON.stringify({ user: userData, token: jwt }));
    localStorage.setItem("services", JSON.stringify(services));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    delete axios.defaults.headers.common["Authorization"];
    localStorage.clear();
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
