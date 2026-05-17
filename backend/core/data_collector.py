"""Catalog structured vs unstructured data available for a driver."""


def collect_data_inventory(driver: dict) -> dict:
    s = driver.get("structured") or {}
    u = driver.get("unstructured") or {}
    return {
        "structured_fields": [
            "monthly_income",
            "vehicle_loan_emi",
            "other_loan_emi",
            "monthly_expenses",
            "savings_current",
            "insurance_expiry",
            "health_score",
        ],
        "structured_sample": {
            "monthly_income": s.get("monthly_income"),
            "vehicle_loan_emi": s.get("vehicle_loan_emi"),
            "savings_current": s.get("savings_current"),
        },
        "unstructured_sources": {
            "onboarding_statements": len(u.get("onboarding_statements") or []),
            "behaviour_patterns": len(u.get("behaviour_patterns") or []),
            "loan_purpose_statement": bool(u.get("loan_purpose_statement")),
            "platform_signals": bool(u.get("platform_signals")),
            "financial_trajectory": bool(u.get("financial_trajectory")),
        },
    }
