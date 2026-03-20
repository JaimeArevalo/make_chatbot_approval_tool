import os


from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from app.routes.auth import router as auth_router 
from app.routes.approval import router as approval_router 
from app.logger import logger
from contextlib import asynccontextmanager
from app.database import mongo_client 
from app.routes.dashboard import router as dashboard_router

@asynccontextmanager
async def lifespan(app: FastAPI):

    try:
        result = await mongo_client.admin.command("ping")
        if result.get("ok") != 1.0:
            raise Exception("MongoDB ping no OK")
        logger.info("✅ MongoDB connected")
    except Exception as e:
        logger.error(f"❌ Error connecting to MongoDB: {e}")
        raise e

    yield

    logger.info("App shutting down...")

app = FastAPI(lifespan=lifespan)

@app.middleware("http")
async def log_requests(request: Request, call_next):
    logger.info(f"Request received: method={request.method} url={request.url}")
    response = await call_next(request)
    logger.info(f"Request completed: status={response.status_code}")
    return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health", tags=["Default"])
async def health_check():
    return {"status": "OK"}

app.include_router(auth_router, prefix="/api/auth", tags=["Auth"])
app.include_router(approval_router, prefix="/api/approval", tags=["Approval"])
app.include_router(dashboard_router, prefix="/api/dashboard", tags=["dashboard"])

if os.path.exists("build"):
    app.mount("/assets", StaticFiles(directory="build/assets"), name="assets")
    
    @app.get("/{full_path:path}")
    async def serve_react_app(full_path: str):
        if full_path.startswith("api/"):
            return {"error": "API endpoint not found"}
        
        file_path = f"build/{full_path}"
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        
        return FileResponse("build/index.html")
else:
    logger.warning("⚠️  Build folder not found. Serving only API.")
    
    @app.get("/")
    async def root():
        return {"message": "API Working. Frontend unavailable."}