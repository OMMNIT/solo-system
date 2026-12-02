from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# ============================================================
# MODELS
# ============================================================
# Importing models ensures SQLAlchemy knows about all models
# when the application starts.

from app.models.user import User
from app.models.workout import Workout

from app.models.progress import (
    UserProgress,
    WorkoutReward,
)

from app.models.quest import (
    Quest,
    UserQuest,
    QuestReward,
)

from app.models.habit import (
    Habit,
    UserHabit,
    HabitCompletion,
)


# ============================================================
# API ROUTERS
# ============================================================

from app.api.v1.auth import router as auth_router
from app.api.v1.workouts import router as workout_router
from app.api.progress import router as progress_router

from app.api.quests import router as quest_router
from app.api.leaderboard import router as leaderboard_router


# ============================================================
# APPLICATION
# ============================================================

app = FastAPI(
    title="Solo System API",
    description="Backend API for Solo System",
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
# ROOT
# ============================================================

@app.get("/")
def root():
    return {
        "message": "Solo System API is running",
        "status": "ok",
    }


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
    }


# ============================================================
# AUTHENTICATION
# ============================================================

app.include_router(
    auth_router
)


# ============================================================
# WORKOUTS
# ============================================================

app.include_router(
    workout_router
)


# ============================================================
# PROGRESS
# ============================================================

app.include_router(
    progress_router
)


# ============================================================
# QUESTS
# ============================================================

app.include_router(
    quest_router
)


# ============================================================
# LEADERBOARD
# ============================================================

app.include_router(
    leaderboard_router
)