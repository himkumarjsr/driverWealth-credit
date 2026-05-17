"""Build Python-computed signals for the LLM credit package."""
from .scorer import compute_score


def build_signal_package(driver: dict, loan: dict) -> dict:
    s = driver.get("structured") or {}
    currency = driver.get("currency", "SGD")
    score = compute_score(s, currency)

    inc = s.get("monthly_income", 0)
    vemi = s.get("vehicle_loan_emi", 0)
    oemi = s.get("other_loan_emi", 0)
    exp = s.get("monthly_expenses", 0)
    surplus = inc - vemi - oemi - exp
    new_emi = loan["loan_amount"] / max(loan.get("tenure_months", 1), 1)
    total_obligations = vemi + oemi + new_emi
    dti_after = (total_obligations / max(inc, 1)) * 100

    return {
        "health_score": score["score"],
        "score_label": score["label"],
        "monthly_surplus": surplus,
        "new_emi_estimate": new_emi,
        "dti_after_loan_pct": round(dti_after, 1),
        "currency": currency,
    }
