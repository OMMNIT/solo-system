from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import Base, engine

# Models
from app.models.user import User
from app.models.workout import Workout
from app.models.progress import UserProgress, WorkoutReward

# API Routers
from app.api.v1.auth import router as auth_router
from app.api.v1.workouts import router as workout_router
from app.api.progress import router as progress_router


# ============================================================
# FastAPI Application
# ============================================================

app = FastAPI(
    title="Solo System API",
    version="1.0.0",
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# Database
# ============================================================

Base.metadata.create_all(bind=engine)


# ============================================================
# API Routes
# ============================================================

app.include_router(auth_router)
app.include_router(workout_router)
app.include_router(progress_router)


# ============================================================
# Root
# ============================================================

@app.get("/")
def root():
    return {
        "message": "Solo System API is running"
    }