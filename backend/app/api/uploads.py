from fastapi import APIRouter, Depends, UploadFile

from app.api.deps import get_current_user
from app.core.config import settings
from app.models.user import User
from app.services.image_service import save_image

router = APIRouter(prefix="/uploads", tags=["uploads"])


@router.post("/image")
async def upload_image(
    file: UploadFile,
    current_user: User = Depends(get_current_user),
) -> dict[str, str]:
    path = await save_image(file, upload_dir=settings.UPLOAD_DIR)
    # Cloudinary returns a full https:// URL; local disk returns a relative path
    url = path if path.startswith("http") else "/" + path.replace("\\", "/")
    return {"url": url}
