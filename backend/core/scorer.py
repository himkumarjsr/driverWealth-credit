from datetime import datetime

def compute_score(structured: dict, currency: str = "SGD") -> dict:
    if not structured.get("form_completed"):
        return {"score":0,"label":"Not set up","color":"#9E9E9E","breakdown":[],"surplus":0}

    s   = structured
    inc = s.get("monthly_income", 0)
    vem = s.get("vehicle_loan_emi", 0)
    oem = s.get("other_loan_emi", 0)
    exp = s.get("monthly_expenses", 0)
    sav = s.get("savings_current", 0)
    sur = inc - vem - oem - exp
    score = 0
    bd = []

    # 1. Surplus ratio (0-25)
    r  = max(sur, 0) / inc if inc > 0 else 0
    p1 = min(25, round(r * 100))
    score += p1
    bd.append({"factor":"Monthly surplus","score":p1,"max":25,
               "detail":f"{currency} {max(sur,0):,.0f}/month after all obligations"})

    # 2. Emergency fund (0-25)
    target = exp * 3 if exp > 0 else 1
    pct    = min(1.0, sav / target)
    p2     = round(pct * 25)
    score += p2
    bd.append({"factor":"Emergency fund","score":p2,"max":25,
               "detail":f"{round(pct*100)}% of 3-month target built"})

    # 3. Insurance (0-20)
    days = None
    try:
        expiry = datetime.strptime(s["insurance_expiry"], "%Y-%m-%d")
        days   = (expiry - datetime.now()).days
        p3     = 20 if days > 60 else 10 if days > 14 else 3
    except:
        p3 = 0
    score += p3
    bd.append({"factor":"Vehicle insurance","score":p3,"max":20,
               "detail":f"{days} days to renewal" if days else "Expiry unknown"})

    # 4. Debt ratio (0-20)
    dr = (vem + oem) / inc if inc > 0 else 1
    p4 = max(0, round(20 - dr * 40))
    score += p4
    bd.append({"factor":"Debt-to-income","score":p4,"max":20,
               "detail":f"{round(dr*100)}% of monthly income goes to loan payments"})

    # 5. Insurance coverage (0-10)
    p5 = (5 if s.get("has_medical_insurance") else 0) + \
         (5 if s.get("has_term_insurance") else 0)
    score += p5
    bd.append({"factor":"Protection coverage","score":p5,"max":10,
               "detail":"Medical and life insurance status"})

    label = "Critical" if score<40 else "At Risk" if score<60 \
          else "Building" if score<80 else "Strong"
    color = "#D32F2F" if score<40 else "#F57C00" if score<60 \
          else "#1565C0" if score<80 else "#00B14F"

    return {"score":score,"label":label,"color":color,
            "breakdown":bd,"surplus":sur}
