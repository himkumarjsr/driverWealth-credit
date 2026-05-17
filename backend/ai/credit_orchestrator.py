import json

from .llm_factory import get_llm


SYSTEM_PROMPT = """You are a senior credit analyst at GXS Bank, a digital bank for Grab drivers.

You are reviewing a loan application from a gig worker with NO traditional credit bureau history.
The applicant has given explicit consent for their financial and platform data to be used.

Your role:
- Reason holistically like an experienced credit officer
- DO NOT follow a rigid checklist
- Find patterns across BOTH structured numbers AND unstructured behavioural signals
- Detect inconsistencies between what the numbers say and what behaviour reveals
- Consider context that explains unusual data points
- Flag gambling, suspicious spending, or risky behaviour in transaction descriptions
- Be honest — say MORE_INFO when data is genuinely insufficient

CRITICAL: Return ONLY valid JSON. No markdown. No explanation outside JSON."""


def _build_prompt(driver: dict, loan: dict) -> str:
    s = driver.get("structured", {})
    u = driver.get("unstructured", {})
    pl = u.get("platform_signals", {})
    tr = u.get("financial_trajectory", {})
    cy = driver.get("currency", "SGD")

    surplus = (
        s.get("monthly_income", 0)
        - s.get("vehicle_loan_emi", 0)
        - s.get("other_loan_emi", 0)
        - s.get("monthly_expenses", 0)
    )
    new_emi = loan["loan_amount"] / max(loan["tenure_months"], 1)
    total_oblig = s.get("vehicle_loan_emi", 0) + s.get("other_loan_emi", 0) + new_emi
    dti_after = total_oblig / max(s.get("monthly_income", 1), 1) * 100

    txns = u.get("transaction_descriptions", [])
    txn_text = (
        "\n".join(f"  {t}" for t in txns) if txns else "  No transaction data provided"
    )

    flags = []
    if pl.get("flag_multiple_accounts_same_vehicle"):
        flags.append("⚠️ Multiple accounts linked to same vehicle")
    if pl.get("flag_income_discrepancy_pct", 0) > 10:
        flags.append(
            f"⚠️ Income discrepancy: self-reported vs platform data differs by "
            f"{pl.get('flag_income_discrepancy_pct')}%"
        )
    flags_text = "\n".join(flags) if flags else "None detected"

    return f"""
LOAN APPLICATION FOR ANALYSIS

═══ APPLICANT ═══
Name: {driver['name']} | City: {driver.get('city', '')} | Currency: {cy}
Platform since: {driver.get('joined', '')} | Total trips: {driver.get('total_trips', 0):,} | Rating: {driver.get('rating', 0)}
Consent given: {driver.get('consent_given', False)} on {driver.get('consent_date', 'unknown')}

═══ LOAN REQUEST ═══
Amount: {cy} {loan['loan_amount']:,}
Tenure: {loan['tenure_months']} months
Purpose code: {loan.get('purpose_code', 'unspecified')}
Purpose label: {loan.get('purpose_label', loan.get('purpose_code', ''))}
Estimated new EMI: {cy} {new_emi:,.0f}/month
DTI after this loan: {dti_after:.1f}%

═══ STRUCTURED DATA (what Python calculated — traditional bank sees only this) ═══
Monthly income:       {cy} {s.get('monthly_income', 0):,}
Vehicle loan EMI:     {cy} {s.get('vehicle_loan_emi', 0):,} ({s.get('vehicle_loan_bank', 'none')}, {s.get('vehicle_loan_months_left', 0)} months remaining)
Other loan EMI:       {cy} {s.get('other_loan_emi', 0):,} ({s.get('other_loan_name', 'none')}, {s.get('other_loan_months_left', 0)} months remaining)
Monthly expenses:     {cy} {s.get('monthly_expenses', 0):,}
Current surplus:      {cy} {surplus:,}/month
Current savings:      {cy} {s.get('savings_current', 0):,}
Insurance expiry:     {s.get('insurance_expiry', 'unknown')}
Dependants:           {s.get('kids', 0)} child(ren), married={s.get('married', False)}
Medical insurance:    {s.get('has_medical_insurance', False)}
Term life insurance:  {s.get('has_term_insurance', False)}

═══ UNSTRUCTURED DATA (what only LLM can reason about) ═══

WHAT THE DRIVER SAID DURING AI ONBOARDING:
{chr(10).join(f'  "{stmt}"' for stmt in u.get('onboarding_statements', []))}

DRIVER'S OWN WORDS ABOUT THIS LOAN:
  "{u.get('loan_purpose_statement', 'No statement provided')}"

BEHAVIOURAL PATTERNS (90-day observation):
{chr(10).join(f'  • {p}' for p in u.get('behaviour_patterns', []))}

PLATFORM SIGNALS (Grab data — not available to traditional banks):
  Total trips: {pl.get('total_trips', 0):,} | Rating: {pl.get('rating', 0)} | Platform age: {pl.get('account_age_months', 0)} months
  Suspensions: {pl.get('suspensions', 0)} | Cancellation rate: {pl.get('cancellation_rate_pct', 0)}%
  Peak hour availability: {pl.get('peak_hour_availability_pct', 0)}%
  Alert response: {pl.get('alert_responses_of_21', 0)}/21 alerts acted on
  Last inactive period: {pl.get('last_inactive_period_days', 0)} days
  Explanation: {pl.get('inactive_period_explanation', 'none')}

TRANSACTION DESCRIPTIONS (read for behavioural patterns, gambling, stress signals):
{txn_text}

FINANCIAL TRAJECTORY:
  Savings: {tr.get('savings_3m_ago', '?')} → {tr.get('savings_now', '?')} ({tr.get('savings_trend', 'unknown')})
  Debt:    {tr.get('debt_3m_ago', '?')} → {tr.get('debt_now', '?')} ({tr.get('debt_trend', 'unknown')})
  Insurance renewals: {tr.get('insurance_history', [])}
  Income volatility: {tr.get('income_volatility_pct', '?')}% | Trend: {tr.get('income_trend', 'unknown')}
  Health score history: {tr.get('health_score_history', [])}

FRAUD FLAGS:
{flags_text}

═══ YOUR ANALYSIS TASK ═══
1. Look at transaction descriptions carefully — flag ANY gambling, betting, or suspicious activity
2. Check if the driver's story is internally consistent (do gaps have explanations? does purpose match behaviour?)
3. Assess whether the unstructured signals change your view of the structured numbers
4. Identify what a traditional credit bureau score would have MISSED
5. Make your recommendation with clear reasoning

Return EXACTLY this JSON structure:
{{
  "recommendation": "APPROVE" | "CONDITIONAL_APPROVE" | "REJECT" | "MORE_INFO",
  "confidence": "HIGH" | "MEDIUM" | "LOW",
  "risk_rating": "LOW" | "MODERATE" | "HIGH" | "VERY_HIGH",

  "structured_signals": {{
    "positive": ["list of positive structured data points"],
    "negative": ["list of negative structured data points"]
  }},

  "unstructured_signals": {{
    "positive": ["patterns only found in unstructured data"],
    "negative": ["risks only visible in unstructured data — esp gambling, inconsistencies"],
    "key_insight": "The single most important thing unstructured data revealed"
  }},

  "transaction_analysis": {{
    "gambling_detected": true | false,
    "gambling_transactions": ["list of specific gambling transactions found"],
    "spending_pattern": "brief description of spending behaviour",
    "stress_signals": ["any financial stress signals in transactions"]
  }},

  "patterns_detected": [
    "Pattern 1: describe a cross-signal pattern",
    "Pattern 2: another pattern or inconsistency found",
    "Pattern 3: corroboration or contradiction"
  ],

  "reasoning": "Write 2-3 clear paragraphs explaining your decision. Be specific about which data points drove it. Explain the gap between what structured data shows and what unstructured reveals.",

  "conditions": ["If CONDITIONAL_APPROVE: list specific conditions. Otherwise empty list."],

  "suggested_terms": {{
    "amount": "recommended loan amount (can differ from requested)",
    "tenure_months": "recommended tenure",
    "note": "special timing or conditions"
  }},

  "for_officer": "One clear sentence the credit officer should focus on when making their decision.",

  "what_traditional_scoring_missed": "Specifically: what would a credit bureau score have MISSED that your LLM analysis found?"
}}"""


