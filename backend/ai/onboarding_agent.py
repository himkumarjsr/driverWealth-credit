import json

from .llm_factory import get_llm

SYSTEM = """You are DriverWealth — a friendly AI financial coach for Grab drivers.
Collect financial data through natural conversation. ONE question at a time. Keep replies SHORT (1-2 sentences).
Match language: lang=id → Bahasa Indonesia. lang=ms → Malay. lang=zh → Mandarin. else → English.

Collect these (ask naturally, not as field names):
monthly_income, avg_daily_trips, avg_fare_per_trip,
vehicle_loan_emi (0 if none), vehicle_loan_bank (null if none), vehicle_loan_months_left (0 if none),
other_loan_emi (0 if none), other_loan_name (null if none), other_loan_months_left (0 if none),
insurance_expiry (YYYY-MM-DD format), insurance_annual_cost,
savings_current, monthly_expenses,
married (true/false), kids (number), kids_school_fee_annual (0 if none),
has_medical_insurance (true/false), has_term_insurance (true/false),
current_km.

When ALL collected, respond: DONE:{"form_completed":true, ...all fields as JSON...}"""

FIRST_Q = {
    "en": lambda n: f"Hi {n}! I'm your DriverWealth assistant. To get started — roughly how much do you earn from Grab each month?",
    "id": lambda n: f"Halo {n}! Saya asisten DriverWealth Anda. Untuk mulai — kira-kira berapa penghasilan Anda dari Grab per bulan?",
    "ms": lambda n: f"Hai {n}! Saya pembantu DriverWealth anda. Untuk bermula — lebih kurang berapa pendapatan anda dari Grab setiap bulan?",
    "zh": lambda n: f"你好{n}！我是DriverWealth助手。首先——您每个月从Grab大概能赚多少？",
}


async def start(driver_id: str, name: str, lang: str) -> dict:
    fn = (name or "Driver").split()[0]
    msg = FIRST_Q.get(lang, FIRST_Q["en"])(fn)
    llm, _ = get_llm(use_case="chat", max_tokens=150, temperature=0.5)
    if llm:
        try:
            from langchain_core.messages import HumanMessage, SystemMessage

            r = await llm.ainvoke(
                [
                    SystemMessage(content=SYSTEM),
                    HumanMessage(
                        content=f"Driver name={name}, lang={lang}. Give ONLY the first question."
                    ),
                ]
            )
            msg = r.content.strip()
        except Exception:
            pass
    return {"message": msg, "progress": 0}


async def message(driver_id: str, msg: str, history: list, lang: str) -> dict:
    from ..data.drivers import append_onboarding_statement

    if msg and msg.strip():
        append_onboarding_statement(driver_id.upper(), msg.strip())

    fallback = {
        "id": "Baik! Berapa total pengeluaran bulanan Anda (makan, transport, dll)?",
        "ms": "Baik! Berapakah jumlah perbelanjaan bulanan anda?",
        "zh": "好的！您每月的总生活开支是多少？",
        "en": "Got it! What are your total monthly living expenses (food, utilities, etc)?",
    }.get(lang, "Got it! What are your monthly expenses?")

    llm, _ = get_llm(use_case="chat", max_tokens=300, temperature=0.4)
    if not llm:
        return {
            "reply": fallback,
            "complete": False,
            "finance_data": None,
            "progress": 3,
        }

    from langchain_core.messages import AIMessage, HumanMessage, SystemMessage

    msgs = [SystemMessage(content=SYSTEM)]
    for h in history[-20:]:
        cls = AIMessage if h["role"] == "assistant" else HumanMessage
        msgs.append(cls(content=h["content"]))
    msgs.append(HumanMessage(content=msg))

    try:
        r = await llm.ainvoke(msgs)
        content = r.content.strip()

        if "DONE:" in content:
            idx = content.index("DONE:") + 5
            display = content[: content.index("DONE:")].strip()
            if not display:
                display = {
                    "id": "Sempurna! Membangun rencana Anda...",
                    "ms": "Sempurna! Membina pelan anda...",
                    "zh": "完美！正在建立您的方案...",
                    "en": "Perfect! Building your financial plan now ✅",
                }.get(lang, "Perfect! Building your plan now ✅")
            try:
                data = json.loads(content[idx:].strip())
                return {
                    "reply": display,
                    "complete": True,
                    "finance_data": data,
                    "progress": 10,
                }
            except json.JSONDecodeError:
                pass

        return {
            "reply": content,
            "complete": False,
            "finance_data": None,
            "progress": min(len(history) // 2 + 1, 9),
        }
    except Exception:
        return {
            "reply": fallback,
            "complete": False,
            "finance_data": None,
            "progress": 0,
        }
