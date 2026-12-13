import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { AuthProvider } from "../contexts/AuthContext";
import ProtectedRoute from "./ProtectedRoute";

function renderProtected(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route path="/" element={<p>Home page</p>} />
          <Route
            path="/private"
            element={
              <ProtectedRoute>
                <p>Private page</p>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <p>Admin page</p>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("redirects unauthenticated users to login", () => {
    renderProtected("/private");

    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("allows an authenticated user to access a protected page", () => {
    window.localStorage.setItem("event-booking-token", "valid-jwt");
    window.localStorage.setItem("event-booking-role", "USER");
    renderProtected("/private");

    expect(screen.getByText("Private page")).toBeInTheDocument();
  });

  it("restricts admin pages to admins", () => {
    window.localStorage.setItem("event-booking-token", "valid-jwt");
    window.localStorage.setItem("event-booking-role", "USER");
    renderProtected("/admin");

    expect(screen.getByText("Home page")).toBeInTheDocument();
  });
});
