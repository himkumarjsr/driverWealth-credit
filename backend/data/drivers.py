from datetime import datetime, timedelta

from .grabpay_profiles import merge_grabpay

_today = datetime.now()
def _days(n): return (_today + timedelta(days=n)).strftime("%Y-%m-%d")

# ════════════════════════════════════════════════════════════════
# DRIVER DATA — structured AND unstructured for 3 main demo drivers
#
# STRUCTURED DATA = what banks traditionally use
#   numbers in fields → Python calculates → ML could score
#
# UNSTRUCTURED DATA = what banks miss entirely
#   text, behaviour, transactions → only LLM can reason about this
# ════════════════════════════════════════════════════════════════

DRIVERS = {

  # ════════════════════════════════════════════════════════════
  # DRIVER 1: Budi Santoso — CRITICAL BUT DISCIPLINED
  # Expected LLM verdict: CONDITIONAL_APPROVE (HIGH confidence)
  #
  # STRUCTURED says: high debt-to-income, low savings → risky
  # UNSTRUCTURED says: voluntary debt overpayments, 90% alert
  #   response, insurance always on time, explains every gap
  #
  # The gap between what structured shows and what LLM finds
  # IS the product demonstration.
  # ════════════════════════════════════════════════════════════
  "ID001": {
    "driver_id": "ID001", "password": "B1234XYZ",
    "name": "Budi Santoso", "avatar": "BS",
    "lang": "id", "country": "ID", "currency": "IDR",
    "city": "Jakarta", "joined": "2023-01-20",
    "total_trips": 2103, "rating": 4.72,
    "consent_given": True, "consent_date": "2024-08-15",
    "form_completed": True,

    # ── STRUCTURED DATA ──────────────────────────────────────
    # What Python calculates. What ML could train on.
    # Traditional bank uses ONLY this → would likely reject Budi
    "structured": {
      "monthly_income": 7200000,
      "avg_daily_trips": 11,
      "avg_fare_per_trip": 28000,
      "vehicle_loan_emi": 1850000,
      "vehicle_loan_bank": "BCA",
      "vehicle_loan_months_left": 30,
      "other_loan_emi": 500000,
      "other_loan_name": "KTA Mandiri",
      "other_loan_months_left": 12,
      "insurance_expiry": _days(9),
      "insurance_annual_cost": 2400000,
      "savings_current": 850000,
      "monthly_expenses": 3500000,
      "married": True,
      "kids": 1,
      "kids_school_fee_annual": 6000000,
      "has_medical_insurance": True,
      "has_term_insurance": False,
      "current_km": 34200,
      "form_completed": True,
    },

    # ── UNSTRUCTURED DATA ────────────────────────────────────
    # What only LLM can read. This is what changes the decision.
    "unstructured": {

      # What driver said during AI onboarding conversation
      "onboarding_statements": [
        "Penghasilan saya sekitar 7 juta per bulan, kadang lebih di weekend",
        "Punya cicilan BCA untuk motor dan KTA Mandiri yang tinggal setahun lagi",
        "Tabungan 850 ribu — sedikit karena ada keperluan sekolah anak bulan lalu",
        "Sudah 2.5 tahun di Grab, belum pernah kena suspend sama sekali",
        "Asuransi mau habis 9 hari lagi, butuh pinjaman untuk perpanjang sekalian servis",
      ],

      # Behavioural patterns observed over 90 days
      "behaviour_patterns": [
        "Renewed insurance on time for 2 consecutive cycles before current at-risk period",
        "Responded to 19 of 21 financial alerts — 90% response rate (platform average: 45%)",
        "Savings grew from zero to IDR 850,000 in 8 months despite tight surplus",
        "3-day income gap in week 6 — self-reported vehicle service, internally consistent",
        "Consistently drives 6 days/week — disciplined, professional schedule",
        "KTA balance reduced from IDR 6M to IDR 5.5M — making voluntary extra payments",
        "Never missed a vehicle EMI payment in 30 months",
      ],

      # Driver's own words about the loan — critical unstructured signal
      "loan_purpose_statement": "Saya butuh pinjaman IDR 5 juta untuk perpanjang asuransi kendaraan dan servis motor. Tanpa asuransi akun Grab bisa disuspend dan saya tidak bisa kerja. Sudah saya hitung — setelah KTA Mandiri selesai bulan ke-12, cicilan IDR 500 ribu per bulan masih bisa saya tanggung. Uang ini tidak akan saya pakai untuk hal lain.",

      # Platform data — Grab has this, bank does not
      "platform_signals": {
        "total_trips": 2103,
        "rating": 4.72,
        "account_age_months": 28,
        "suspensions": 0,
        "cancellation_rate_pct": 3.2,
        "peak_hour_availability_pct": 71,
        "last_inactive_period_days": 3,
        "inactive_period_explanation": "vehicle service — self-reported, consistent with loan purpose",
        "alert_responses_of_21": 19,
      },

      # Financial trajectory — the direction matters, not just the snapshot
      "financial_trajectory": {
        "savings_3m_ago": 0,
        "savings_now": 850000,
        "savings_trend": "growing_from_zero",
        "debt_3m_ago": 7000000,
        "debt_now": 6350000,
        "debt_trend": "reducing_faster_than_minimum_schedule",
        "insurance_history": ["on_time", "on_time", "at_risk"],
        "income_volatility_pct": 12,
        "income_trend": "stable",
        "health_score_history": [28, 33, 37],
      },

      # Transaction descriptions — LLM reads these for patterns
      "transaction_descriptions": [
        "BCA cicilan motor 1,850,000",
        "KTA Mandiri bayar 600,000 (extra 100,000 dari minimum)",
        "Alfamart sembako 87,000",
        "BPJS Kesehatan 42,000",
        "Transfer tabungan darurat 100,000",
        "PLN token listrik 150,000",
        "Bensin motor 80,000",
        "Transfer anak sekolah 500,000",
        "Grab earnings settlement 1,800,000",
        "Indomaret kebutuhan harian 45,000",
        "BCA cicilan motor 1,850,000",
        "KTA Mandiri bayar 500,000",
        "Tabungan 100,000",
      ],
    },
  },

  # ════════════════════════════════════════════════════════════
  # DRIVER 2: Priya Nair — STABLE, CLEANEST PROFILE
  # Expected LLM verdict: APPROVE (HIGH confidence)
  #
  # STRUCTURED says: zero debt, high savings, stable income → good
  # UNSTRUCTURED adds: 5 on-time renewals, 100% alert response,
  #   62 months zero incidents, peak hour discipline
  #
  # Easy decision — shows officer the clean case for comparison
  # ════════════════════════════════════════════════════════════
  "SG002": {
    "driver_id": "SG002", "password": "SKB5678Y",
    "name": "Priya Nair", "avatar": "PN",
    "lang": "en", "country": "SG", "currency": "SGD",
    "city": "Singapore", "joined": "2020-03-15",
    "total_trips": 7203, "rating": 4.95,
    "consent_given": True, "consent_date": "2024-06-01",
    "form_completed": True,
    "structured": {
      "monthly_income": 4200,
      "avg_daily_trips": 16,
      "avg_fare_per_trip": 13.0,
      "vehicle_loan_emi": 0,
      "vehicle_loan_bank": None,
      "vehicle_loan_months_left": 0,
      "other_loan_emi": 0,
      "other_loan_name": None,
      "other_loan_months_left": 0,
      "insurance_expiry": _days(240),
      "insurance_annual_cost": 1600,
      "savings_current": 28000,
      "monthly_expenses": 1800,
      "married": False, "kids": 0,
      "kids_school_fee_annual": 0,
      "has_medical_insurance": True,
      "has_term_insurance": True,
      "current_km": 90500,
      "form_completed": True,
    },
    "unstructured": {
      "onboarding_statements": [
        "I earn about SGD 4,200 monthly, sometimes more during festive seasons",
        "No loans at all — I paid off my car completely two years ago",
        "I have SGD 28,000 saved — been building this consistently for 3 years",
        "Top-rated driver in Orchard zone for 6 consecutive months",
        "Want to upgrade my vehicle — current one has 90,500km and costs increasing",
      ],
      "behaviour_patterns": [
        "Savings grew from SGD 12,000 to SGD 28,000 over 3 years — consistent discipline",
        "Insurance renewed 5 consecutive times with zero lapses ever",
        "100% alert response rate — acted on every single financial nudge",
        "Zero income gaps in 24 months of continuous platform data",
        "Drives peak hours 89% of time — deliberate income-maximising behaviour",
        "Holds both medical and term life insurance — comprehensive self-coverage",
        "Has Prudential term life SGD 500,000 — long-term financial planning",
      ],
      "loan_purpose_statement": "I want SGD 5,000 to partially fund a vehicle upgrade. My current car has 90,500km and servicing costs are rising sharply. A newer car reduces operating costs and unexpected downtime. I have SGD 28,000 saved and plan to use SGD 10,000 as down payment. At SGD 180/month repayment over 36 months, this is very manageable against my SGD 2,400 monthly surplus.",
      "platform_signals": {
        "total_trips": 7203,
        "rating": 4.95,
        "account_age_months": 62,
        "suspensions": 0,
        "cancellation_rate_pct": 0.8,
        "peak_hour_availability_pct": 89,
        "last_inactive_period_days": 0,
        "inactive_period_explanation": None,
        "alert_responses_of_21": 21,
      },
      "financial_trajectory": {
        "savings_3m_ago": 24000,
        "savings_now": 28000,
        "savings_trend": "growing_consistently",
        "debt_3m_ago": 0, "debt_now": 0,
        "debt_trend": "debt_free",
        "insurance_history": ["on_time","on_time","on_time","on_time","on_time"],
        "income_volatility_pct": 8,
        "income_trend": "stable_growing",
        "health_score_history": [88, 90, 91],
      },
      "transaction_descriptions": [
        "NTUC FairPrice groceries 145.00",
        "Singtel mobile plan 45.00",
        "UOB savings transfer 800.00",
        "GXS Boost Pocket deposit 500.00",
        "Prudential life insurance 120.00",
        "AIA medical insurance 180.00",
        "Grab earnings settlement 1,050.00",
        "Shell petrol 85.00",
        "POSB savings deposit 400.00",
        "Cold Storage weekly groceries 67.00",
        "Grab earnings settlement 980.00",
        "Savings deposit 300.00",
      ],
    },
  },

  # ════════════════════════════════════════════════════════════
  # DRIVER 3: Ahmad Razif — SUSPICIOUS PATTERN
  # Expected LLM verdict: REJECT (HIGH confidence)
  #
  # STRUCTURED says: moderate income, two loans, low savings → borderline
  # UNSTRUCTURED reveals: gambling transactions, income discrepancy,
  #   vague loan purpose, multiple accounts same vehicle, 18% cancellation
  #
  # Without LLM reading transactions → might be approved
  # With LLM reading transactions → clear reject
  # This is the most powerful demo moment
  # ════════════════════════════════════════════════════════════
  "SG001": {
    "driver_id": "SG001", "password": "SFG1234X",
    "name": "Ahmad Razif", "avatar": "AR",
    "lang": "ms", "country": "SG", "currency": "SGD",
    "city": "Singapore", "joined": "2022-06-10",
    "total_trips": 4821, "rating": 4.61,
    "consent_given": True, "consent_date": "2024-09-01",
    "form_completed": True,
    "structured": {
      "monthly_income": 3200,
      "avg_daily_trips": 14,
      "avg_fare_per_trip": 11.0,
      "vehicle_loan_emi": 650,
      "vehicle_loan_bank": "DBS",
      "vehicle_loan_months_left": 24,
      "other_loan_emi": 180,
      "other_loan_name": "Personal Loan OCBC",
      "other_loan_months_left": 18,
      "insurance_expiry": _days(30),
      "insurance_annual_cost": 1800,
      "savings_current": 200,
      "monthly_expenses": 2200,
      "married": True, "kids": 2,
      "kids_school_fee_annual": 6000,
      "has_medical_insurance": False,
      "has_term_insurance": False,
      "current_km": 58400,
      "form_completed": True,
    },
    "unstructured": {
      "onboarding_statements": [
        "Saya earn lebih kurang SGD 3,200 sebulan",
        "Ada loan kereta DBS dan personal loan OCBC",
        "Tabungan saya sikit je sekarang sebab ada perbelanjaan baru-baru ini",
        "Saya driver yang baik, rating saya tinggi",
      ],
      "behaviour_patterns": [
        "Savings never exceeded SGD 500 in 12 months — structural cash deficit",
        "Responded to only 6 of 21 financial alerts — 28% response rate (platform avg: 45%)",
        "Cancellation rate 18% — 4.5x above platform average of 4%",
        "Platform earnings data shows SGD 2,650 average vs SGD 3,200 self-reported — DISCREPANCY",
        "3 accounts linked to same vehicle registration number — FLAGGED",
        "1 account suspension in history — not disclosed during onboarding",
        "Income trend: declining over 6 months",
        "Expense ratio 96% of income — zero buffer for any shock",
      ],
      "loan_purpose_statement": "Saya perlukan SGD 8,000 untuk peluang perniagaan yang baik. Rakan saya ada projek yang boleh bagi pulangan yang bagus dalam masa singkat. Saya yakin boleh bayar balik dengan cepat. Ini peluang yang tidak patut lepas.",
      "platform_signals": {
        "total_trips": 4821,
        "rating": 4.61,
        "account_age_months": 35,
        "suspensions": 1,
        "cancellation_rate_pct": 18.0,
        "peak_hour_availability_pct": 41,
        "last_inactive_period_days": 12,
        "inactive_period_explanation": "unknown — not self-reported",
        "alert_responses_of_21": 6,
        "flag_multiple_accounts_same_vehicle": True,
        "flag_income_discrepancy_pct": 17,
      },
      "financial_trajectory": {
        "savings_3m_ago": 150,
        "savings_now": 200,
        "savings_trend": "flatline_near_zero",
        "debt_3m_ago": 24960,
        "debt_now": 24480,
        "debt_trend": "minimum_payments_only",
        "insurance_history": ["late", "on_time", "at_risk"],
        "income_volatility_pct": 31,
        "income_trend": "declining",
        "health_score_history": [38, 35, 35],
      },
      # ⚠️ THE KEY: gambling transactions that LLM will flag
      "transaction_descriptions": [
        "BET365 deposit 200.00",
        "Poker Stars withdrawal 85.00",
        "Sports betting transfer 150.00",
        "4D lottery ticket 50.00",
        "BET365 deposit 300.00",
        "Fantasy betting cashout 420.00",
        "BET365 deposit 500.00",
        "Poker cashout 230.00",
        "DBS car loan 650.00",
        "OCBC personal loan 180.00",
        "McDonald's 12.50",
        "7-Eleven 8.90",
        "Shell petrol 60.00",
        "SingTel 45.00",
        "Grab earnings 980.00",
      ],
    },
  },

  # Additional drivers (pre-seeded for queue variety)
  "SG003": {
    "driver_id": "SG003", "password": "SJK9012Z",
    "name": "Mei Lin Chen", "avatar": "MC",
    "lang": "zh", "country": "SG", "currency": "SGD",
    "city": "Singapore", "joined": "2021-09-01",
    "total_trips": 5540, "rating": 4.82,
    "consent_given": True, "consent_date": "2024-07-10",
    "form_completed": True,
    "structured": {
      "monthly_income": 3850, "avg_daily_trips": 15,
      "avg_fare_per_trip": 14.0,
      "vehicle_loan_emi": 820, "vehicle_loan_bank": "UOB",
      "vehicle_loan_months_left": 12,
      "other_loan_emi": 0, "other_loan_name": None,
      "other_loan_months_left": 0,
      "insurance_expiry": _days(45),
      "insurance_annual_cost": 2100,
      "savings_current": 4200, "monthly_expenses": 1600,
      "married": True, "kids": 1, "kids_school_fee_annual": 5000,
      "has_medical_insurance": True, "has_term_insurance": False,
      "current_km": 71000, "form_completed": True,
    },
    "unstructured": {
      "onboarding_statements": ["六个月前财务很糟糕但一直努力改善","丈夫失业，我一个人支撑","现在每月存钱，情况好多了"],
      "behaviour_patterns": [
        "Health score improved 28 → 41 → 54 over 6 months — exceptional recovery",
        "Savings grew SGD 0 to SGD 4,200 during husband's unemployment",
        "Insurance renewed on time despite hardship",
        "Vehicle loan payments maintained — zero missed",
      ],
      "loan_purpose_statement": "我需要SGD 3,000支付孩子的学费。丈夫失业六个月，财务稳步改善，每月都在存钱。学费必须两周内交。我在最困难时期都保持了所有付款记录。",
      "platform_signals": {"total_trips":5540,"rating":4.82,"account_age_months":44,"suspensions":0,"cancellation_rate_pct":2.9,"peak_hour_availability_pct":78,"last_inactive_period_days":1,"inactive_period_explanation":"rest day","alert_responses_of_21":16},
      "financial_trajectory": {"savings_3m_ago":800,"savings_now":4200,"savings_trend":"rapid_recovery","debt_3m_ago":12300,"debt_now":9840,"debt_trend":"reducing_consistently","insurance_history":["on_time","on_time","on_time"],"income_volatility_pct":14,"income_trend":"improving","health_score_history":[28,41,54]},
      "transaction_descriptions": ["UOB car loan 820.00","POSB savings deposit 300.00","Cold Storage 89.00","Child school fees 420.00","Grab earnings 1,200.00","Savings transfer 200.00"],
    },
  },

  "SG004": {
    "driver_id": "SG004", "password": "SLA3456W",
    "name": "Nurul Hidayah", "avatar": "NH",
    "lang": "ms", "country": "SG", "currency": "SGD",
    "city": "Singapore", "joined": "2024-01-08",
    "total_trips": 980, "rating": 4.66,
    "consent_given": False, "consent_date": None,
    "form_completed": False,
    "structured": {"form_completed": False},
    "unstructured": {},
  },

  # ════════════════════════════════════════════════════════════
  # NEW DRIVER — test full onboarding chat flow
  # Login → /consent → /onboard (AI chat) → /dashboard
  # form_completed: False | consent_given: False
  # ════════════════════════════════════════════════════════════
  "ID003": {
    "driver_id": "ID003",
    "password": "CHAT2025",
    "name": "Rizki Pratama",
    "avatar": "RP",
    "lang": "id",
    "country": "ID",
    "currency": "IDR",
    "city": "Bandung",
    "zone": "Dago",
    "joined": "2024-06-01",
    "total_trips": 420,
    "rating": 4.58,
    "consent_given": False,
    "consent_date": None,
    "form_completed": False,
    "structured": {"form_completed": False},
    "unstructured": {},
  },
}

