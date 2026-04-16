import { useEffect, useState } from "react";
import { getStats, getBookings } from "../lib/api";

function StatCard({ icon, label, value, color }) {
  return (
    <div style={{ ...styles.card, borderTop: `4px solid ${color}` }}>
      <div style={styles.cardIcon}>{icon}</div>
      <div style={styles.cardValue}>{value ?? "—"}</div>
      <div style={styles.cardLabel}>{label}</div>
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    pending:   { bg: "#fef3c7", text: "#92400e" },
    confirmed: { bg: "#d1fae5", text: "#065f46" },
    completed: { bg: "#dbeafe", text: "#1e40af" },
    cancelled: { bg: "#fee2e2", text: "#991b1b" },
  };
  const c = colors[status] || { bg: "#f1f5f9", text: "#475569" };
  return (
    <span style={{ ...styles.badge, background: c.bg, color: c.text }}>
      {status}
    </span>
  );
}

export default function Dashboard() {
  const [stats, setStats]       = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([getStats(), getBookings()])
      .then(([s, b]) => {
        setStats(s.data);
        setBookings(b.data.slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={styles.loading}>Loading dashboard…</div>;

  return (
    <div style={styles.page}>
      <h1 style={styles.heading}>Dashboard</h1>
      <p style={styles.sub}>Welcome back, Admin 👋</p>

      <div style={styles.grid}>
        <StatCard icon="📅" label="Total Bookings"   value={stats?.total_bookings}   color="#3b82f6" />
        <StatCard icon="⏳" label="Pending"           value={stats?.pending_bookings} color="#f59e0b" />
        <StatCard icon="🛍️" label="Total Orders"     value={stats?.total_orders}     color="#10b981" />
        <StatCard icon="👤" label="Customers"         value={stats?.total_customers}  color="#8b5cf6" />
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Recent Bookings</h2>
        <div style={styles.table}>
          <div style={styles.tableHead}>
            <span>Customer</span>
            <span>Service</span>
            <span>Date</span>
            <span>Time</span>
            <span>Status</span>
          </div>
          {bookings.length === 0 && (
            <div style={styles.empty}>No bookings yet. Share your bot link!</div>
          )}
          {bookings.map((b) => (
            <div key={b.id} style={styles.tableRow}>
              <span>{b.customer_name || "—"}</span>
              <span>{b.service}</span>
              <span>{b.booking_date}</span>
              <span>{b.booking_time}</span>
              <StatusBadge status={b.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page:         { padding: "32px 36px", maxWidth: 1000 },
  heading:      { margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: "#1a1f2e" },
  sub:          { color: "#64748b", marginBottom: 32, fontSize: 14 },
  loading:      { padding: 48, color: "#64748b", textAlign: "center" },
  grid:         { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 36 },
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: "20px 24px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
  },
  cardIcon:     { fontSize: 24, marginBottom: 8 },
  cardValue:    { fontSize: 32, fontWeight: 700, color: "#1a1f2e" },
  cardLabel:    { fontSize: 13, color: "#64748b", marginTop: 4 },
  section:      {},
  sectionTitle: { fontSize: 18, fontWeight: 600, color: "#1a1f2e", marginBottom: 12 },
  table:        { background: "#fff", borderRadius: 12, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.07)" },
  tableHead: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr",
    padding: "12px 20px",
    background: "#f8fafc",
    fontSize: 12,
    fontWeight: 600,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  tableRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr",
    padding: "14px 20px",
    borderTop: "1px solid #f1f5f9",
    fontSize: 14,
    color: "#374151",
    alignItems: "center",
  },
  badge: {
    display: "inline-block",
    padding: "2px 10px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600,
    textTransform: "capitalize",
  },
  empty: { padding: "28px 20px", color: "#94a3b8", textAlign: "center", fontSize: 14 },
};
