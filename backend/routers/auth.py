import os

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..data.drivers import get_driver

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginReq(BaseModel):
    driver_id: str
    password: str


class AdminReq(BaseModel):
    password: str


@router.post("/login")
def login(req: LoginReq):
    d = get_driver(req.driver_id.upper())
    if not d or d.get("password") != req.password:
        raise HTTPException(401, "Invalid credentials")
    return {
        "driver": {
            "driver_id": d["driver_id"],
            "name": d["name"],
            "avatar": d["avatar"],
            "lang": d["lang"],
            "country": d["country"],
            "currency": d["currency"],
            "city": d.get("city", ""),
            "form_completed": d.get("form_completed", False),
            "consent_given": d.get("consent_given", False),
        }
    }


@router.post("/admin")
def admin_login(req: AdminReq):
    if req.password != os.getenv("ADMIN_PASSWORD", "admin123"):
        raise HTTPException(401, "Invalid admin password")
    return {"token": "admin-session", "role": "credit_officer"}
