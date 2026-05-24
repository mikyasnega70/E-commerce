# ShopHub Backend

## Setup

1. `cd backend`
2. `python -m venv venv`
3. `venv\Scripts\activate` (Windows) or `source venv/bin/activate` (macOS/Linux)
4. `pip install -r requirements.txt`
5. Copy `.env.example` to `.env` and fill in your values
6. `alembic upgrade head`
7. `uvicorn app.main:app --reload`

The API will be available at `http://localhost:8000`.  
Interactive docs: `http://localhost:8000/docs`

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | required |
| `SECRET_KEY` | JWT signing secret | required |
| `ALGORITHM` | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token TTL | `30` |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Refresh token TTL | `7` |
| `UPLOAD_DIR` | Directory for uploaded images | `uploads` |
| `MAX_IMAGE_SIZE_MB` | Max upload size in MB | `5` |
