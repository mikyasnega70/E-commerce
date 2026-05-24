import io
import os
import uuid

import cloudinary
import cloudinary.uploader
from fastapi import HTTPException, UploadFile, status

from app.core.config import settings

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp"}


def _configure_cloudinary() -> None:
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )


async def save_image(file: UploadFile, upload_dir: str) -> str:
    """
    Upload an image. Returns a Cloudinary HTTPS URL if Cloudinary is configured,
    otherwise saves to local disk and returns the relative file path.
    """
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type '{file.content_type}'. Allowed: jpeg, png, gif, webp.",
        )

    contents = await file.read()
    max_bytes = settings.MAX_IMAGE_SIZE_MB * 1024 * 1024
    if len(contents) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large. Maximum size is {settings.MAX_IMAGE_SIZE_MB} MB.",
        )

    if settings.cloudinary_enabled:
        return await _upload_to_cloudinary(contents, file.filename)
    else:
        return _save_to_disk(contents, file.filename, upload_dir)


async def _upload_to_cloudinary(contents: bytes, filename: str | None) -> str:
    _configure_cloudinary()
    # Derive a clean public_id from the filename (no extension)
    base = filename.rsplit(".", 1)[0] if filename and "." in filename else "image"
    public_id = f"shophub/{base}_{uuid.uuid4().hex[:8]}"

    result = cloudinary.uploader.upload(
        io.BytesIO(contents),
        public_id=public_id,
        overwrite=False,
        resource_type="image",
    )
    return result["secure_url"]


def _save_to_disk(contents: bytes, filename: str | None, upload_dir: str) -> str:
    ext = filename.rsplit(".", 1)[-1] if filename and "." in filename else "jpg"
    dest_filename = f"{uuid.uuid4()}.{ext}"
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, dest_filename)
    with open(file_path, "wb") as f:
        f.write(contents)
    return file_path


def delete_image(path: str) -> None:
    """Delete a local file. Cloudinary deletions should be handled via the Cloudinary API separately."""
    if path and not path.startswith("http") and os.path.exists(path):
        os.remove(path)
