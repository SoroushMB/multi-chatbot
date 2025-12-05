import csv
import io
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.chat import Chat

router = APIRouter(prefix="/api/export", tags=["export"])


@router.get("/chats/csv")
async def export_chats_csv(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Export all user chats as CSV"""
    chats = db.query(Chat).filter(
        Chat.user_id == current_user.id
    ).order_by(Chat.created_at.desc()).all()
    
    # Create CSV in memory
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow(["ID", "Provider", "Model", "Question", "Answer", "Created At"])
    
    # Write data
    for chat in chats:
        writer.writerow([
            chat.id,
            chat.provider,
            chat.model_name,
            chat.question,
            chat.answer,
            chat.created_at.isoformat()
        ])
    
    output.seek(0)
    
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename=chats_{current_user.username}.csv"
        }
    )

