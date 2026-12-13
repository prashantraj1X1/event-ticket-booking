import {
  createContext,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { api } from "../lib/api";
import { ROLE_STORAGE_KEY, TOKEN_STORAGE_KEY } from "../lib/auth-storage";
import type { UserRole } from "../types";

type AuthResponse = {
  token: string;
  user: { role: UserRole };
};

type AuthContextValue = {
  token: string | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function storedRole(): UserRole | null {
  const role = window.localStorage.getItem(ROLE_STORAGE_KEY);
  return role === "USER" || role === "ADMIN" ? role : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    window.localStorage.getItem(TOKEN_STORAGE_KEY),
  );
  const [role, setRole] = useState<UserRole | null>(storedRole);

  async function login(email: string, password: string): Promise<void> {
    const response = await api.post<AuthResponse>("/auth/login", {
      email,
      password,
    });
    window.localStorage.setItem(TOKEN_STORAGE_KEY, response.data.token);
    window.localStorage.setItem(ROLE_STORAGE_KEY, response.data.user.role);
    setToken(response.data.token);
    setRole(response.data.user.role);
  }

  async function register(
    name: string,
    email: string,
    password: string,
  ): Promise<void> {
    await api.post("/auth/register", { name, email, password });
  }

  function logout(): void {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(ROLE_STORAGE_KEY);
    setToken(null);
    setRole(null);
  }

  const value = useMemo(
    () => ({
      token,
      role,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
    }),
    [token, role],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
