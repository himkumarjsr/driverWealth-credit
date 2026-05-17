"""GrabPay mock payloads merged into driver unstructured data."""

GRABPAY_BY_DRIVER = {
    "ID001": {
        "source": "GrabPay Internal API",
        "consent_ref": "GP-ID-2024-08-15-ID001",
        "avg_monthly_topup": 2100000,
        "topup_frequency": "weekly",
        "balance_drain_rate": "slow",
        "avg_daily_balance": 680000,
        "gambling_detected": False,
        "gambling_transactions": [],
        "gambling_total_30d": 0,
        "stress_signals": [],
        "notable_patterns": [
            "KTA Mandiri payments consistently above minimum",
            "Regular savings transfers despite tight surplus",
            "No gambling transactions in 90 days",
        ],
        "transactions": [
            {"date": "2024-10-01", "merchant": "Alfamart", "amount": 87000, "category": "groceries"},
            {"date": "2024-10-01", "merchant": "BCA cicilan motor", "amount": 1850000, "category": "loan_payment"},
            {"date": "2024-10-02", "merchant": "KTA Mandiri extra", "amount": 600000, "category": "loan_overpayment"},
        ],
    },
    "SG002": {
        "source": "GrabPay Internal API",
        "consent_ref": "GP-SG-2024-06-01-SG002",
        "avg_monthly_topup": 1800,
        "topup_frequency": "bi-weekly",
        "balance_drain_rate": "slow",
        "avg_daily_balance": 2400,
        "gambling_detected": False,
        "gambling_transactions": [],
        "gambling_total_30d": 0,
        "stress_signals": [],
        "notable_patterns": [
            "Consistent bi-weekly savings to GXS Boost Pocket",
            "Zero gambling in 90 days",
        ],
        "transactions": [
            {"date": "2024-10-01", "merchant": "NTUC FairPrice", "amount": 145, "category": "groceries"},
            {"date": "2024-10-02", "merchant": "GXS Boost Pocket", "amount": 500, "category": "savings"},
        ],
    },
    "SG001": {
        "source": "GrabPay Internal API",
        "consent_ref": "GP-SG-2024-09-01-SG001",
        "avg_monthly_topup": 980,
        "topup_frequency": "irregular",
        "balance_drain_rate": "immediate",
        "avg_daily_balance": 88,
        "gambling_detected": True,
        "gambling_transactions": [
            "BET365 ×4 (SGD 200+300+500+400 = SGD 1,400)",
            "Poker Stars SGD 85",
            "Sports Betting SG SGD 150",
            "4D Singapore Pools SGD 50",
        ],
        "gambling_total_30d": 1935,
        "gambling_net_loss": 1515,
        "stress_signals": [
            "Balance drained to near-zero within 24 hours of every top-up",
            "Gambling = 66% of all GrabPay activity",
        ],
        "notable_patterns": [
            "Gambling on 8 of 15 transaction days",
            "Largest single bet: BET365 SGD 500",
        ],
        "transactions": [
            {"date": "2024-10-01", "merchant": "BET365", "amount": 200, "category": "GAMBLING"},
            {"date": "2024-10-03", "merchant": "Poker Stars", "amount": 85, "category": "GAMBLING"},
            {"date": "2024-10-08", "merchant": "BET365", "amount": 300, "category": "GAMBLING"},
            {"date": "2024-10-14", "merchant": "BET365", "amount": 500, "category": "GAMBLING"},
        ],
    },
    "SG003": {
        "source": "GrabPay Internal API",
        "consent_ref": "GP-SG-2024-07-10-SG003",
        "avg_monthly_topup": 1200,
        "topup_frequency": "weekly",
        "balance_drain_rate": "moderate",
        "avg_daily_balance": 920,
        "gambling_detected": False,
        "gambling_transactions": [],
        "gambling_total_30d": 0,
        "stress_signals": [],
        "notable_patterns": [
            "Savings growing despite husband unemployment",
            "No gambling detected",
        ],
        "transactions": [
            {"date": "2024-10-02", "merchant": "UOB car loan", "amount": 820, "category": "loan_payment"},
            {"date": "2024-10-03", "merchant": "POSB savings", "amount": 300, "category": "savings"},
        ],
    },
}


def merge_grabpay(driver: dict) -> dict:
    gp = GRABPAY_BY_DRIVER.get(driver.get("driver_id", ""))
    if not gp:
        return driver
    out = {**driver}
    u = {**(out.get("unstructured") or {})}
    if not u.get("grabpay_data"):
        u["grabpay_data"] = gp
    out["unstructured"] = u
    return out
