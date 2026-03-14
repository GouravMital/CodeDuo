from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from starlette.responses import Response
from starlette.requests import Request

from app.config import settings
from app.orchestrator import FinanceCoachOrchestrator
from app.schemas import (
    CoachRequest,
    CreditPlanRequest,
    MarketSimulationRequest,
    ProgressEventRequest,
    SchemeQueryRequest,
    TaxAssistRequest,
    TextAgentRequest,
    UserLoginRequest,
    UserRegisterRequest,
    VoiceAgentRequest,
)
from app.schemas_events import EventsQueryRequest
from app.services.auth import get_current_user
from app.services.eligibility import enforce_hyderabad_region, enforce_supported_level, is_hyderabad_region
from app.services.finance_calculators import (
    credit_score_health_band,
    estimate_taxable_income,
    future_value_lumpsum,
    sip_future_value,
)
from app.services.schemes import match_schemes
from app.services.speech_service import normalize_transcript, tts_hint
from app.services.storage import (
    add_progress_event,
    create_session,
    create_user,
    get_user_by_email,
    init_db,
    list_progress_events,
    verify_password,
)
from app.services.events_service import get_events, get_featured_events
from app.services.yahoo_finance_service import YahooFinanceService


BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIST_DIR = BASE_DIR.parent / "frontend" / "dist"
FRONTEND_INDEX = FRONTEND_DIST_DIR / "index.html"

app = FastAPI(title=settings.app_name, version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")
if (FRONTEND_DIST_DIR / "assets").exists():
    app.mount("/assets", StaticFiles(directory=str(FRONTEND_DIST_DIR / "assets")), name="frontend-assets")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))

coach = FinanceCoachOrchestrator()
market = YahooFinanceService()
init_db()


@app.get("/", response_class=HTMLResponse)
def home(request: Request) -> Response:
    if FRONTEND_INDEX.exists():
        return FileResponse(FRONTEND_INDEX)
    return templates.TemplateResponse("index.html", {"request": request, "app_name": settings.app_name})


@app.get("/api/health")
def health() -> dict:
    return {
        "status": "ok",
        "app": settings.app_name,
        "env": settings.app_env,
        "specialization": "Hyderabad students only",
        "tracks": ["10th-12th", "Bachelors", "Masters"],
    }


@app.get("/api/market/{ticker}")
def market_data(ticker: str) -> dict:
    try:
        quote = market.quote(ticker)
        history = market.history(ticker)
        return {"quote": quote, "history": history}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Unable to fetch market data: {exc}") from exc


@app.post("/api/simulate")
def simulate_investment(req: MarketSimulationRequest) -> dict:
    lumpsum_value = future_value_lumpsum(req.amount_inr, req.expected_cagr, req.horizon_years)
    sip_value = sip_future_value(req.amount_inr / 12, req.expected_cagr, req.horizon_years)
    return {
        "ticker": req.ticker.upper(),
        "lumpsum_future_value_inr": round(lumpsum_value, 2),
        "monthly_sip_inr": round(req.amount_inr / 12, 2),
        "sip_future_value_inr": round(sip_value, 2),
    }


@app.post("/api/credit-plan")
def credit_plan(req: CreditPlanRequest) -> dict:
    band = credit_score_health_band(req.current_score)
    gap = max(0, req.target_score - req.current_score)
    return {
        "current_band": band,
        "score_gap": gap,
        "priority_actions": [
            "Keep utilization under 30%",
            "Maintain 100% on-time payments",
            "Avoid unnecessary hard inquiries",
        ],
    }


@app.post("/api/tax-assist")
def tax_assist(req: TaxAssistRequest) -> dict:
    taxable_income = estimate_taxable_income(
        req.annual_income,
        req.deductions_80c,
        req.deductions_80d,
        req.regime,
    )
    return {
        "taxable_income_estimate": taxable_income,
        "checklist": [
            "Collect Form 16 and AIS/TIS",
            "Compare old vs new regime",
            "E-verify filed return",
        ],
    }


@app.post("/api/coach")
def coach_guidance(req: CoachRequest) -> dict:
    try:
        enforce_hyderabad_region(req.learner.region)
        enforce_supported_level(req.learner.level)
        result = coach.run(req)
        return result.model_dump()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Coach failed: {exc}") from exc


