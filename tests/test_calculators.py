from app.services.finance_calculators import (
    budget_split,
    credit_score_health_band,
    emergency_fund_target,
    estimate_taxable_income,
    future_value_lumpsum,
    sip_future_value,
)


def test_future_value_lumpsum() -> None:
    assert round(future_value_lumpsum(1000, 10, 2), 2) == 1210.0


def test_sip_future_value_positive() -> None:
    assert sip_future_value(1000, 12, 5) > 60000


def test_budget_split() -> None:
    result = budget_split(50000)
    assert result["needs"] == 25000
    assert result["wants"] == 15000
    assert result["savings"] == 10000


def test_emergency_target() -> None:
    assert emergency_fund_target(30000) == 180000


def test_credit_band() -> None:
    assert credit_score_health_band(760) == "excellent"
    assert credit_score_health_band(680) == "fair"


def test_taxable_income_old_regime() -> None:
    result = estimate_taxable_income(1000000, 150000, 50000, "old")
    assert result == 750000
