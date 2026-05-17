"""
Tool-calling credit agent — LLM chooses which investigation tools to run.
"""
import json
import os
import time
from datetime import datetime

import httpx

MODEL_ID = "qwen.qwen3-235b-a22b-2507-v1:0"
COST_PER_1K = 0.00027


def _api_base() -> str:
    return os.getenv("API_BASE_URL", "http://127.0.0.1:8000").rstrip("/")


TOOLS = [
    {
        "name": "get_financial_profile",
        "description": "Get structured financial data: income, EMIs, surplus, savings, insurance. Call this first always.",
        "input_schema": {
            "type": "object",
            "properties": {"driver_id": {"type": "string"}},
            "required": ["driver_id"],
        },
    },
    {
        "name": "get_grabpay_data",
        "description": "Get GrabPay transaction history. Detects gambling and stress signals. Only if consent given.",
        "input_schema": {
            "type": "object",
            "properties": {"driver_id": {"type": "string"}},
            "required": ["driver_id"],
        },
    },
    {
        "name": "get_platform_signals",
        "description": "Get Grab platform performance: trips, rating, cancellations, suspensions, tenure.",
        "input_schema": {
            "type": "object",
            "properties": {"driver_id": {"type": "string"}},
            "required": ["driver_id"],
        },
    },
    {
        "name": "check_income_match",
        "description": "Compare self-reported income vs platform earnings. Call if suspicious.",
        "input_schema": {
            "type": "object",
            "properties": {"driver_id": {"type": "string"}},
            "required": ["driver_id"],
        },
    },
    {
        "name": "get_behaviour_patterns",
        "description": "Get 90-day financial trajectory: score trend, savings, debt, insurance history.",
        "input_schema": {
            "type": "object",
            "properties": {"driver_id": {"type": "string"}},
            "required": ["driver_id"],
        },
    },
    {
        "name": "write_verdict",
        "description": "Write final assessment when you have enough evidence. Do not call all tools first.",
        "input_schema": {
            "type": "object",
            "properties": {
                "recommendation": {
                    "type": "string",
                    "enum": ["APPROVE", "CONDITIONAL_APPROVE", "REJECT", "MORE_INFO"],
                },
                "confidence": {"type": "string", "enum": ["HIGH", "MEDIUM", "LOW"]},
                "risk_rating": {
                    "type": "string",
                    "enum": ["LOW", "MODERATE", "HIGH", "VERY_HIGH"],
                },
                "key_findings": {"type": "array", "items": {"type": "string"}},
                "reasoning": {"type": "string"},
                "what_bank_missed": {"type": "string"},
                "conditions": {"type": "array", "items": {"type": "string"}},
                "suggested_amount": {"type": "number"},
                "suggested_tenure": {"type": "integer"},
            },
            "required": [
                "recommendation",
                "confidence",
                "risk_rating",
                "key_findings",
                "reasoning",
                "what_bank_missed",
            ],
        },
    },
]

TOOL_ICONS = {
    "get_financial_profile": "💰",
    "get_grabpay_data": "💳",
    "get_platform_signals": "🚗",
    "check_income_match": "🔍",
    "get_behaviour_patterns": "📈",
    "write_verdict": "✅",
}

TOOL_LABELS = {
    "get_financial_profile": "Financial Profile",
    "get_grabpay_data": "GrabPay Transactions",
    "get_platform_signals": "Platform Performance",
    "check_income_match": "Income Verification",
    "get_behaviour_patterns": "Behaviour Patterns",
    "write_verdict": "Final Verdict",
}

SYSTEM_PROMPT = """You are a senior credit analyst at GXS Bank assessing a Grab driver loan application.

You have investigation tools. Start with get_financial_profile, then decide what else you need.

STOP EARLY when you have enough evidence:
- Gambling in GrabPay → verify income → write_verdict REJECT
- Very clean profile with strong surplus → write_verdict APPROVE after 2-3 tools
- Insufficient data → write_verdict MORE_INFO

Call write_verdict when ready. Return tool calls only (no markdown essays)."""


