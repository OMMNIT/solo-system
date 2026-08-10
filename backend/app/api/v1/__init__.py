from fastapi import APIRouter

from app.api.v1.workouts import router as workouts_router


router = APIRouter()

router.include_router(workouts_router)