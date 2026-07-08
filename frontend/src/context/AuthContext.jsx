import { createContext, useContext, useMemo, useState } from "react";
import { api, clearToken, getToken, setToken } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("ledger_user");
    return saved ? JSON.parse(saved) : null;
  });

  const isAuthenticated = Boolean(getToken() && user);

  const persistUser = (nextUser, token) => {
    setToken(token);
    localStorage.setItem("ledger_user", JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const register = async ({ name, email, password }) => {
    const data = await api.register({ name, email, password });
    persistUser(data.user, data.token);
    return data;
  };

  const login = async ({ email, password }) => {
    const data = await api.login({ email, password });
    persistUser(data.user, data.token);
    return data;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // still clear local session if backend rejects
    }
    clearToken();
    localStorage.removeItem("ledger_user");
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, isAuthenticated, register, login, logout }),
    [user, isAuthenticated]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
