from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..core.scorer import compute_score
from ..data.drivers import get_driver, save_finance, set_consent

router = APIRouter(prefix="/api/driver", tags=["driver"])


@router.get("/{driver_id}")
def profile(driver_id: str):
    d = get_driver(driver_id.upper())
    if not d:
        raise HTTPException(404, "Driver not found")
    score = compute_score(d.get("structured", {}), d.get("currency", "SGD"))
    safe = {k: v for k, v in d.items() if k != "password"}
    return {
        **safe,
        "health_score": score["score"],
        "score_label": score["label"],
        "score_color": score["color"],
        "score_breakdown": score["breakdown"],
        "surplus": score["surplus"],
    }


@router.post("/{driver_id}/consent")
def give_consent(driver_id: str):
    set_consent(driver_id.upper())
    return {"success": True}


class FormData(BaseModel):
    data: dict


@router.post("/{driver_id}/form")
async def submit_form(driver_id: str, request: FormData):
    d = get_driver(driver_id.upper())
    if not d:
        raise HTTPException(404, "Driver not found")
    data = request.data
    save_finance(driver_id.upper(), data)
    score = compute_score(data, d["currency"])
    return {"success": True, "score": score}
