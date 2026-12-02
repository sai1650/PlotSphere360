import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
from app.db.session import SessionLocal
from app.db.init_db import init_db
from app.api.v1.auth import router as auth_router
from app.api.v1.ventures import router as ventures_router
from app.api.v1.ai_studio import router as ai_studio_router
from app.api.v1.materials import router as materials_router
from app.api.v1.quotations import router as quotations_router
from app.api.v1.construction import router as construction_router
from app.api.v1.verification import router as verification_router
from app.api.v1.messages import router as messages_router
from app.api.v1.analytics import router as analytics_router
from app.api.v1.client import router as client_router
from app.api.v1.builder import router as builder_router
from app.api.v1.admin import router as admin_router
from app.api.v1.notifications import router as notifications_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB & Seed data on boot
    db = SessionLocal()
    try:
        init_db(db)
    finally:
        db.close()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="PlotSphere AI 360 - B2B Real Estate, AI Architectural Design & Construction Management Platform",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static uploads directory for persistent venture & site media
uploads_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(os.path.join(uploads_dir, "ventures"), exist_ok=True)
app.mount("/static/uploads", StaticFiles(directory=uploads_dir), name="uploads")

# Register v1 Routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(ventures_router, prefix=settings.API_V1_STR)
app.include_router(ai_studio_router, prefix=settings.API_V1_STR)
app.include_router(materials_router, prefix=settings.API_V1_STR)
app.include_router(quotations_router, prefix=settings.API_V1_STR)
app.include_router(construction_router, prefix=settings.API_V1_STR)
app.include_router(verification_router, prefix=settings.API_V1_STR)
app.include_router(messages_router, prefix=settings.API_V1_STR)
app.include_router(analytics_router, prefix=settings.API_V1_STR)
app.include_router(client_router, prefix=settings.API_V1_STR)
app.include_router(builder_router, prefix=settings.API_V1_STR)
app.include_router(admin_router, prefix=settings.API_V1_STR)
app.include_router(notifications_router, prefix=settings.API_V1_STR)

@app.get("/health")
def healthcheck():
    return {
        "status": "healthy",
        "service": "PlotSphere AI 360 Core API",
        "version": settings.VERSION,
        "database": "connected"
    }

@app.get("/")
def root():
    return {
        "message": "Welcome to PlotSphere AI 360 Enterprise API",
        "docs": "/docs",
        "status": "operational"
    }

# WebSocket Hub for live real-time site events & messages
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                pass

manager = ConnectionManager()

@app.websocket("/api/v1/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            await manager.broadcast({"sender": client_id, "data": data})
    except WebSocketDisconnect:
        manager.disconnect(websocket)
