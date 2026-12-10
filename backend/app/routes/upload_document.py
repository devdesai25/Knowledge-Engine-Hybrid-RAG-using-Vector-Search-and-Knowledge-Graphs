from uuid import UUID
from fastapi import File, APIRouter, UploadFile, Depends, Request
from sqlalchemy import and_, func, select
from backend.app.models.bm25_text_search import Document
from backend.app.models.chunks import Chunk
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.services.upload_service import upload_service
from backend.app.services.auth_service import get_current_user
from backend.app.database.supabase import get_db

router = APIRouter(tags=["Multiple file upload"])

@router.post("/api/upload")
@router.post("/api/documents/upload")
async def upload_documents(
    request: Request,
    files: list[UploadFile] = File(...),
    user_id: UUID = Depends(get_current_user),
):  
    return await upload_service(request, files, user_id)

@router.get("/api/documents")
async def list_documents(
    user_id: UUID = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(
            Document.doc_id.label("id"),
            Document.doc_name.label("filename"),
            Document.created_at.label("uploaded_at"),
            Document.updated_at,
            func.count(Chunk.chunk_id).label("chunks"),
        )
        .outerjoin(Chunk, and_(Chunk.doc_id == Document.doc_id, Chunk.user_id == user_id))
        .where(Document.user_id == user_id)
        .group_by(Document.doc_id)
        .order_by(Document.created_at.desc(), Document.doc_id.desc())
    )
    return (await db.execute(stmt)).mappings().all()
