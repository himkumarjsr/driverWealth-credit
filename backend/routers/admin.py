from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..agents.credit_agent import CreditAgent
from ..core.scorer import compute_score
from ..data.drivers import all_drivers, get_driver
from ..data.loan_store import get_all_loans, get_loan, save_assessment, save_decision

router = APIRouter(prefix="/api/admin", tags=["admin"])


def _is_failed_assessment(assessment: Optional[dict]) -> bool:
    if not assessment:
        return True
    if assessment.get("error"):
        return True
    if assessment.get("agent") != "CreditAgent":
        return True
    if not assessment.get("tool_log") and assessment.get("agent_type") != "tool_calling":
        return True
    for item in assessment.get("key_findings") or []:
        if "LLM unavailable" in str(item):
            return True
    neg = (assessment.get("structured_signals") or {}).get("negative") or []
    return any("LLM unavailable" in str(x) for x in neg)


@router.get("/loans")
def list_loans():
    result = []
    for loan in get_all_loans():
        d = get_driver(loan["driver_id"])
        score = compute_score(
            d.get("structured", {}) if d else {},
            d.get("currency", "SGD") if d else "SGD",
        )
        a = loan.get("llm_assessment") or {}
        result.append(
            {
                **loan,
                "driver_name": d["name"] if d else "Unknown",
                "driver_country": d.get("country", "") if d else "",
                "driver_lang": d.get("lang", "en") if d else "en",
                "health_score": score["score"],
                "score_label": score["label"],
                "score_color": score["color"],
                "verdict_type": a.get("verdict_type"),
                "verdict_label": a.get("verdict_label"),
                "verdict_color": a.get("verdict_color"),
                "llm_assessment": a if a else None,
                "tools_called": a.get("tools_called", []),
                "cost_usd": a.get("cost_usd", 0),
            }
        )
    return sorted(result, key=lambda x: x.get("applied_at", ""), reverse=True)


@router.get("/loans/{loan_id}")
async def loan_detail(loan_id: str):
    loan = get_loan(loan_id)
    if not loan:
        raise HTTPException(404, "Loan not found")
    driver = get_driver(loan["driver_id"])
    if not driver:
        raise HTTPException(404, "Driver not found")
    score = compute_score(driver.get("structured", {}), driver.get("currency", "SGD"))

    if _is_failed_assessment(loan.get("llm_assessment")):
        agent = CreditAgent()
        a = await agent.run(driver, loan)
        save_assessment(loan_id, a)
        loan["llm_assessment"] = a

    safe_driver = {k: v for k, v in driver.items() if k != "password"}
    return {"loan": loan, "driver": safe_driver, "health_score": score}


class DecisionReq(BaseModel):
    decision: str
    notes: str = ""


@router.post("/loans/{loan_id}/decide")
async def decide(loan_id: str, body: DecisionReq):
    if body.decision not in ("approved", "rejected", "more_info"):
        raise HTTPException(400, "Decision must be approved, rejected, or more_info")
    save_decision(loan_id, body.decision, body.notes)
    return {"success": True}


@router.get("/stats")
def stats():
    loans = get_all_loans()
    drivers = all_drivers()
    assessed = [l for l in loans if l.get("llm_assessment")]
    total_cost = sum(l["llm_assessment"].get("cost_usd", 0) for l in assessed)
    total_tokens = sum(
        l["llm_assessment"].get("tokens_in", 0) + l["llm_assessment"].get("tokens_out", 0)
        for l in assessed
    )
    return {
        "total": len(loans),
        "pending": sum(1 for l in loans if l["status"] == "pending"),
        "approved": sum(1 for l in loans if l["status"] == "approved"),
        "rejected": sum(1 for l in loans if l["status"] == "rejected"),
        "more_info": sum(1 for l in loans if l["status"] == "more_info"),
        "total_drivers": len(drivers),
        "with_profile": sum(1 for d in drivers if d.get("form_completed")),
        "with_consent": sum(1 for d in drivers if d.get("consent_given")),
        "total_tokens": total_tokens,
        "total_cost_usd": round(total_cost, 6),
    }
