from app.agents.base import Agent, AgentResult
from app.services.finance_calculators import estimate_taxable_income


class TaxHelperAgent(Agent):
    name = "tax-helper"

    def run(self, payload: dict) -> AgentResult:
        annual_income = payload.get("annual_income", payload["learner"].monthly_income * 12)
        regime = payload.get("regime", "new")
        deductions_80c = payload.get("deductions_80c", 0)
        deductions_80d = payload.get("deductions_80d", 0)

        taxable_income = estimate_taxable_income(
            annual_income=annual_income,
            deductions_80c=deductions_80c,
            deductions_80d=deductions_80d,
            regime=regime,
        )

        findings = [
            f"Selected regime: {regime}",
            f"Estimated taxable income: INR {round(taxable_income, 2)}",
            "You should compare old vs new regime annually before filing",
        ]

        actions = [
            "Collect Form 16, AIS/TIS details, and investment proofs",
            "Pre-validate PAN, Aadhaar link, and bank pre-validation",
            "Use ITR utility and e-verify promptly after filing",
        ]

        return AgentResult(
            title="Tax Filing Assistant",
            findings=findings,
            actions=actions,
            tools=["Tax checklist", "Regime comparator", "ITR timeline reminders"],
            raw={"taxable_income": taxable_income},
        )
