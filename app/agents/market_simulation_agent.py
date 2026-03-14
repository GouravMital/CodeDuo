from app.agents.base import Agent, AgentResult
from app.services.finance_calculators import future_value_lumpsum
from app.services.yahoo_finance_service import YahooFinanceService


class MarketSimulationAgent(Agent):
    name = "market-simulator"

    def __init__(self) -> None:
        self.market = YahooFinanceService()

    def run(self, payload: dict) -> AgentResult:
        ticker = payload.get("ticker", "^NSEI")
        amount = float(payload.get("amount_inr", 10000))
        horizon_years = int(payload.get("horizon_years", 5))
        expected_cagr = float(payload.get("expected_cagr", 12))

        quote = self.market.quote(ticker)
        projection = future_value_lumpsum(amount, expected_cagr, horizon_years)

        findings = [
            f"Live market ticker: {quote['ticker']}",
            f"Latest price: {quote['last_price']} {quote['currency']}",
            f"Projected value in {horizon_years} years at {expected_cagr}% CAGR: INR {round(projection, 2)}",
        ]

        actions = [
            "Run three scenarios: optimistic, base, and conservative returns",
            "Never invest emergency funds into volatile assets",
            "Check expense ratio and diversification before choosing funds",
        ]

        return AgentResult(
            title="Market Simulation",
            findings=findings,
            actions=actions,
            tools=["Yahoo Finance live data", "Scenario simulator"],
            raw={"quote": quote, "projection": projection},
        )