@app.post("/api/auth/register")
def register(req: UserRegisterRequest) -> dict:
    enforce_hyderabad_region(req.region)
    enforce_supported_level(req.level)
    existing = get_user_by_email(req.email)
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")
    user = create_user(
        name=req.name,
        email=req.email,
        password=req.password,
        language=req.language,
        level=req.level,
        region=req.region,
    )
    token = create_session(user["id"])
    return {
        "access_token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "language": user["language"],
            "level": user["level"],
            "region": user["region"],
        },
    }


@app.post("/api/auth/login")
def login(req: UserLoginRequest) -> dict:
    user = get_user_by_email(req.email)
    if not user or not verify_password(user, req.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    enforce_hyderabad_region(user["region"])
    token = create_session(user["id"])
    return {
        "access_token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "language": user["language"],
            "level": user["level"],
            "region": user["region"],
        },
    }


@app.post("/api/progress/event")
def add_event(req: ProgressEventRequest, user: dict = Depends(get_current_user)) -> dict:
    event = add_progress_event(
        user_id=user["id"],
        event_type=req.event_type,
        module_name=req.module_name,
        score=req.score,
        notes=req.notes,
    )
    return {"event": event}


@app.get("/api/progress/dashboard")
def progress_dashboard(user: dict = Depends(get_current_user)) -> dict:
    enforce_hyderabad_region(user["region"])
    events = list_progress_events(user["id"])
    completed = [e for e in events if e["event_type"] == "module_complete"]
    quiz_scores = [e["score"] for e in events if e["event_type"] == "quiz" and e["score"] is not None]
    avg_quiz = round(sum(quiz_scores) / len(quiz_scores), 2) if quiz_scores else None
    modules_seen = sorted(list({e["module_name"] for e in events}))
    return {
        "learner": {
            "name": user["name"],
            "email": user["email"],
            "language": user["language"],
            "level": user["level"],
            "region": user["region"],
        },
        "stats": {
            "total_events": len(events),
            "modules_completed": len(completed),
            "avg_quiz_score": avg_quiz,
            "modules_seen": modules_seen,
        },
        "recent_events": events[:20],
    }


@app.post("/api/schemes/search")
def search_schemes(req: SchemeQueryRequest) -> dict:
    enforce_supported_level(req.level)
    if not is_hyderabad_region(req.state) and not is_hyderabad_region(req.district or ""):
        raise HTTPException(status_code=403, detail="Scheme search is limited to Hyderabad in this edition")
    results = match_schemes("Telangana", "Hyderabad", req.level)
    return {"count": len(results), "schemes": results}


@app.post("/api/agent/text")
def text_agent(req: TextAgentRequest, user: dict = Depends(get_current_user)) -> dict:
    enforce_hyderabad_region(user["region"])
    enforce_hyderabad_region(req.learner.region)
    enforce_supported_level(req.learner.level)
    coach_req = CoachRequest(learner=req.learner, goal=req.text)
    result = coach.run(coach_req)
    add_progress_event(user["id"], "coach_session", "Text Agent Coaching", None, "text mode")
    return {
        "mode": "text",
        "input": req.text,
        "response": result.model_dump(),
        "tts": tts_hint(result.summary, req.language),
    }


@app.post("/api/agent/voice")
def voice_agent(req: VoiceAgentRequest, user: dict = Depends(get_current_user)) -> dict:
    enforce_hyderabad_region(user["region"])
    enforce_hyderabad_region(req.learner.region)
    enforce_supported_level(req.learner.level)
    normalized = normalize_transcript(req.transcript)
    coach_req = CoachRequest(learner=req.learner, goal=normalized)
    result = coach.run(coach_req)
    add_progress_event(user["id"], "coach_session", "Voice Agent Coaching", None, "voice mode")
    return {
        "mode": "voice",
        "transcript": normalized,
        "response": result.model_dump(),
        "tts": tts_hint(result.summary, req.language),
    }


@app.post("/api/events")
def get_events_api(req: EventsQueryRequest, user: dict = Depends(get_current_user)) -> dict:
    """Get hackathons, bizzathons, and ideathons for Hyderabad students."""
    enforce_hyderabad_region(user["region"])
    
    events = get_events(req.filter_type, req.filter_difficulty)
    featured = get_featured_events()
    
    return {
        "events": events,
        "featured_events": featured,
        "total_events": len(events),
        "filters": {
            "type": req.filter_type,
            "difficulty": req.filter_difficulty
        }
    }
