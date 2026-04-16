import { useEffect, useState } from "react";
import { getBookings, updateBookingStatus } from "../lib/api";

const STATUS_OPTIONS = ["pending", "confirmed", "completed", "cancelled"];

const badgeStyle = (status) => {
  const map = {
    pending:   { bg: "#fef3c7", color: "#92400e" },
    confirmed: { bg: "#d1fae5", color: "#065f46" },
    completed: { bg: "#dbeafe", color: "#1e40af" },
    cancelled: { bg: "#fee2e2", color: "#991b1b" },
  };
  return map[status] || { bg: "#f1f5f9", color: "#475569" };
};

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter]     = useState("all");
  const [loading, setLoading]   = useState(true);
  const [updating, setUpdating] = useState(null);

  const load = () => {
    setLoading(true);
    getBookings()
      .then((r) => setBookings(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleStatus = async (id, status) => {
    setUpdating(id);
    await updateBookingStatus(id, status);
    setUpdating(null);
    load();
  };

  const filtered = filter === "all"
    ? bookings
    : bookings.filter((b) => b.status === filter);

  return (
    <div style={styles.page}>
      <h1 style={styles.heading}>Bookings</h1>
      <p style={styles.sub}>{bookings.length} total bookings</p>

      {/* Filter tabs */}
      <div style={styles.tabs}>
        {["all", ...STATUS_OPTIONS].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            style={{ ...styles.tab, ...(filter === s ? styles.tabActive : {}) }}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={styles.empty}>Loading…</div>
      ) : filtered.length === 0 ? (
        <div style={styles.empty}>No bookings found.</div>
      ) : (
        <div style={styles.list}>
          {filtered.map((b) => {
            const bc = badgeStyle(b.status);
            return (
              <div key={b.id} style={styles.card}>
                <div style={styles.cardLeft}>
                  <div style={styles.name}>{b.customer_name || "Anonymous"}</div>
                  <div style={styles.meta}>
                    💆 {b.service} &nbsp;•&nbsp; 📅 {b.booking_date} &nbsp;•&nbsp; 🕐 {b.booking_time}
                  </div>
                  <div style={styles.tgId}>Telegram ID: {b.telegram_id}</div>
                </div>
                <div style={styles.cardRight}>
                  <span style={{ ...styles.badge, background: bc.bg, color: bc.color }}>
                    {b.status}
                  </span>
                  <select
                    value={b.status}
                    disabled={updating === b.id}
                    onChange={(e) => handleStatus(b.id, e.target.value)}
                    style={styles.select}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  page:      { padding: "32px 36px", maxWidth: 900 },
  heading:   { margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: "#1a1f2e" },
  sub:       { color: "#64748b", marginBottom: 24, fontSize: 14 },
  tabs:      { display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" },
  tab: {
    padding: "6px 16px",
    border: "1.5px solid #e2e8f0",
    background: "#fff",
    borderRadius: 20,
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 500,
    color: "#64748b",
  },
  tabActive: { background: "#3b82f6", borderColor: "#3b82f6", color: "#fff" },
  list:      { display: "flex", flexDirection: "column", gap: 12 },
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: "18px 20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
  },
  cardLeft:  { flex: 1 },
  cardRight: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 },
  name:      { fontWeight: 600, color: "#1a1f2e", fontSize: 15 },
  meta:      { color: "#64748b", fontSize: 13, marginTop: 4 },
  tgId:      { color: "#94a3b8", fontSize: 11, marginTop: 2 },
  badge: {
    padding: "3px 10px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600,
    textTransform: "capitalize",
  },
  select: {
    padding: "6px 10px",
    borderRadius: 6,
    border: "1.5px solid #e2e8f0",
    fontSize: 13,
    cursor: "pointer",
  },
  empty: { padding: 48, textAlign: "center", color: "#94a3b8" },
};
