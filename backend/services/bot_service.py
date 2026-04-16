import httpx
from utils.config import settings

TELEGRAM_API = f"https://api.telegram.org/bot{settings.TELEGRAM_BOT_TOKEN}"

# ─── Low-level API calls ────────────────────────────────────────────────────

async def send_message(chat_id: int, text: str, reply_markup: dict = None):
    payload = {"chat_id": chat_id, "text": text, "parse_mode": "HTML"}
    if reply_markup:
        payload["reply_markup"] = reply_markup
    async with httpx.AsyncClient() as client:
        await client.post(f"{TELEGRAM_API}/sendMessage", json=payload)

async def answer_callback(callback_query_id: str, text: str = ""):
    async with httpx.AsyncClient() as client:
        await client.post(f"{TELEGRAM_API}/answerCallbackQuery", json={
            "callback_query_id": callback_query_id,
            "text": text
        })

# ─── Keyboard builders ───────────────────────────────────────────────────────

def main_menu_keyboard():
    return {
        "inline_keyboard": [
            [{"text": "📅 Book Appointment", "callback_data": "book"}],
            [{"text": "🛍️ Place Order",       "callback_data": "order"}],
            [{"text": "❓ FAQ",                "callback_data": "faq"}],
            [{"text": "📞 Contact Us",         "callback_data": "contact"}],
        ]
    }

def faq_keyboard():
    return {
        "inline_keyboard": [
            [{"text": "🕐 Opening Hours",  "callback_data": "faq_hours"}],
            [{"text": "💰 Pricing",        "callback_data": "faq_price"}],
            [{"text": "📍 Location",       "callback_data": "faq_location"}],
            [{"text": "⬅️ Back to Menu",   "callback_data": "main_menu"}],
        ]
    }

def booking_date_keyboard():
    """Returns next 7 days as quick-pick buttons."""
    from datetime import date, timedelta
    today = date.today()
    buttons = []
    for i in range(1, 8):
        d = today + timedelta(days=i)
        label = d.strftime("%a %b %d")
        buttons.append([{"text": label, "callback_data": f"date_{d.isoformat()}"}])
    buttons.append([{"text": "⬅️ Back", "callback_data": "main_menu"}])
    return {"inline_keyboard": buttons}

def time_slot_keyboard(date_str: str):
    slots = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"]
    buttons = []
    for slot in slots:
        buttons.append([{"text": f"🕐 {slot}", "callback_data": f"time_{date_str}_{slot}"}])
    buttons.append([{"text": "⬅️ Back", "callback_data": "book"}])
    return {"inline_keyboard": buttons}

def service_keyboard():
    services = ["Haircut", "Facial", "Massage", "Manicure", "Consultation", "General Service"]
    buttons = [[{"text": s, "callback_data": f"service_{s.lower().replace(' ','_')}"}] for s in services]
    buttons.append([{"text": "⬅️ Back", "callback_data": "main_menu"}])
    return {"inline_keyboard": buttons}

# ─── Message content ─────────────────────────────────────────────────────────

WELCOME_MSG = """👋 <b>Welcome to our Business Bot!</b>

I can help you with:
• 📅 Book an appointment
• 🛍️ Place an order
• ❓ Get answers to FAQs
• 📞 Get contact info

Please choose an option below 👇"""

FAQ_HOURS  = "🕐 <b>Opening Hours</b>\nMon–Sat: 9:00 AM – 7:00 PM\nSunday: 10:00 AM – 4:00 PM"
FAQ_PRICE  = "💰 <b>Pricing</b>\nHaircut: ₹300\nFacial: ₹500\nMassage: ₹800\nManicure: ₹400\n\nAll prices inclusive of taxes."
FAQ_LOC    = "📍 <b>Location</b>\n123 Main Street, City Center\n\nNear City Mall. Free parking available.\n📍 Google Maps: https://maps.google.com"
CONTACT    = "📞 <b>Contact Us</b>\nPhone: +91 98765 43210\nEmail: hello@yourbusiness.com\nInstagram: @yourbusiness"
