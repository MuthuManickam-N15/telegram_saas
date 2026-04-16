from utils.supabase_client import get_supabase
from datetime import datetime

db = get_supabase()

# ─── User management ─────────────────────────────────────────────────────────

def upsert_user(telegram_id: int, username: str, first_name: str):
    """Create or update a Telegram user in our DB."""
    db.table("users").upsert({
        "telegram_id": str(telegram_id),
        "username": username or "",
        "first_name": first_name or "",
        "updated_at": datetime.utcnow().isoformat()
    }, on_conflict="telegram_id").execute()

def get_user(telegram_id: int):
    result = db.table("users").select("*").eq("telegram_id", str(telegram_id)).execute()
    return result.data[0] if result.data else None

# ─── Booking management ──────────────────────────────────────────────────────

def create_booking(telegram_id: int, service: str, booking_date: str, booking_time: str, name: str):
    result = db.table("bookings").insert({
        "telegram_id": str(telegram_id),
        "customer_name": name,
        "service": service,
        "booking_date": booking_date,
        "booking_time": booking_time,
        "status": "pending",
        "created_at": datetime.utcnow().isoformat()
    }).execute()
    return result.data[0] if result.data else None

def get_all_bookings():
    result = db.table("bookings").select("*").order("created_at", desc=True).execute()
    return result.data

def get_booking_by_id(booking_id: str):
    result = db.table("bookings").select("*").eq("id", booking_id).execute()
    return result.data[0] if result.data else None

def update_booking_status(booking_id: str, status: str):
    db.table("bookings").update({"status": status}).eq("id", booking_id).execute()

def get_bookings_by_telegram(telegram_id: int):
    result = db.table("bookings").select("*").eq("telegram_id", str(telegram_id)).order("created_at", desc=True).execute()
    return result.data

# ─── Order management ────────────────────────────────────────────────────────

def create_order(telegram_id: int, item: str, notes: str, name: str):
    result = db.table("orders").insert({
        "telegram_id": str(telegram_id),
        "customer_name": name,
        "item": item,
        "notes": notes,
        "status": "received",
        "created_at": datetime.utcnow().isoformat()
    }).execute()
    return result.data[0] if result.data else None

def get_all_orders():
    result = db.table("orders").select("*").order("created_at", desc=True).execute()
    return result.data

def update_order_status(order_id: str, status: str):
    db.table("orders").update({"status": status}).eq("id", order_id).execute()

# ─── Dashboard stats ─────────────────────────────────────────────────────────

def get_stats():
    bookings = db.table("bookings").select("id, status").execute().data
    orders   = db.table("orders").select("id, status").execute().data
    users    = db.table("users").select("id").execute().data
    return {
        "total_bookings":  len(bookings),
        "pending_bookings": sum(1 for b in bookings if b["status"] == "pending"),
        "total_orders":    len(orders),
        "total_customers": len(users),
    }
