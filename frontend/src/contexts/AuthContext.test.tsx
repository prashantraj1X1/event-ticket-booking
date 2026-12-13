import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "./AuthContext";
import { api } from "../lib/api";

vi.mock("../lib/api", () => ({
  api: { post: vi.fn() },
}));

function AuthProbe() {
  const { token, role, login } = useAuth();

  return (
    <div>
      <span>{token}</span>
      <span>{role}</span>
      <button
        onClick={() => {
          void login("admin@example.com", "password");
        }}
      >
        Sign in
      </button>
    </div>
  );
}

describe("AuthContext", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it("restores token and role from localStorage", () => {
    window.localStorage.setItem("event-booking-token", "saved-jwt");
    window.localStorage.setItem("event-booking-role", "ADMIN");

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );

    expect(screen.getByText("saved-jwt")).toBeInTheDocument();
    expect(screen.getByText("ADMIN")).toBeInTheDocument();
  });

  it("stores the JWT and role returned by login", async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
      data: { token: "new-jwt", user: { role: "ADMIN" } },
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("new-jwt")).toBeInTheDocument();
    expect(window.localStorage.getItem("event-booking-token")).toBe("new-jwt");
    expect(window.localStorage.getItem("event-booking-role")).toBe("ADMIN");
  });
});