DRIVERS_BY_ID = DRIVERS
_store = {k: merge_grabpay({**v}) for k, v in DRIVERS.items()}


def get_driver(did):
    return _store.get(str(did).upper())

def all_drivers():
    return list(_store.values())

def save_finance(did, data):
    d = did.upper()
    if d in _store:
        _store[d]["structured"] = {**data, "form_completed": True}
        _store[d]["form_completed"] = True

def set_consent(did):
    d = did.upper()
    if d in _store:
        _store[d]["consent_given"] = True
        _store[d]["consent_date"] = datetime.now().strftime("%Y-%m-%d")

def append_onboarding_statement(did: str, text: str) -> None:
    """Save each driver reply during onboarding chat as unstructured signal."""
    d = did.upper()
    if not text or not text.strip() or d not in _store:
        return
    u = _store[d].setdefault("unstructured", {})
    stmts = u.get("onboarding_statements")
    if not isinstance(stmts, list):
        stmts = [stmts] if stmts else []
    stmts.append(text.strip())
    u["onboarding_statements"] = stmts


def add_unstructured(did, key, value):
    d = did.upper()
    if d in _store:
        if "unstructured" not in _store[d]:
            _store[d]["unstructured"] = {}
        existing = _store[d]["unstructured"].get(key)
        if isinstance(existing, list):
            _store[d]["unstructured"][key].append(value)
        else:
            _store[d]["unstructured"][key] = value
