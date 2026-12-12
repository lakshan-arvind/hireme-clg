import asyncio
import sys
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import auth, student, jobs, ai_engine, applications, notifications, skill_analysis, proctoring
from app.database import close_database, get_database, using_supabase
from app.seed import seed_demo_users

@asynccontextmanager
async def lifespan(app: FastAPI):
    await get_database()
    await seed_demo_users()
    # Warm the embedding model in a worker thread so the first request that needs
    # it does not have to wait for a (possibly first-time) model download.
    warmup = None
    if "pytest" not in sys.modules:
        from app.services.embedding_service import _load_bge

        warmup = asyncio.create_task(asyncio.to_thread(_load_bge))
    # M9: delete proctoring snapshots older than the retention period, now and every 12 hours.
    sweeper = None
    if "pytest" not in sys.modules:
        from app.services.retention import retention_loop

        sweeper = asyncio.create_task(retention_loop(get_database))
    yield
    if warmup and not warmup.done():
        warmup.cancel()
    if sweeper:
        sweeper.cancel()
    await close_database()


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for HireMe – skill-based recruitment connecting job seekers and employers",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication & Roles"])
app.include_router(student.router, prefix=f"{settings.API_V1_STR}/students", tags=["Student Profiles & Skills"])
app.include_router(jobs.router, prefix=f"{settings.API_V1_STR}/opportunities", tags=["Jobs, Internships & Projects"])
app.include_router(applications.router, prefix=f"{settings.API_V1_STR}/applications", tags=["Applications & Recruitment"])
app.include_router(ai_engine.router, prefix=f"{settings.API_V1_STR}/ai", tags=["AI Engine & Mock Interviews"])
app.include_router(notifications.router, prefix=f"{settings.API_V1_STR}/notifications", tags=["Notifications"])
app.include_router(proctoring.router, prefix=f"{settings.API_V1_STR}/proctoring", tags=["Proctoring Agent"])
app.include_router(
    skill_analysis.router,
    prefix=f"{settings.API_V1_STR}/skill-analysis",
    tags=["Skill Analysis Journey"],
)


@app.get("/", tags=["Health Check"])
async def root():
    return {
        "status": "online",
        "platform": "HireMe Skill-Based Recruitment API",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health Check"])
async def health():
    return {"status": "healthy", "database": "supabase" if using_supabase() else "local-json"}


@app.get("/json/version", include_in_schema=False)
async def json_version():
    return {"Browser": "HireMe API", "Protocol-Version": "1.0"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
