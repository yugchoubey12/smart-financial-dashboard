from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from app.config.database import mongo_db
import os

load_dotenv()

app = FastAPI(title="Smart Financial Dashboard API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    try:
        mongo_db.command("ping")
        print("✓ MongoDB connected")
    except Exception as e:
        print(f"✗ MongoDB connection failed: {e}")

@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "message": "Smart Financial Dashboard API is running",
        "version": "1.0.0"
    }
