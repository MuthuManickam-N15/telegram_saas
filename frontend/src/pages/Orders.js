import { useEffect, useState } from "react";
import { getOrders, updateOrderStatus } from "../lib/api";

const ORDER_STATUSES = ["received", "processing", "ready", "delivered", "cancelled"];

export default function Orders() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const load = () => {
    setLoading(true);
    getOrders().then((r) => setOrders(r.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleStatus = async (id, status) => {
    setUpdating(id);
    await updateOrderStatus(id, status);
    setUpdating(null);
    load();
  };

  const statusColor = (s) => ({
    received:   "#3b82f6",
    processing: "#f59e0b",
    ready:      "#10b981",
    delivered:  "#8b5cf6",
    cancelled:  "#ef4444",
  }[s] || "#64748b");

  return (
    <div style={styles.page}>
      <h1 style={styles.heading}>Orders</h1>
      <p style={styles.sub}>{orders.length} total orders</p>

      {loading ? (
        <div style={styles.empty}>Loading…</div>
      ) : orders.length === 0 ? (
        <div style={styles.empty}>No orders yet.</div>
      ) : (
        <div style={styles.list}>
          {orders.map((o) => (
            <div key={o.id} style={styles.card}>
              <div style={{ ...styles.dot, background: statusColor(o.status) }} />
              <div style={styles.info}>
                <div style={styles.name}>{o.customer_name || "Customer"}</div>
                <div style={styles.item}>🛍️ {o.item}</div>
                {o.notes && <div style={styles.notes}>📝 {o.notes}</div>}
                <div style={styles.time}>
                  {new Date(o.created_at).toLocaleString()}
                </div>
              </div>
              <div style={styles.controls}>
                <span style={{ ...styles.badge, background: statusColor(o.status) + "22", color: statusColor(o.status) }}>
                  {o.status}
                </span>
                <select
                  value={o.status}
                  disabled={updating === o.id}
                  onChange={(e) => handleStatus(o.id, e.target.value)}
                  style={styles.select}
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  page:     { padding: "32px 36px", maxWidth: 900 },
  heading:  { margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: "#1a1f2e" },
  sub:      { color: "#64748b", marginBottom: 24, fontSize: 14 },
  list:     { display: "flex", flexDirection: "column", gap: 12 },
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: "18px 20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
    display: "flex",
    alignItems: "center",
    gap: 16,
  },
  dot:      { width: 10, height: 10, borderRadius: "50%", flexShrink: 0 },
  info:     { flex: 1 },
  name:     { fontWeight: 600, color: "#1a1f2e", fontSize: 15 },
  item:     { color: "#374151", fontSize: 14, marginTop: 3 },
  notes:    { color: "#64748b", fontSize: 13, marginTop: 2 },
  time:     { color: "#94a3b8", fontSize: 11, marginTop: 4 },
  controls: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 },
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
