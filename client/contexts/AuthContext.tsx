"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
} from "react";
import Cookies from "js-cookie";
import { api } from "@/lib/api";
import { User, AuthContextType } from "@/types";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = Cookies.get("token");
      if (token) {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      Cookies.remove("token");
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await api.post("/auth/login", { email, password });
    Cookies.set("token", response.data.token, { expires: 30 });
    setUser(response.data.user);
  };

  const register = async (
    username: string,
    email: string,
    password: string
  ) => {
    const response = await api.post("/auth/register", {
      username,
      email,
      password,
    });
    Cookies.set("token", response.data.token, { expires: 30 });
    setUser(response.data.user);
  };

  const logout = () => {
    Cookies.remove("token");
    setUser(null);
    api.post("/auth/logout").catch(() => {});
  };

  const contextValue = useMemo(
    () => ({
      user,
      login,
      register,
      logout,
      loading,
    }),
    [user, login, register, logout, loading]
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