async def _call_tool(name: str, tool_input: dict, driver: dict, cy: str) -> dict:
    did = driver.get("driver_id", "")
    base = _api_base()

    try:
        if name == "get_financial_profile":
            s = driver.get("structured", {})
            inc = s.get("monthly_income", 0)
            sur = (
                inc
                - s.get("vehicle_loan_emi", 0)
                - s.get("other_loan_emi", 0)
                - s.get("monthly_expenses", 0)
            )
            days = None
            try:
                ex = datetime.strptime(s.get("insurance_expiry", ""), "%Y-%m-%d")
                days = (ex - datetime.now()).days
            except Exception:
                pass
            return {
                "monthly_income": f"{cy} {inc:,}",
                "vehicle_emi": f"{cy} {s.get('vehicle_loan_emi', 0):,}",
                "other_emi": f"{cy} {s.get('other_loan_emi', 0):,}",
                "monthly_expenses": f"{cy} {s.get('monthly_expenses', 0):,}",
                "monthly_surplus": f"{cy} {sur:,}",
                "savings": f"{cy} {s.get('savings_current', 0):,}",
                "insurance_days": days,
                "insurance_status": (
                    "CRITICAL"
                    if days is not None and days < 14
                    else "WARNING"
                    if days is not None and days < 45
                    else "OK"
                ),
                "surplus_raw": sur,
            }

        async with httpx.AsyncClient(timeout=20.0) as client:
            if name == "get_grabpay_data":
                if not driver.get("consent_given"):
                    return {"error": "Consent not given — GrabPay unavailable"}
                r = await client.get(f"{base}/api/external/grabpay/{did}")
                r.raise_for_status()
                return r.json().get("data", {})

            if name == "get_platform_signals":
                r = await client.get(f"{base}/api/external/platform/{did}")
                r.raise_for_status()
                return r.json().get("data", {})

            if name == "check_income_match":
                r = await client.get(f"{base}/api/external/income/{did}")
                r.raise_for_status()
                return r.json().get("verification", {})

            if name == "get_behaviour_patterns":
                r = await client.get(f"{base}/api/external/platform/{did}")
                r.raise_for_status()
                pl = r.json().get("data", {})
                sh = pl.get("health_score_history", [])
                trend = (
                    "IMPROVING"
                    if len(sh) >= 2 and sh[-1] > sh[0]
                    else "DECLINING"
                    if len(sh) >= 2 and sh[-1] < sh[0]
                    else "UNKNOWN"
                )
                u = driver.get("unstructured", {})
                return {
                    "score_history": sh,
                    "score_trend": trend,
                    "insurance_history": pl.get("insurance_history", []),
                    "income_trend": pl.get("income_trend", "unknown"),
                    "alert_response_pct": pl.get("financial_alert_rate_pct", 0),
                    "loan_purpose": u.get("loan_purpose_statement", ""),
                    "behaviour_patterns": u.get("behaviour_patterns", [])[:6],
                }

        if name == "write_verdict":
            return tool_input

    except Exception as e:
        return {"error": str(e)[:120]}

    return {"error": f"Unknown tool: {name}"}


def _tool_finding(name: str, output: dict) -> str:
    if output.get("error"):
        return str(output["error"])
    if name == "get_grabpay_data" and output.get("gambling_detected"):
        txs = output.get("gambling_transactions", [])
        return f"GAMBLING DETECTED — {len(txs)} flagged pattern(s), SGD/IDR total {output.get('gambling_total_30d', 0)}"
    if name == "get_financial_profile":
        return f"Surplus {output.get('monthly_surplus')}, insurance {output.get('insurance_status')}"
    if name == "check_income_match":
        return output.get("discrepancy_status", "Income checked")
    if name == "write_verdict":
        return f"{output.get('recommendation')} ({output.get('confidence')} confidence)"
    if name == "get_platform_signals":
        return (
            f"Rating {output.get('rating')}, suspensions {output.get('suspensions', 0)}, "
            f"cancellations {output.get('cancellation_rate_pct')}%"
        )
    if name == "get_behaviour_patterns":
        return f"Score trend {output.get('score_trend')}, history {output.get('score_history')}"
    return json.dumps(output, default=str)[:200]


