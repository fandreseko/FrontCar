// context/AuthContext.tsx
"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import api from "@/lib/api";

interface User {
  id: number;
  full_name: string;
  email: string;
  phone?: string;
  role: "CLIENT" | "MANAGER" | "SUPER_ADMIN";
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = Cookies.get("access_token");
    if (token) {
      api
        .get("/users/me")
        .then((res) => {
          console.log("User data:", res.data);
          setUser(res.data);
        })
        .catch((err) => {
          console.error("Error fetching user:", err);
          logout();
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { data } = await api.post("/auth/login", { email, password });
      console.log("Login response:", data); // Pour déboguer

      // Important: Votre backend retourne accessToken (camelCase)
      const accessToken = data.accessToken;
      const refreshToken = data.refreshToken;

      if (!accessToken) {
        throw new Error("No access token received");
      }

      // Stocker les tokens
      Cookies.set("access_token", accessToken, { expires: 1 });
      if (refreshToken) {
        Cookies.set("refresh_token", refreshToken, { expires: 7 });
      }

      // Récupérer l'utilisateur
      const me = await api.get("/users/me");
      setUser(me.data);
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = () => {
    Cookies.remove("access_token");
    Cookies.remove("refresh_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
