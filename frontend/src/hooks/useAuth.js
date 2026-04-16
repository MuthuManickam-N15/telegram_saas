import { createContext, useContext, useState, useEffect } from "react";
import { login as apiLogin } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("admin_token"));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async (password) => {
    setLoading(true);
    setError("");
    try {
      const res = await apiLogin(password);
      const t = res.data.access_token;
      localStorage.setItem("admin_token", t);
      setToken(t);
      return true;
    } catch {
      setError("Invalid password. Try again.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("admin_token");
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ token, login, logout, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
