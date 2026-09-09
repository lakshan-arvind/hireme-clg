from fastapi import APIRouter, Depends
from app.dependencies import get_current_user
from app.services.notification_service import (
    get_notifications_for_user,
    mark_read,
    mark_all_read,
    get_unread_count,
)

router = APIRouter()


@router.get("")
async def list_notifications(user=Depends(get_current_user)):
    items = await get_notifications_for_user(user["id"])
    unread = await get_unread_count(user["id"])
    return {"notifications": items, "unread_count": unread}


@router.patch("/{notification_id}/read")
async def read_notification(notification_id: str, user=Depends(get_current_user)):
    await mark_read(notification_id, user["id"])
    return {"status": "ok"}


@router.patch("/read-all")
async def read_all_notifications(user=Depends(get_current_user)):
    await mark_all_read(user["id"])
    return {"status": "ok"}
