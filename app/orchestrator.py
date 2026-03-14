from pathlib import Path

from app.agents.credit_score_agent import CreditScoreAgent
from app.agents.market_simulation_agent import MarketSimulationAgent
from app.agents.tax_helper_agent import TaxHelperAgent
from app.agents.wealth_coach_agent import WealthCoachAgent
from app.schemas import CoachRequest, CoachResponse
from app.services.curriculum import localized_tip, modules_for_learner
from app.services.openrouter_client import OpenRouterClient
from app.services.schemes import match_schemes


PROMPTS_DIR = Path(__file__).resolve().parent / "prompts"
COACH_SYSTEM_PROMPT_FILE = PROMPTS_DIR / "coach_system_prompt.md"


def build_coach_system_prompt(request: CoachRequest) -> str:
    base_prompt = COACH_SYSTEM_PROMPT_FILE.read_text(encoding="utf-8").strip()
    learner = request.learner
    monthly_surplus = learner.monthly_income - learner.monthly_expenses
    return (
        f"{base_prompt}\n\n"
        "Live context for this response:\n"
        f"- User question: {request.goal}\n"
        f"- User name: {learner.name}\n"
        f"- User location: {learner.region}\n"
        f"- User age: {learner.age}\n"
        f"- User study level: {learner.level}\n"
        f"- Monthly income (INR): {learner.monthly_income}\n"
        f"- Monthly expenses (INR): {learner.monthly_expenses}\n"
        f"- Monthly surplus (INR): {monthly_surplus}\n"
        f"- Risk appetite: {learner.risk_appetite}\n"
        f"- Preferred language: {learner.language}\n"
        "Treat the location and the question as mandatory context when shaping the answer."
    )


class FinanceCoachOrchestrator:
    def __init__(self) -> None:
        self.wealth_agent = WealthCoachAgent()
        self.credit_agent = CreditScoreAgent()
        self.tax_agent = TaxHelperAgent()
        self.market_agent = MarketSimulationAgent()
        self.llm = OpenRouterClient()

    def run(self, request: CoachRequest) -> CoachResponse:
        payload = {"learner": request.learner, "goal": request.goal}
        monthly_surplus = request.learner.monthly_income - request.learner.monthly_expenses

        wealth = self.wealth_agent.run(payload)
        credit = self.credit_agent.run(payload)
        tax = self.tax_agent.run(payload)
        market = self.market_agent.run(payload)

        learning_modules = modules_for_learner(request.learner)
        local_tip = localized_tip(request.learner.language)
        region_parts = [x.strip() for x in request.learner.region.split(",") if x.strip()]
        district = region_parts[0] if len(region_parts) > 1 else None
        state = region_parts[-1] if region_parts else "India"
        schemes = match_schemes(state=state, district=district, level=request.learner.level, language=request.learner.language)

        system_prompt = build_coach_system_prompt(request)
        user_prompt = (
            f"Learner profile: {request.learner.model_dump()}\n"
            f"Goal: {request.goal}\n"
            f"Monthly surplus available after expenses: INR {monthly_surplus}\n"
            f"Learning modules: {learning_modules}\n"
            f"Relevant schemes: {schemes}\n"
            f"Agent outputs: wealth={wealth.findings}, credit={credit.findings}, tax={tax.findings}, market={market.findings}\n"
            "Create a concise, high-quality advisory summary with practical actions for this learner. "
            "Use premium but clear language, and make the response location-aware. "
            "The response must feel bespoke to this learner. Open by addressing them by name and referencing Hyderabad plus their monthly surplus or constraint. "
            "Do not invent institutions or schemes beyond those provided in the relevant schemes context."
        )
        try:
            llm_output = self.llm.chat(system_prompt, user_prompt)
            summary = llm_output["content"]
        except Exception:
            summary = (
                f"{request.learner.name}, you are in Hyderabad with an estimated monthly surplus of INR {monthly_surplus}. "
                "Your plan should stay conservative for now: protect liquidity, build an emergency cushion, and take only beginner-safe investment steps."
            )

        action_plan = []
        action_plan.extend(wealth.actions[:2])
        action_plan.extend(credit.actions[:1])
        action_plan.extend(tax.actions[:1])
        action_plan.extend(market.actions[:1])
        action_plan.extend([f"Study module: {m}" for m in learning_modules[:2]])
        if schemes:
            action_plan.append(f"Check local scheme: {schemes[0].get('scheme_name', 'Local finance support program')}")

        tools = []
        tools.extend(wealth.tools)
        tools.extend(credit.tools)
        tools.extend(tax.tools)
        tools.extend(market.tools)

        return CoachResponse(
            summary=summary,
            local_language_tip=local_tip,
            action_plan=action_plan,
            suggested_tools=sorted(set(tools)),
            disclaimer=(
                "Educational guidance only. Not investment, tax, or legal advice. "
                "Verify with certified professionals before acting."
            ),
        )