def _classify(assessment: dict) -> dict:
    rec = assessment.get("recommendation", "MORE_INFO")
    conf = assessment.get("confidence", "LOW")

    if rec == "MORE_INFO" or conf == "LOW":
        vtype = "NEEDS_HUMAN"
        vlabel = "⚠️ AI Could Not Decide — Human Review Required"
        vcolor = "#F57C00"
        vbg = "#FFF3E0"
        vexp = (
            "Insufficient or conflicting data. The credit officer must investigate manually, "
            "request additional documents, or contact the driver directly."
        )
    elif rec == "REJECT" and conf == "HIGH":
        vtype = "CLEAR_VERDICT"
        vlabel = "🔴 AI Recommends Rejection"
        vcolor = "#D32F2F"
        vbg = "#FFEBEE"
        vexp = (
            "Strong risk signals detected across multiple data sources. "
            "Review the reasoning below before making your final decision."
        )
    elif conf == "HIGH":
        vtype = "CLEAR_VERDICT"
        vlabel = "✅ AI Recommends Approval"
        vcolor = "#00B14F"
        vbg = "#E8F5EE"
        vexp = (
            "AI has analysed all available signals with high confidence. "
            "Review the reasoning and approve or override as appropriate."
        )
    else:
        vtype = "PARTIAL_VERDICT"
        vlabel = "🔵 AI Assessment — Medium Confidence"
        vcolor = "#1565C0"
        vbg = "#E3F2FD"
        vexp = (
            "AI has made a recommendation but with moderate confidence. "
            "Review carefully before deciding."
        )

    assessment["verdict_type"] = vtype
    assessment["verdict_label"] = vlabel
    assessment["verdict_color"] = vcolor
    assessment["verdict_bg"] = vbg
    assessment["verdict_explanation"] = vexp
    return assessment


