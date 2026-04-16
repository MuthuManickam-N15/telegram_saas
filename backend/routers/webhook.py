from fastapi import APIRouter, Request, HTTPException
from utils.config import settings
from services.bot_service import (
    send_message, answer_callback,
    main_menu_keyboard, faq_keyboard, booking_date_keyboard,
    time_slot_keyboard, service_keyboard,
    WELCOME_MSG, FAQ_HOURS, FAQ_PRICE, FAQ_LOC, CONTACT
)
from services.booking_service import (
    upsert_user, create_booking, create_order, get_bookings_by_telegram
)

router = APIRouter()

# In-memory session store (use Redis in production)
user_sessions: dict[int, dict] = {}

def get_session(user_id: int) -> dict:
    if user_id not in user_sessions:
        user_sessions[user_id] = {}
    return user_sessions[user_id]

def clear_session(user_id: int):
    user_sessions[user_id] = {}

# ─── Webhook endpoint ────────────────────────────────────────────────────────

@router.post("/{secret}")
async def telegram_webhook(secret: str, request: Request):
    if secret != settings.TELEGRAM_WEBHOOK_SECRET:
        raise HTTPException(status_code=403, detail="Invalid secret")

    update = await request.json()
    
    # Route to handler
    if "message" in update:
        await handle_message(update["message"])
    elif "callback_query" in update:
        await handle_callback(update["callback_query"])

    return {"ok": True}

# ─── Message handler ─────────────────────────────────────────────────────────

async def handle_message(message: dict):
    chat_id   = message["chat"]["id"]
    user      = message.get("from", {})
    text      = message.get("text", "")
    first     = user.get("first_name", "there")
    username  = user.get("username", "")

    # Save user to DB
    upsert_user(chat_id, username, first)
    session = get_session(chat_id)

    # Handle conversation state
    state = session.get("state")

    if state == "awaiting_name_for_booking":
        session["customer_name"] = text
        session["state"] = None
        # Confirm booking
        booking = create_booking(
            telegram_id=chat_id,
            service=session.get("service", "General"),
            booking_date=session.get("date", ""),
            booking_time=session.get("time", ""),
            name=text
        )
        clear_session(chat_id)
        await send_message(chat_id,
            f"✅ <b>Booking Confirmed!</b>\n\n"
            f"👤 Name: {text}\n"
            f"💆 Service: {booking['service']}\n"
            f"📅 Date: {booking['booking_date']}\n"
            f"🕐 Time: {booking['booking_time']}\n\n"
            f"We'll see you soon! Reply /start to go back to the menu.",
        )
        return

    if state == "awaiting_order_item":
        session["order_item"] = text
        session["state"] = "awaiting_order_notes"
        await send_message(chat_id, "📝 Any special requests or notes? (or type 'none')")
        return

    if state == "awaiting_order_notes":
        notes = text if text.lower() != "none" else ""
        order = create_order(
            telegram_id=chat_id,
            item=session.get("order_item", ""),
            notes=notes,
            name=session.get("customer_name", first)
        )
        clear_session(chat_id)
        await send_message(chat_id,
            f"✅ <b>Order Received!</b>\n\n"
            f"🛍️ Item: {order['item']}\n"
            f"📝 Notes: {order['notes'] or 'None'}\n"
            f"📦 Status: {order['status'].title()}\n\n"
            f"We'll process your order shortly! Reply /start for menu.",
        )
        return

    # Default commands
    if text in ["/start", "/menu"]:
        await send_message(chat_id, WELCOME_MSG, main_menu_keyboard())
    elif text == "/bookings":
        bookings = get_bookings_by_telegram(chat_id)
        if not bookings:
            await send_message(chat_id, "You have no bookings yet. Use /start to book one!")
        else:
            msg = "📅 <b>Your Bookings:</b>\n\n"
            for b in bookings[:5]:
                msg += f"• {b['service']} on {b['booking_date']} at {b['booking_time']} — <i>{b['status']}</i>\n"
            await send_message(chat_id, msg)
    else:
        await send_message(chat_id, "Use /start to see the menu 👇", main_menu_keyboard())

# ─── Callback handler ────────────────────────────────────────────────────────

async def handle_callback(callback: dict):
    chat_id  = callback["message"]["chat"]["id"]
    data     = callback["data"]
    cb_id    = callback["id"]
    user     = callback.get("from", {})
    first    = user.get("first_name", "there")
    session  = get_session(chat_id)

    await answer_callback(cb_id)

    if data == "main_menu":
        await send_message(chat_id, WELCOME_MSG, main_menu_keyboard())

    elif data == "book":
        session["state"] = "selecting_service"
        await send_message(chat_id, "💆 <b>Choose a Service:</b>", service_keyboard())

    elif data.startswith("service_"):
        service = data.replace("service_", "").replace("_", " ").title()
        session["service"] = service
        await send_message(chat_id, f"✅ Service: <b>{service}</b>\n\n📅 Now choose a date:", booking_date_keyboard())

    elif data.startswith("date_"):
        date_str = data.replace("date_", "")
        session["date"] = date_str
        await send_message(chat_id, f"📅 Date: <b>{date_str}</b>\n\n🕐 Choose a time slot:", time_slot_keyboard(date_str))

    elif data.startswith("time_"):
        parts = data.split("_")
        # format: time_YYYY-MM-DD_HH:MM
        session["time"] = parts[-1]
        session["state"] = "awaiting_name_for_booking"
        await send_message(chat_id, f"🕐 Time: <b>{parts[-1]}</b>\n\n👤 Please enter your <b>full name</b> to confirm:")

    elif data == "order":
        session["state"] = "awaiting_order_item"
        session["customer_name"] = first
        await send_message(chat_id, "🛍️ <b>Place an Order</b>\n\nWhat would you like to order?\n(Type the item name below)")

    elif data == "faq":
        await send_message(chat_id, "❓ <b>Frequently Asked Questions</b>\n\nWhat would you like to know?", faq_keyboard())

    elif data == "faq_hours":
        await send_message(chat_id, FAQ_HOURS, faq_keyboard())
    elif data == "faq_price":
        await send_message(chat_id, FAQ_PRICE, faq_keyboard())
    elif data == "faq_location":
        await send_message(chat_id, FAQ_LOC, faq_keyboard())
    elif data == "contact":
        await send_message(chat_id, CONTACT, main_menu_keyboard())
