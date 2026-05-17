from typing import List, Optional

from fastapi import APIRouter
from pydantic import BaseModel

from ..ai.onboarding_agent import message as chat
from ..ai.onboarding_agent import start

router = APIRouter(prefix="/api/onboarding", tags=["onboarding"])


class StartReq(BaseModel):
    driver_id: str
    name: Optional[str] = "Driver"
    lang: Optional[str] = "en"


class MsgReq(BaseModel):
    driver_id: str
    message: str
    history: List[dict]
    lang: Optional[str] = "en"


@router.post("/start")
async def do_start(req: StartReq):
    return await start(req.driver_id, req.name, req.lang)


@router.post("/message")
async def do_message(req: MsgReq):
    return await chat(req.driver_id, req.message, req.history, req.lang)
