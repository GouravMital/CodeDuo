from app.agents.base import Agent, AgentResult
from app.services.finance_calculators import credit_score_health_band


class CreditScoreAgent(Agent):
    name = "credit-score-coach"

    def run(self, payload: dict) -> AgentResult:
        learner = payload["learner"]
        score = payload.get("current_score", 690)
        utilization = payload.get("utilization_pct", 45)

        band = credit_score_health_band(score)
        findings = [
            f"Current estimated score band: {band} ({score})",
            f"Credit utilization currently estimated at {utilization}%",
            "Payment history has the highest weight for credit score movement",
        ]

        actions = [
            "Keep credit utilization under 30%, ideally 10-20%",
            "Enable auto-pay for all loan and card minimum dues",
            "Avoid multiple hard inquiries in a 3-month window",
            "Keep older credit lines open to improve credit age",
        ]

        return AgentResult(
            title="Credit Score Improvement",
            findings=findings,
            actions=actions,
            tools=["Credit utilization tracker", "Bill autopay reminders"],
            raw={"band": band},
        )
