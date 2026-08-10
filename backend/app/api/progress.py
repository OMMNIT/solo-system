from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.progress import ProgressResponse
from app.services.progress_service import get_or_create_progress


router = APIRouter(
    prefix="/progress",
    tags=["Progress"],
)


@router.get(
    "/me",
    response_model=ProgressResponse,
)
def get_my_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    progress = get_or_create_progress(
        db=db,
        user_id=current_user.id,
    )

    return progress