from fastapi import APIRouter
from utils.supabase_client import get_supabase

router = APIRouter()
db = get_supabase()

@router.get("/")
def list_customers():
    result = db.table("users").select("*").order("updated_at", desc=True).execute()
    return result.data

@router.get("/{telegram_id}")
def get_customer(telegram_id: str):
    result = db.table("users").select("*").eq("telegram_id", telegram_id).execute()
    if not result.data:
        return {"error": "Not found"}
    user = result.data[0]
    bookings = db.table("bookings").select("*").eq("telegram_id", telegram_id).execute().data
    orders   = db.table("orders").select("*").eq("telegram_id", telegram_id).execute().data
    return {"user": user, "bookings": bookings, "orders": orders}
