from datetime import datetime

from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api/external", tags=["external"])


@router.get("/grabpay/{driver_id}")
async def grabpay(driver_id: str):
    from ..data.drivers import get_driver

    d = get_driver(driver_id.upper())
    if not d:
        raise HTTPException(404, "Driver not found")
    if not d.get("consent_given"):
        raise HTTPException(403, "Consent required")
    gp = d.get("unstructured", {}).get("grabpay_data", {})
    if not gp:
        raise HTTPException(404, "GrabPay data not available")
    return {
        "api_source": "GrabPay Internal API",
        "api_version": "v2.1",
        "production_endpoint": "https://api.grab.com/grabpay/partner/v2/transactions",
        "demo_note": "Mock data — structure matches real Grab API",
        "real_data_note": "In production: merchant names verbatim from Grab database.",
        "consent_reference": gp.get("consent_ref", ""),
        "driver_id": driver_id.upper(),
        "generated_at": datetime.now().isoformat(),
        "data": {
            "gambling_detected": gp.get("gambling_detected", False),
            "gambling_transactions": gp.get("gambling_transactions", []),
            "gambling_total_30d": gp.get("gambling_total_30d", 0),
            "gambling_net_loss": gp.get("gambling_net_loss", 0),
            "stress_signals": gp.get("stress_signals", []),
            "notable_patterns": gp.get("notable_patterns", []),
            "topup_frequency": gp.get("topup_frequency", ""),
            "balance_drain_rate": gp.get("balance_drain_rate", ""),
            "avg_daily_balance": gp.get("avg_daily_balance", 0),
            "transactions": gp.get("transactions", []),
        },
    }


@router.get("/platform/{driver_id}")
async def platform(driver_id: str):
    from ..data.drivers import get_driver

    d = get_driver(driver_id.upper())
    if not d:
        raise HTTPException(404, "Driver not found")
    pl = d.get("unstructured", {}).get("platform_signals", {})
    tr = d.get("unstructured", {}).get("financial_trajectory", {})
    return {
        "api_source": "Grab Driver Platform API",
        "production_endpoint": "https://api.grab.com/driver/v1/profile/{id}/credit-signals",
        "demo_note": "GXS Bank already uses this API for ecosystem risk scoring.",
        "driver_id": driver_id.upper(),
        "generated_at": datetime.now().isoformat(),
        "data": {
            **pl,
            "health_score_history": tr.get("health_score_history", []),
            "income_trend": tr.get("income_trend", "unknown"),
            "insurance_history": tr.get("insurance_history", []),
            "financial_alert_rate_pct": round(pl.get("alert_responses_of_21", 0) / 21 * 100, 1),
        },
    }


@router.get("/income/{driver_id}")
async def income(driver_id: str):
    from ..data.drivers import get_driver

    d = get_driver(driver_id.upper())
    if not d:
        raise HTTPException(404, "Driver not found")
    s = d.get("structured", {})
    pl = d.get("unstructured", {}).get("platform_signals", {})
    cy = d.get("currency", "SGD")
    inc = s.get("monthly_income", 0)
    disc = pl.get("flag_income_discrepancy_pct", 0)
    actual = round(inc * (1 - disc / 100)) if disc else inc
    return {
        "api_source": "Grab Earnings Statement API",
        "production_endpoint": "https://api.grab.com/driver/v1/earnings/statement",
        "driver_id": driver_id.upper(),
        "generated_at": datetime.now().isoformat(),
        "verification": {
            "self_reported_monthly": f"{cy} {inc:,}",
            "platform_actual_monthly": f"{cy} {actual:,}",
            "discrepancy_pct": disc,
            "discrepancy_status": (
                "MISMATCH — investigate" if disc > 10 else "VERIFIED — income confirmed"
            ),
        },
    }


@router.get("/directory")
async def directory():
    return {
        "apis": [
            {
                "name": "GrabPay API",
                "endpoint": "/api/external/grabpay/{id}",
                "real": "https://api.grab.com/grabpay/partner/v2/transactions",
                "status": "Mock — structure matches real",
            },
            {
                "name": "Platform API",
                "endpoint": "/api/external/platform/{id}",
                "real": "https://api.grab.com/driver/v1/profile/{id}/credit-signals",
                "status": "Mock — GXS already uses real version",
            },
            {
                "name": "Income API",
                "endpoint": "/api/external/income/{id}",
                "real": "https://api.grab.com/driver/v1/earnings/statement",
                "status": "Mock — Grab generates for GrabFinance",
            },
        ]
    }
