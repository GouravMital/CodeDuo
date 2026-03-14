from app.agents.base import Agent, AgentResult
from app.schemas import LearnerProfile
from app.services.finance_calculators import budget_split, emergency_fund_target, sip_future_value


class WealthCoachAgent(Agent):
    name = "wealth-coach"

    def run(self, payload: dict) -> AgentResult:
        learner: LearnerProfile = payload["learner"]
        goals_text = payload["goal"]

        budget = budget_split(learner.monthly_income)
        emergency_target = emergency_fund_target(learner.monthly_expenses)
        sip_projection = sip_future_value(max(0, budget["savings"] * 0.6), 12, 10)

        findings = [
            f"Goal context: {goals_text}",
            f"Recommended monthly budget split (INR): needs={budget['needs']}, wants={budget['wants']}, savings={budget['savings']}",
            f"Emergency fund target (6 months): INR {emergency_target}",
            f"10-year SIP projection at 12% (60% of savings bucket): INR {round(sip_projection, 2)}",
        ]

        actions = [
            "Set up automated transfers on salary day into emergency + SIP buckets",
            "Review one unnecessary recurring expense and redirect it into savings",
            "Use diversified index funds over random stock picking for beginner stages",
        ]

        return AgentResult(
            title="Wealth Growth Plan",
            findings=findings,
            actions=actions,
            tools=["Budget planner", "SIP simulator", "Emergency fund tracker"],
            raw={"budget": budget, "emergency_target": emergency_target},
        )
