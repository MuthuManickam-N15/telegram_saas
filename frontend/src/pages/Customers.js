import { useEffect, useState } from "react";
import { getCustomers } from "../lib/api";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch]       = useState("");
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    getCustomers()
      .then((r) => setCustomers(r.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter(
    (c) =>
      c.first_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.username?.toLowerCase().includes(search.toLowerCase()) ||
      c.telegram_id?.includes(search)
  );

  return (
    <div style={styles.page}>
      <h1 style={styles.heading}>Customers</h1>
      <p style={styles.sub}>{customers.length} registered customers</p>

      <input
        placeholder="🔍 Search by name, username, or Telegram ID…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={styles.search}
      />

      {loading ? (
        <div style={styles.empty}>Loading…</div>
      ) : filtered.length === 0 ? (
        <div style={styles.empty}>No customers found.</div>
      ) : (
        <div style={styles.grid}>
          {filtered.map((c) => (
            <div key={c.id} style={styles.card}>
              <div style={styles.avatar}>
                {(c.first_name?.[0] || "?").toUpperCase()}
              </div>
              <div style={styles.info}>
                <div style={styles.name}>
                  {c.first_name || "Unknown"}
                  {c.username && <span style={styles.handle}> @{c.username}</span>}
                </div>
                <div style={styles.tid}>🆔 {c.telegram_id}</div>
                <div style={styles.since}>
                  Joined {new Date(c.updated_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  page:    { padding: "32px 36px", maxWidth: 960 },
  heading: { margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: "#1a1f2e" },
  sub:     { color: "#64748b", marginBottom: 24, fontSize: 14 },
  search: {
    width: "100%",
    maxWidth: 400,
    padding: "10px 16px",
    borderRadius: 8,
    border: "1.5px solid #e2e8f0",
    fontSize: 14,
    marginBottom: 24,
    outline: "none",
    boxSizing: "border-box",
  },
  grid:    { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 },
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: "18px 20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
    display: "flex",
    alignItems: "center",
    gap: 14,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: "50%",
    background: "#3b82f6",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: 18,
    flexShrink: 0,
  },
  info:   {},
  name:   { fontWeight: 600, color: "#1a1f2e", fontSize: 15 },
  handle: { color: "#64748b", fontWeight: 400, fontSize: 13 },
  tid:    { color: "#64748b", fontSize: 12, marginTop: 2 },
  since:  { color: "#94a3b8", fontSize: 11, marginTop: 2 },
  empty:  { padding: 48, textAlign: "center", color: "#94a3b8" },
};
