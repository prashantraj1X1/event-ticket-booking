import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const linkStyle = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-indigo-50 text-indigo-700"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
  }`;

export default function AppShell() {
  const { role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <NavLink to="/" className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-2xl bg-indigo-600 text-lg font-bold text-white">
              G
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-950">
              Gather
            </span>
          </NavLink>
          <nav className="flex items-center gap-1">
            <NavLink to="/" end className={linkStyle}>
              Discover
            </NavLink>
            <NavLink to="/bookings" className={linkStyle}>
              My bookings
            </NavLink>
            {role === "ADMIN" && (
              <NavLink to="/admin" className={linkStyle}>
                Manage events
              </NavLink>
            )}
          </nav>
          <button
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <Outlet />
      </main>
    </div>
  );
}
