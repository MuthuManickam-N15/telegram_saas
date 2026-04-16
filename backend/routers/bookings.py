from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.booking_service import (
    get_all_bookings, get_booking_by_id,
    update_booking_status, get_all_orders,
    update_order_status, get_stats
)

router = APIRouter()

class StatusUpdate(BaseModel):
    status: str

# ─── Bookings ────────────────────────────────────────────────────────────────

@router.get("/")
def list_bookings():
    return get_all_bookings()

@router.get("/stats")
def dashboard_stats():
    return get_stats()

@router.get("/{booking_id}")
def get_booking(booking_id: str):
    booking = get_booking_by_id(booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return booking

@router.patch("/{booking_id}/status")
def update_status(booking_id: str, body: StatusUpdate):
    valid = ["pending", "confirmed", "completed", "cancelled"]
    if body.status not in valid:
        raise HTTPException(status_code=400, detail=f"Status must be one of {valid}")
    update_booking_status(booking_id, body.status)
    return {"message": "Status updated"}

# ─── Orders ──────────────────────────────────────────────────────────────────

@router.get("/orders/all")
def list_orders():
    return get_all_orders()

@router.patch("/orders/{order_id}/status")
def update_order(order_id: str, body: StatusUpdate):
    update_order_status(order_id, body.status)
    return {"message": "Order status updated"}
