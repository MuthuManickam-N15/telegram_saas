from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import webhook, bookings, customers, auth
from utils.config import settings
import uvicorn

app = FastAPI(
    title="TeleBooker SaaS API",
    description="Telegram-based booking & order SaaS for local businesses",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Lock to your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(webhook.router, prefix="/webhook", tags=["Telegram Webhook"])
app.include_router(bookings.router, prefix="/api/bookings", tags=["Bookings"])
app.include_router(customers.router, prefix="/api/customers", tags=["Customers"])
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])

@app.get("/")
def root():
    return {"status": "TeleBooker API is running 🚀"}

@app.get("/health")
def health():
    return {"status": "ok"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
