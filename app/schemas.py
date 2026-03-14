from typing import Literal

from pydantic import BaseModel, Field


LanguageCode = Literal["en", "hi", "te", "ta", "kn", "bn"]
LearnerLevel = Literal["class_8_10", "class_11_12", "undergraduate", "graduate"]


class LearnerProfile(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    age: int = Field(..., ge=12, le=60)
    level: LearnerLevel
    language: LanguageCode = "en"
    region: str = Field(default="India", max_length=120)
    monthly_income: float = Field(default=0, ge=0)
    monthly_expenses: float = Field(default=0, ge=0)
    risk_appetite: Literal["low", "medium", "high"] = "low"


class MarketSimulationRequest(BaseModel):
    ticker: str = Field(..., min_length=1, max_length=20)
    amount_inr: float = Field(..., gt=0)
    horizon_years: int = Field(default=5, ge=1, le=40)
    expected_cagr: float = Field(default=12, ge=0, le=60)


class CreditPlanRequest(BaseModel):
    current_score: int = Field(..., ge=300, le=900)
    target_score: int = Field(..., ge=300, le=900)
    payment_history_pct: float = Field(..., ge=0, le=100)
    utilization_pct: float = Field(..., ge=0, le=100)
    hard_inquiries_last_6m: int = Field(..., ge=0, le=20)


class TaxAssistRequest(BaseModel):
    annual_income: float = Field(..., ge=0)
    deductions_80c: float = Field(default=0, ge=0)
    deductions_80d: float = Field(default=0, ge=0)
    age: int = Field(default=25, ge=18, le=100)
    regime: Literal["old", "new"] = "new"


class CoachRequest(BaseModel):
    learner: LearnerProfile
    goal: str = Field(..., min_length=5, max_length=500)


class CoachResponse(BaseModel):
    summary: str
    local_language_tip: str
    action_plan: list[str]
    suggested_tools: list[str]
    disclaimer: str


class UserRegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=6, max_length=120)
    language: LanguageCode = "en"
    level: LearnerLevel = "undergraduate"
    region: str = Field(default="India", max_length=120)


class UserLoginRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=6, max_length=120)


class ProgressEventRequest(BaseModel):
    event_type: Literal["module_start", "module_complete", "quiz", "coach_session"]
    module_name: str = Field(..., min_length=2, max_length=200)
    score: float | None = Field(default=None, ge=0, le=100)
    notes: str | None = Field(default=None, max_length=500)


class TextAgentRequest(BaseModel):
    text: str = Field(..., min_length=2, max_length=2000)
    language: LanguageCode = "en"
    learner: LearnerProfile


class VoiceAgentRequest(BaseModel):
    transcript: str = Field(..., min_length=2, max_length=2000)
    language: LanguageCode = "en"
    learner: LearnerProfile


class SchemeQueryRequest(BaseModel):
    state: str = Field(..., min_length=2, max_length=80)
    district: str | None = Field(default=None, max_length=80)
    level: LearnerLevel
