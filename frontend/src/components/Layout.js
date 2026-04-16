import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const nav = [
  { to: "/",          label: "📊 Dashboard"  },
  { to: "/bookings",  label: "📅 Bookings"   },
  { to: "/orders",    label: "🛍️ Orders"     },
  { to: "/customers", label: "👤 Customers"  },
];

export default function Layout({ children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={styles.shell}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>🤖</span>
          <span style={styles.logoText}>TeleBooker</span>
        </div>
        <nav style={styles.nav}>
          {nav.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              style={({ isActive }) => ({
                ...styles.navLink,
                ...(isActive ? styles.navLinkActive : {})
              })}
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <button onClick={handleLogout} style={styles.logout}>
          🚪 Logout
        </button>
      </aside>
      <main style={styles.main}>
        {children}
      </main>
    </div>
  );
}

const styles = {
  shell: {
    display: "flex",
    minHeight: "100vh",
    fontFamily: "'Segoe UI', sans-serif",
    background: "#f0f4f8",
  },
  sidebar: {
    width: 220,
    background: "#1a1f2e",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
    padding: "24px 0",
    position: "sticky",
    top: 0,
    height: "100vh",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "0 20px 28px",
    borderBottom: "1px solid #2d3447",
  },
  logoIcon: { fontSize: 28 },
  logoText: { fontSize: 18, fontWeight: 700, color: "#e2e8f0" },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    padding: "20px 12px",
    flex: 1,
  },
  navLink: {
    display: "block",
    padding: "10px 14px",
    borderRadius: 8,
    color: "#94a3b8",
    textDecoration: "none",
    fontSize: 14,
    fontWeight: 500,
    transition: "all 0.15s",
  },
  navLinkActive: {
    background: "#3b82f6",
    color: "#fff",
  },
  logout: {
    margin: "0 12px",
    padding: "10px 14px",
    background: "transparent",
    border: "1px solid #2d3447",
    color: "#94a3b8",
    borderRadius: 8,
    cursor: "pointer",
    textAlign: "left",
    fontSize: 14,
  }
};
