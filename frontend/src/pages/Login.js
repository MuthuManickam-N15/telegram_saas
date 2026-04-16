import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const [password, setPassword] = useState("");
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await login(password);
    if (ok) navigate("/");
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.icon}>🤖</div>
        <h1 style={styles.title}>TeleBooker</h1>
        <p style={styles.subtitle}>Admin Dashboard</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="password"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
            required
            autoFocus
          />
          {error && <p style={styles.error}>{error}</p>}
          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? "Logging in…" : "Login →"}
          </button>
        </form>

        <p style={styles.hint}>
          Set your password via <code>ADMIN_SECRET_KEY</code> in <code>.env</code>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #1a1f2e 0%, #2d3748 100%)",
    fontFamily: "'Segoe UI', sans-serif",
  },
  card: {
    background: "#fff",
    borderRadius: 16,
    padding: "48px 40px",
    width: 360,
    textAlign: "center",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
  },
  icon:     { fontSize: 48, marginBottom: 8 },
  title:    { margin: "0 0 4px", fontSize: 28, fontWeight: 700, color: "#1a1f2e" },
  subtitle: { color: "#64748b", marginBottom: 32, fontSize: 14 },
  form:     { display: "flex", flexDirection: "column", gap: 12 },
  input: {
    padding: "12px 16px",
    borderRadius: 8,
    border: "1.5px solid #e2e8f0",
    fontSize: 15,
    outline: "none",
    transition: "border 0.2s",
  },
  error: { color: "#ef4444", fontSize: 13, margin: 0 },
  btn: {
    padding: "12px",
    background: "#3b82f6",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
  },
  hint: { marginTop: 24, color: "#94a3b8", fontSize: 12 },
};
