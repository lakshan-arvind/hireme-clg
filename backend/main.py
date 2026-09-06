from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import auth, student, jobs, ai_engine, institution

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for HireMe – AI-Powered Academia–Industry Collaboration & Employability Platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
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
app.include_router(ai_engine.router, prefix=f"{settings.API_V1_STR}/ai", tags=["AI Engine & Mock Interviews"])
app.include_router(institution.router, prefix=f"{settings.API_V1_STR}/institutions", tags=["Institutional Analytics"])


@app.get("/", tags=["Health Check"])
async def root():
    return {
        "status": "online",
        "platform": "HireMe AI Employability Ecosystem API",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health Check"])
async def health():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
