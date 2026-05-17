"""
Paperclip webhook endpoints — background agents (not real-time assessment).
"""
from datetime import datetime

from fastapi import APIRouter, Header, HTTPException

router = APIRouter(prefix="/api/paperclip", tags=["paperclip"])


def _verify(secret: str = Header(None, alias="x-paperclip-secret")):
    import os

    expected = os.getenv("PAPERCLIP_WEBHOOK_SECRET", "driverwealth-2025")
    if secret != expected:
        raise HTTPException(403, "Invalid webhook secret")


async def _portfolio_scan():
    from ..core.scorer import compute_score
    from ..data.drivers import all_drivers

    results = []
    for driver in all_drivers():
        if not driver.get("form_completed"):
            continue
        score = compute_score(driver.get("structured", {}), driver.get("currency", "SGD"))
        history = (
            driver.get("unstructured", {})
            .get("financial_trajectory", {})
            .get("health_score_history", [])
        )
        score_change = 0
        if len(history) >= 2:
            score_change = score["score"] - history[-1]

        pl = driver.get("unstructured", {}).get("platform_signals", {})
        flags = []
        if pl.get("flag_multiple_accounts_same_vehicle"):
            flags.append("multiple_accounts_same_vehicle")
        if pl.get("flag_income_discrepancy_pct", 0) > 10:
            flags.append("income_discrepancy")

        gp = driver.get("unstructured", {}).get("grabpay_data", {})
        if gp.get("gambling_detected"):
            flags.append(f"gambling_detected_{gp.get('gambling_total_30d', 0)}")

        results.append(
            {
                "driver_id": driver["driver_id"],
                "driver_name": driver["name"],
                "current_score": score["score"],
                "score_label": score["label"],
                "score_change": score_change,
                "flags": flags,
                "alert": abs(score_change) > 10 or len(flags) > 0,
                "scanned_at": datetime.now().isoformat(),
            }
        )

    alerts = [r for r in results if r["alert"]]
    return {
        "scan_complete": True,
        "total_drivers": len(results),
        "alerts": len(alerts),
        "alert_drivers": alerts,
        "all_results": results,
        "scanned_at": datetime.now().isoformat(),
        "agent": "PortfolioScanner",
        "cost_usd": 0.0,
        "tokens_used": 0,
    }


@router.post("/scan")
async def portfolio_scan(
    body: dict = None,
    x_paperclip_secret: str = Header(None, alias="x-paperclip-secret"),
):
    """AGENT 1: Portfolio Scanner — daily risk scan across all drivers."""
    _verify(x_paperclip_secret)
    return await _portfolio_scan()


@router.get("/scan")
async def portfolio_scan_get():
    """Demo-friendly GET (no auth) for local testing."""
    return await _portfolio_scan()


async def _budget_status():
    from ..data.loan_store import get_all_loans

    loans = get_all_loans()
    assessed = [l for l in loans if l.get("llm_assessment")]

    total_cost = sum(l["llm_assessment"].get("cost_usd", 0) for l in assessed)
    total_tokens = sum(
        l["llm_assessment"].get("tokens_in", 0) + l["llm_assessment"].get("tokens_out", 0)
        for l in assessed
    )

    budget_limit = 5.0
    budget_used_pct = (total_cost / budget_limit) * 100 if budget_limit else 0

    return {
        "budget_limit_usd": budget_limit,
        "budget_used_usd": round(total_cost, 6),
        "budget_used_pct": round(budget_used_pct, 2),
        "budget_remaining": round(budget_limit - total_cost, 6),
        "total_tokens": total_tokens,
        "assessments_run": len(assessed),
        "avg_cost_per_assess": round(total_cost / max(len(assessed), 1), 6),
        "status": (
            "OK"
            if budget_used_pct < 80
            else "WARNING"
            if budget_used_pct < 100
            else "EXCEEDED"
        ),
        "agent": "BudgetEnforcer",
    }


@router.get("/budget")
async def budget_status():
    """AGENT 2: Token Budget Enforcer (demo GET, no auth)."""
    return await _budget_status()


async def _audit_trail():
    from ..data.drivers import get_driver
    from ..data.loan_store import get_all_loans

    audit = []
    for loan in get_all_loans():
        driver = get_driver(loan["driver_id"])
        a = loan.get("llm_assessment") or {}
        audit.append(
            {
                "loan_id": loan["loan_id"],
                "driver_name": driver["name"] if driver else "Unknown",
                "driver_country": driver.get("country", "") if driver else "",
                "loan_amount": loan["loan_amount"],
                "currency": loan["currency"],
                "applied_at": loan.get("applied_at"),
                "assessment": {
                    "model_used": a.get("model_used", "not_assessed"),
                    "tokens_in": a.get("tokens_in", 0),
                    "tokens_out": a.get("tokens_out", 0),
                    "cost_usd": a.get("cost_usd", 0),
                    "tools_called": a.get("tools_called", []),
                    "recommendation": a.get("recommendation", "PENDING"),
                    "confidence": a.get("confidence", "N/A"),
                    "assessed_at": a.get("timestamp", "not_assessed"),
                },
                "decision": {
                    "officer_decision": loan.get("officer_decision", "PENDING"),
                    "officer_notes": loan.get("officer_notes", ""),
                    "decided_at": loan.get("decided_at", ""),
                },
                "consent_given": driver.get("consent_given", False) if driver else False,
            }
        )

    return {
        "audit_generated_at": datetime.now().isoformat(),
        "total_applications": len(audit),
        "total_records": audit,
        "agent": "ComplianceAuditor",
        "report_for": "GXS Bank Credit Risk Compliance",
    }


@router.get("/audit")
async def audit_trail():
    """AGENT 3: Compliance Auditor — full audit trail (demo GET, no auth)."""
    return await _audit_trail()