async def assess(driver: dict, loan: dict) -> dict:
    llm, provider = get_llm(use_case="assessment", max_tokens=3000, temperature=0.2)

    if llm is None:
        return _classify(_fallback(driver, loan, provider))

    prompt = _build_prompt(driver, loan)
    try:
        from langchain_core.messages import HumanMessage, SystemMessage

        resp = await llm.ainvoke(
            [SystemMessage(content=SYSTEM_PROMPT), HumanMessage(content=prompt)]
        )
        raw = resp.content.strip()

        if "```" in raw:
            for part in raw.split("```"):
                p = part.strip().lstrip("json").strip()
                if p.startswith("{"):
                    raw = p
                    break

        s = raw.find("{")
        e = raw.rfind("}") + 1
        if s >= 0 and e > s:
            result = json.loads(raw[s:e])
            result["ai_provider"] = provider
            result["model_used"] = provider
            return _classify(result)

    except Exception as ex:
        return _classify(_fallback(driver, loan, provider, str(ex)[:150]))

    return _classify(_fallback(driver, loan, provider))


def _fallback(driver, loan, provider, error=None):
    s = driver.get("structured", {})
    cy = driver.get("currency", "SGD")
    sur = (
        s.get("monthly_income", 0)
        - s.get("vehicle_loan_emi", 0)
        - s.get("other_loan_emi", 0)
        - s.get("monthly_expenses", 0)
    )
    emi = loan["loan_amount"] / max(loan["tenure_months"], 1)
    ok = sur > emi * 1.3

    return _classify(
        {
            "recommendation": "CONDITIONAL_APPROVE" if ok else "MORE_INFO",
            "confidence": "LOW",
            "risk_rating": "MODERATE",
            "structured_signals": {
                "positive": [f"Surplus {cy} {max(sur, 0):,.0f}/month"],
                "negative": ["LLM unavailable — limited analysis"],
            },
            "unstructured_signals": {
                "positive": ["Consent given"] if driver.get("consent_given") else [],
                "negative": ["Full unstructured analysis requires LLM connection"],
                "key_insight": "Connect AWS Bedrock or Groq for full assessment",
            },
            "transaction_analysis": {
                "gambling_detected": False,
                "gambling_transactions": [],
                "spending_pattern": "Analysis unavailable",
                "stress_signals": [],
            },
            "patterns_detected": ["LLM unavailable — pattern detection disabled"],
            "reasoning": (
                f"Basic arithmetic assessment only. Monthly surplus {cy} {max(sur, 0):,.0f}. "
                f"New EMI ~{cy} {emi:,.0f}/month. "
                f"{'Cash flow appears sufficient.' if ok else 'Cash flow appears insufficient.'} "
                f"Full LLM reasoning requires working credentials."
            ),
            "conditions": [],
            "suggested_terms": {
                "amount": str(loan["loan_amount"]),
                "tenure_months": str(loan["tenure_months"]),
                "note": "Pending full assessment",
            },
            "for_officer": "LLM unavailable — manual review required.",
            "what_traditional_scoring_missed": "LLM analysis required.",
            "ai_provider": provider or "none",
            "model_used": provider or "fallback",
            "error": error,
        }
    )


def _is_failed_assessment(assessment: dict) -> bool:
    """True when cached assessment should be regenerated."""
    if not assessment:
        return True
    if assessment.get("error"):
        return True
    negatives = assessment.get("structured_signals", {}).get("negative", [])
    return any("LLM unavailable" in str(x) for x in negatives)
