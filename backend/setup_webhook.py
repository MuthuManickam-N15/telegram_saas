"""
Run this script once to register your webhook with Telegram.
Usage:
    python setup_webhook.py
"""
import httpx
import os
from dotenv import load_dotenv

load_dotenv()

TOKEN  = os.getenv("TELEGRAM_BOT_TOKEN")
SECRET = os.getenv("TELEGRAM_WEBHOOK_SECRET", "my-webhook-secret")
URL    = os.getenv("APP_URL", "http://localhost:8000")

webhook_url = f"{URL}/webhook/{SECRET}"

response = httpx.post(
    f"https://api.telegram.org/bot{TOKEN}/setWebhook",
    json={"url": webhook_url, "allowed_updates": ["message", "callback_query"]}
)

print("Response:", response.json())
if response.json().get("ok"):
    print(f"✅ Webhook set to: {webhook_url}")
else:
    print("❌ Failed to set webhook. Check your token and URL.")
