import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">L</span>
          <div>
            <strong>Ledger</strong>
            <span>Payment tracker</span>
          </div>
        </div>

        <nav className="topnav" aria-label="Main navigation">
          <a href="#overview">Home</a>
          <a href="#accounts">Wallet</a>
          <a href="#ledger">Activity</a>
        </nav>

        <div className="topbar-actions">
          <div className="user-chip">
            <span className="user-avatar">{user?.name?.[0]?.toUpperCase() || "?"}</span>
            <div>
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