class CreditAgent:
    async def run(self, driver: dict, loan: dict) -> dict:
        start = time.time()
        cy = driver.get("currency", "SGD")
        tool_log = []
        tokens_in = tokens_out = 0

        from ..ai.llm_factory import get_llm

        llm, provider = get_llm(use_case="assessment", max_tokens=4000, temperature=0.1)
        if llm is None:
            return self._classify(self._no_llm(driver, loan, start))

        initial = f"""New loan application.
Driver: {driver.get('name', '')} | {driver.get('city', '')} | {cy}
Loan: {cy} {loan['loan_amount']:,} over {loan['tenure_months']} months
Purpose: {loan.get('purpose_label', loan.get('purpose_code', ''))}
Consent: {driver.get('consent_given', False)}
Start with get_financial_profile (driver_id={driver.get('driver_id', '')})."""

        from langchain_core.messages import HumanMessage, SystemMessage, ToolMessage

        lc_msgs = [SystemMessage(content=SYSTEM_PROMPT), HumanMessage(content=initial)]
        verdict = None
        rounds = 0
        called = set()

        tool_schemas = [
            {"name": t["name"], "description": t["description"], "parameters": t["input_schema"]}
            for t in TOOLS
        ]
        llm_with_tools = llm.bind_tools(tool_schemas)

        while verdict is None and rounds < 8:
            rounds += 1
            try:
                response = await llm_with_tools.ainvoke(lc_msgs)
                tokens_in += len(str(lc_msgs)) // 4
                tokens_out += len(str(response.content or "")) // 4

                if not getattr(response, "tool_calls", None):
                    text = str(response.content or "")
                    if "{" in text:
                        s_idx = text.find("{")
                        e_idx = text.rfind("}") + 1
                        try:
                            parsed = json.loads(text[s_idx:e_idx])
                            if parsed.get("recommendation"):
                                verdict = parsed
                                break
                        except json.JSONDecodeError:
                            pass
                    lc_msgs.append(response)
                    lc_msgs.append(
                        HumanMessage(content="Call write_verdict with your final JSON assessment.")
                    )
                    continue

                lc_msgs.append(response)
                for tc in response.tool_calls:
                    t_name = tc.get("name") if isinstance(tc, dict) else tc["name"]
                    t_input = tc.get("args", {}) if isinstance(tc, dict) else getattr(tc, "args", {})
                    if not t_input.get("driver_id"):
                        t_input = {**t_input, "driver_id": driver.get("driver_id", "")}
                    t_id = tc.get("id") if isinstance(tc, dict) else getattr(tc, "id", f"call_{rounds}")
                    t_start = time.time()
                    result = await _call_tool(t_name, t_input, driver, cy)
                    t_ms = round((time.time() - t_start) * 1000)
                    called.add(t_name)

                    tool_log.append(
                        {
                            "round": rounds,
                            "tool": t_name,
                            "tool_icon": TOOL_ICONS.get(t_name, "🔧"),
                            "tool_label": TOOL_LABELS.get(t_name, t_name),
                            "output": result,
                            "finding": _tool_finding(t_name, result),
                            "duration_ms": t_ms,
                            "timestamp": datetime.now().isoformat(),
                        }
                    )

                    if t_name == "write_verdict":
                        verdict = result
                        break

                    lc_msgs.append(
                        ToolMessage(
                            content=json.dumps(result, default=str),
                            tool_call_id=t_id,
                        )
                    )

            except Exception as ex:
                tool_log.append(
                    {
                        "round": rounds,
                        "tool": "ERROR",
                        "tool_icon": "❌",
                        "tool_label": "Agent error",
                        "finding": str(ex)[:200],
                        "error": str(ex)[:200],
                        "timestamp": datetime.now().isoformat(),
                    }
                )
                break

        if verdict is None:
            verdict = {
                "recommendation": "MORE_INFO",
                "confidence": "LOW",
                "risk_rating": "MODERATE",
                "key_findings": ["Assessment incomplete"],
                "reasoning": "Agent could not complete investigation.",
                "what_bank_missed": "N/A",
                "conditions": [],
                "suggested_amount": loan["loan_amount"],
                "suggested_tenure": loan["tenure_months"],
            }

        duration = round((time.time() - start) * 1000)
        cost = round((tokens_in + tokens_out) / 1000 * COST_PER_1K, 6)
        all_tool_names = [t["name"] for t in TOOLS]

        result = {
            **verdict,
            "what_traditional_scoring_missed": verdict.get(
                "what_bank_missed", verdict.get("what_traditional_scoring_missed", "")
            ),
            "for_officer": (verdict.get("key_findings") or ["Review agent findings"])[0],
            "agent": "CreditAgent",
            "agent_type": "tool_calling",
            "model_used": MODEL_ID,
            "provider": provider,
            "timestamp": datetime.now().isoformat(),
            "duration_ms": duration,
            "tokens_in": round(tokens_in),
            "tokens_out": round(tokens_out),
            "cost_usd": cost,
            "tool_log": tool_log,
            "tools_called": list(called),
            "tools_not_called": [n for n in all_tool_names if n not in called and n != "write_verdict"],
            "tools_skipped": [n for n in all_tool_names if n not in called and n != "write_verdict"],
            "suggested_terms": {
                "amount": verdict.get("suggested_amount", loan["loan_amount"]),
                "tenure_months": verdict.get("suggested_tenure", loan["tenure_months"]),
                "note": ", ".join(verdict.get("conditions") or []) or None,
            },
            "rounds": rounds,
            "consent_used": driver.get("consent_given", False),
        }
        return self._classify(result)

    def _classify(self, r: dict) -> dict:
        rec = r.get("recommendation", "MORE_INFO")
        conf = r.get("confidence", "LOW")
        if rec == "MORE_INFO" or conf == "LOW":
            r.update(
                {
                    "verdict_label": "⚠️ Needs Human Review",
                    "verdict_color": "#F57C00",
                    "verdict_bg": "#FFF3E0",
                    "verdict_type": "NEEDS_HUMAN",
                    "verdict_explanation": "Insufficient confidence or data — officer review required.",
                }
            )
        elif rec == "REJECT" and conf == "HIGH":
            r.update(
                {
                    "verdict_label": "🔴 Agent Recommends Rejection",
                    "verdict_color": "#D32F2F",
                    "verdict_bg": "#FFEBEE",
                    "verdict_type": "CLEAR_VERDICT",
                    "verdict_explanation": "Strong risk signals across multiple sources.",
                }
            )
        elif conf == "HIGH":
            r.update(
                {
                    "verdict_label": "✅ Agent Recommends Approval",
                    "verdict_color": "#00B14F",
                    "verdict_bg": "#E8F5EE",
                    "verdict_type": "CLEAR_VERDICT",
                    "verdict_explanation": "High-confidence approval recommendation.",
                }
            )
        else:
            r.update(
                {
                    "verdict_label": "🔵 Review Required",
                    "verdict_color": "#1565C0",
                    "verdict_bg": "#E3F2FD",
                    "verdict_type": "PARTIAL_VERDICT",
                    "verdict_explanation": "Moderate confidence — review carefully.",
                }
            )
        return r

    def _no_llm(self, driver: dict, loan: dict, start: float) -> dict:
        return self._classify(
            {
                "recommendation": "MORE_INFO",
                "confidence": "LOW",
                "risk_rating": "MODERATE",
                "key_findings": ["LLM unavailable — check .env credentials"],
                "reasoning": "No LLM connection.",
                "what_bank_missed": "N/A",
                "what_traditional_scoring_missed": "N/A",
                "conditions": [],
                "suggested_amount": loan["loan_amount"],
                "suggested_tenure": loan["tenure_months"],
                "for_officer": "LLM unavailable — manual review required.",
                "agent": "CreditAgent",
                "agent_type": "tool_calling",
                "model_used": MODEL_ID,
                "provider": "none",
                "timestamp": datetime.now().isoformat(),
                "duration_ms": round((time.time() - start) * 1000),
                "tokens_in": 0,
                "tokens_out": 0,
                "cost_usd": 0.0,
                "tool_log": [],
                "tools_called": [],
                "tools_not_called": [t["name"] for t in TOOLS],
                "rounds": 0,
                "consent_used": driver.get("consent_given", False),
            }
        )
