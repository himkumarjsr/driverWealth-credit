from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..ai.credit_orchestrator import _is_failed_assessment, assess
from ..data.drivers import add_unstructured, get_driver
from ..data.loan_store import create_loan, get_all_loans, get_loan, save_assessment

router = APIRouter(prefix="/api/loans", tags=["loans"])


class LoanReq(BaseModel):
    driver_id: str
    loan_amount: float
    currency: str
    purpose_code: str
    purpose_label: Optional[str] = None
    tenure_months: int
    purpose_statement: Optional[str] = None


@router.post("/apply")
async def apply(req: LoanReq):
    d = get_driver(req.driver_id.upper())
    if not d:
        raise HTTPException(404, "Driver not found")
    if not d.get("form_completed"):
        raise HTTPException(400, "Complete your financial profile first")
    if not d.get("consent_given", True):
        raise HTTPException(400, "Consent required before applying")

    if req.purpose_statement:
        add_unstructured(
            req.driver_id.upper(), "loan_purpose_statement", req.purpose_statement
        )

    data = req.model_dump(exclude={"purpose_statement"})
    if not data.get("purpose_label"):
        data["purpose_label"] = data.get("purpose_code", "")
    data["status"] = "pending"
    loan = create_loan(data)
    return {
        "loan_id": loan["loan_id"],
        "status": "pending",
        "message": "Application submitted successfully",
    }


@router.get("/{loan_id}/assess")
async def get_assessment(loan_id: str):
    loan = get_loan(loan_id)
    if not loan:
        raise HTTPException(404, "Loan not found")

    if not _is_failed_assessment(loan.get("llm_assessment")):
        return loan["llm_assessment"]

    driver = get_driver(loan["driver_id"])
    if not driver:
        raise HTTPException(404, "Driver not found")

    assessment = await assess(driver, loan)
    save_assessment(loan_id, assessment)
    return assessment


@router.get("/driver/{driver_id}")
def driver_loans(driver_id: str):
    return [l for l in get_all_loans() if l["driver_id"] == driver_id.upper()]
