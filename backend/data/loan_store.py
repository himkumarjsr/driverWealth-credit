from datetime import datetime, timedelta

_loans = {}

def _seed():
    now = datetime.now()
    seeds = [
        {"loan_id":"LOAN001","driver_id":"ID001","loan_amount":5000000,
         "currency":"IDR","purpose_code":"insurance_vehicle_repair",
         "purpose_label":"Renew insurance + vehicle service",
         "tenure_months":24,"status":"pending",
         "applied_at":(now-timedelta(hours=2)).isoformat()},
        {"loan_id":"LOAN002","driver_id":"SG002","loan_amount":5000,
         "currency":"SGD","purpose_code":"vehicle_upgrade",
         "purpose_label":"Vehicle upgrade",
         "tenure_months":36,"status":"pending",
         "applied_at":(now-timedelta(hours=5)).isoformat()},
        {"loan_id":"LOAN003","driver_id":"SG001","loan_amount":8000,
         "currency":"SGD","purpose_code":"business_investment",
         "purpose_label":"Business investment opportunity",
         "tenure_months":24,"status":"pending",
         "applied_at":(now-timedelta(hours=1)).isoformat()},
        {"loan_id":"LOAN004","driver_id":"SG003","loan_amount":3000,
         "currency":"SGD","purpose_code":"education",
         "purpose_label":"Child school fees",
         "tenure_months":18,"status":"pending",
         "applied_at":(now-timedelta(minutes=30)).isoformat()},
    ]
    for s in seeds:
        _loans[s["loan_id"]] = {
            **s,
            "llm_assessment": None,
            "verdict_type": None,
            "officer_decision": None,
            "officer_notes": None,
            "decided_at": None,
        }

_seed()

def get_all_loans():
    return list(_loans.values())

def get_loan(lid):
    return _loans.get(lid)

def create_loan(data):
    import uuid
    lid = "LOAN" + str(uuid.uuid4())[:6].upper()
    _loans[lid] = {
        "loan_id": lid, **data,
        "llm_assessment": None, "verdict_type": None,
        "officer_decision": None, "officer_notes": None,
        "decided_at": None,
        "applied_at": datetime.now().isoformat(),
    }
    return _loans[lid]

def save_assessment(lid, assessment):
    if lid in _loans:
        _loans[lid]["llm_assessment"] = assessment
        _loans[lid]["verdict_type"] = assessment.get("verdict_type")

def save_decision(lid, decision, notes):
    if lid in _loans:
        _loans[lid]["officer_decision"] = decision
        _loans[lid]["officer_notes"] = notes
        _loans[lid]["decided_at"] = datetime.now().isoformat()
        _loans[lid]["status"] = decision
