from math import pow


def future_value_lumpsum(principal: float, annual_return_pct: float, years: int) -> float:
    rate = annual_return_pct / 100
    return principal * pow(1 + rate, years)


def sip_future_value(monthly_investment: float, annual_return_pct: float, years: int) -> float:
    months = years * 12
    monthly_rate = (annual_return_pct / 100) / 12
    if monthly_rate == 0:
        return monthly_investment * months
    return monthly_investment * (((1 + monthly_rate) ** months - 1) / monthly_rate) * (1 + monthly_rate)


def budget_split(monthly_income: float) -> dict[str, float]:
    # 50/30/20 budgeting is simple enough for school and college learners.
    needs = monthly_income * 0.5
    wants = monthly_income * 0.3
    savings = monthly_income * 0.2
    return {
        "needs": round(needs, 2),
        "wants": round(wants, 2),
        "savings": round(savings, 2),
    }


def emergency_fund_target(monthly_expenses: float, months: int = 6) -> float:
    return round(monthly_expenses * months, 2)


def credit_score_health_band(score: int) -> str:
    if score >= 750:
        return "excellent"
    if score >= 700:
        return "good"
    if score >= 650:
        return "fair"
    return "needs_improvement"


def estimate_taxable_income(annual_income: float, deductions_80c: float, deductions_80d: float, regime: str) -> float:
    if regime == "new":
        standard_deduction = 75000
        return max(0, annual_income - standard_deduction)
    capped_80c = min(deductions_80c, 150000)
    capped_80d = min(deductions_80d, 50000)
    standard_deduction = 50000
    return max(0, annual_income - standard_deduction - capped_80c - capped_80d)
