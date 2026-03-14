# Hyperlocal Finance Wealth Studio

Hyperlocal Finance Wealth Studio is a full-stack AI finance platform for students in Hyderabad, Telangana. It combines a FastAPI backend, a React TypeScript frontend, local scheme discovery, Yahoo Finance market data, progress tracking, and an OpenRouter-powered finance coach.

The product is designed as a hackathon MVP, but the codebase already follows a modular structure that can be extended into a production-grade student finance platform.

## Vision

Most personal finance products target salaried professionals, not students who are learning how to budget a stipend, use UPI safely, understand credit, or begin small investments. This project solves that gap by giving Hyderabad students localized, practical, and beginner-safe guidance.

The platform focuses on:

1. Hyderabad-first relevance
2. Student-friendly finance coaching
3. Structured AI guidance instead of generic chatbot replies
4. Beginner-safe market exploration
5. Progress visibility and habit building

## What The App Does

The app includes the following major user-facing capabilities:

1. Finance Coach
The user enters a learner profile and a financial goal. The backend combines specialist agent outputs and an LLM summary to generate a structured finance plan.

2. Voice and Text Agent
The user can ask finance questions in text or voice. The backend normalizes the request, runs the coaching flow, and returns a response plus browser TTS hints.

3. Schemes Discovery
The app matches Hyderabad and Telangana-relevant schemes based on level and region.

4. Market Tab
The user can fetch Yahoo Finance-based quotes and historical data for tickers such as NSE symbols, and run investment simulations.

5. Progress Dashboard
The app stores coaching sessions, module activity, and quiz-style events in SQLite, then presents a dashboard summary.

6. Events Tab
The app currently serves mock hackathon, bizzathon, and ideathon data for Hyderabad students. The structure is ready for replacement with realtime event providers.

## Product Positioning

This is not a trading platform and not a robo-advisor. It is an educational finance assistant. The output should help a student understand priorities, choices, tradeoffs, and next actions.

## Core Product Principles

1. Advice must be practical before it is clever.
2. Local context matters.
3. A beginner should be able to act on the answer immediately.
4. The assistant should sound polished and credible, but not overcomplicate simple financial fundamentals.
5. Safety matters more than aggressive return-seeking.

## Architecture Overview

```text
Frontend (React + TypeScript + Vite + MUI)
        |
        | HTTP / JSON
        v
Backend (FastAPI)
        |
        |---- OpenRouter API for AI responses
        |---- Yahoo Finance via yfinance for market data
        |---- SQLite for auth, sessions, and progress
        |---- Local JSON schemes dataset
        |---- Mock event dataset
```

## End-To-End Flow

### Finance Coach Flow

1. The frontend submits a learner profile and goal to `/api/coach`.
2. The backend orchestrator runs several specialist agents.
3. Local learning modules and relevant schemes are computed.
4. A system prompt is built from a prompt file plus live user context.
5. OpenRouter is called with system and user prompts.
6. The response is returned as a structured `CoachResponse`.
7. If the LLM provider fails, the app falls back to a safe offline summary so the tab still works.

### Market Flow

1. The frontend requests `/api/market/{ticker}`.
2. `YahooFinanceService` uses `yfinance` to fetch quote and historical data.
3. The backend returns normalized JSON for charting and display.

### Progress Flow

1. Authenticated user actions generate progress events.
2. Events are persisted to SQLite.
3. `/api/progress/dashboard` aggregates totals, modules, quiz scores, and recent activity.

## AI Prompt Strategy

The coach now uses a dedicated prompt file and a runtime system prompt builder.

### Prompt Goals

1. Use the user's goal as the primary question
2. Use the user's location as mandatory context
3. Sound like a high-end finance associate with a McKinsey-style level of structure
4. Stay practical, credible, and safety-aware
5. Avoid generic chatbot language

### How Prompting Works

The base prompt is stored in `app/prompts/coach_system_prompt.md`.

At runtime, the backend injects:

1. User question
2. User location
3. Age
4. Study level
5. Monthly income
6. Monthly expenses
7. Risk appetite
8. Preferred language

That means every coach response is driven by a real system prompt, not only a plain user prompt.

## Tech Stack

### Backend

1. Python 3.13
2. FastAPI
3. Pydantic v2
4. SQLite
5. Requests
6. yfinance
7. Uvicorn

### Frontend

1. React
2. TypeScript
3. Vite
4. Material UI
5. Axios
6. Framer Motion
7. React Query

## Repository Structure

```text
hyperlocal-finance-wealth-studio/
  app/
    agents/
      base.py
      credit_score_agent.py
      market_simulation_agent.py
      tax_helper_agent.py
      wealth_coach_agent.py
    data/
      schemes.json
    prompts/
      coach_system_prompt.md
    services/
      auth.py
      curriculum.py
      eligibility.py
      events_service.py
      fallback_schemes.py
      finance_calculators.py
      openrouter_client.py
      schemes.py
      speech_service.py
      storage.py
      yahoo_finance_service.py
    config.py
    main.py
    orchestrator.py
    schemas.py
    schemas_events.py
  frontend/
    src/
      api/
      components/
      theme/
      types/
      App.tsx
      main.tsx
  tests/
  requirements.txt
  README.md
  .env.example
```

## Important Backend Files

### `app/main.py`

This is the API entrypoint. It defines routes for:

1. Health
2. Auth register/login
3. Coach
4. Agent text
5. Agent voice
6. Schemes search
7. Market data
8. Simulation
9. Progress event logging
10. Dashboard
11. Events

### `app/orchestrator.py`

This file coordinates the specialist agents and the LLM response.

Responsibilities:

1. Runs wealth, credit, tax, and market specialist agents
2. Builds system prompt from prompt file plus live user context
3. Builds user prompt from agent outputs and relevant schemes
4. Calls OpenRouter
5. Falls back gracefully if the provider fails

### `app/services/openrouter_client.py`

This file is responsible for:

1. API key normalization
2. OpenRouter headers
3. Chat completions API call
4. Better 401 diagnostics

It now supports both common key formats:

1. `sk-or-v1-...`
2. `or-v1-...`

It also strips:

1. leading whitespace
2. surrounding quotes
3. accidental `Bearer ` prefix
4. accidental leading `-`

### `app/services/yahoo_finance_service.py`

This service powers the Market tab using `yfinance`.

Responsibilities:

1. Fetch current quote data
2. Fetch recent historical prices
3. Normalize the response for the frontend

### `app/services/storage.py`

This file manages SQLite persistence for:

1. users
2. sessions
3. progress events

### `app/services/events_service.py`

This currently serves mock event data. It can later be replaced with external APIs without needing to change the frontend contract.

## Important Frontend Files

### `frontend/src/App.tsx`

Main authenticated application shell with tab switching.

### `frontend/src/components/CoachTab.tsx`

Collects profile data, sends it to `/api/coach`, and renders:

1. coach summary
2. local tip
3. action plan
4. suggested tools

### `frontend/src/components/MarketTab.tsx`

Displays market quote/history output and simulation results.

### `frontend/src/components/EventsTab.tsx`

Shows the event cards and filters. Current data source is mock-backed by the backend.

### `frontend/src/api/financeApi.ts`

Typed API layer wrapping all backend endpoints.

## Current API Key Requirements

| Feature | Provider | API Key Required | Status |
|---|---|---|---|
| Finance Coach | OpenRouter | Yes | Active in backend config |
| Text Agent | OpenRouter | Yes | Uses same backend config |
| Voice Agent | OpenRouter | Yes | Uses same backend config |
| Market Tab | Yahoo via yfinance | No | Working |
| Schemes Tab | Local JSON | No | Working |
| Dashboard | SQLite | No | Working |
| Events Tab | Mock data | No | Working with mock data |

## Realtime Events Integration Notes

The Events tab is not yet connected to a live provider.

If you want realtime event scraping or discovery, you will need one or more external provider integrations such as:

1. Ticketmaster Discovery API
2. Eventbrite private token
3. Devpost or other platform-specific approved feeds
4. RapidAPI-backed event aggregators

There is no single universal API key for all hackathons and student competitions.

## Environment Variables

Create `.env` using `.env.example`.

Recommended values:

```env
APP_NAME="Hyperlocal Finance Wealth Studio"
APP_ENV="dev"
APP_HOST="127.0.0.1"
APP_PORT="9000"

OPENROUTER_API_KEY="<your-openrouter-key>"
OPENROUTER_MODEL="nvidia/nemotron-nano-12b-v2-vl:free"
OPENROUTER_BASE_URL="https://openrouter.ai/api/v1"
APP_URL="http://localhost:9000"
```

## Setup Instructions

### Backend Setup

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

### Frontend Setup

```bash
cd frontend
npm install
npm run build
cd ..
```

### Run The App

```bash
python -m uvicorn app.main:app --host 0.0.0.0 --port 9000
```

Open the app at:

`http://localhost:9000`

### Development Mode

Backend:

```bash
python -m uvicorn app.main:app --reload --port 9000
```

Frontend:

```bash
cd frontend
npm run dev
```

## API Reference

### Health

`GET /api/health`

Returns app status and metadata.

### Authentication

`POST /api/auth/register`

Creates a user.

`POST /api/auth/login`

Logs in a user and returns a bearer token.

### Coach

`POST /api/coach`

Input: learner profile + goal

Output: summary, local tip, action plan, suggested tools, disclaimer

### Text Agent

`POST /api/agent/text`

Authenticated endpoint for text-based coaching.

### Voice Agent

`POST /api/agent/voice`

Authenticated endpoint for transcript-based coaching.

### Schemes

`POST /api/schemes/search`

Returns locally matched schemes for Hyderabad/Telangana student contexts.

### Market

`GET /api/market/{ticker}`

Returns quote and historical data.

### Simulation

`POST /api/simulate`

Returns future value estimates for lumpsum and SIP scenarios.

### Progress

`POST /api/progress/event`

Stores a progress event.

`GET /api/progress/dashboard`

Returns dashboard aggregates and recent events.

### Events

`POST /api/events`

Returns student event data with filters. Current implementation uses mock data.

## Security Model

The app includes:

1. SHA-256 password hashing
2. session tokens using secure random generation
3. protected endpoints for user-specific data
4. server-side level and Hyderabad-region validation
5. Pydantic request validation

## Known Limitations

1. Events data is not yet realtime.
2. The LLM output quality depends on OpenRouter account status and model availability.
3. Market data depends on Yahoo Finance availability and symbol correctness.
4. The current SQLite setup is fine for MVP scale but not ideal for multi-instance deployment.
5. Frontend and backend error handling can be expanded further for production use.

## Troubleshooting

### Coach returns 401

Check:

1. the OpenRouter key is active
2. the key is stored raw in `.env`
3. the model is available to your account
4. the backend has been restarted after env changes

Accepted key formats commonly include:

1. `sk-or-v1-...`
2. `or-v1-...`

### Coach returns fallback summary instead of premium AI output

That means the backend intentionally failed over to its safe offline summary. This protects the UI from breaking when the provider fails.

### Market tab fails

Check:

1. `yfinance` is installed in the active Python environment
2. the ticker symbol is valid
3. the server has internet access

### Port 9000 is busy

Stop the existing process using port 9000, then restart Uvicorn.

## Testing

Run tests with:

```bash
pytest -q
```

## Why This Project Stands Out

1. It uses AI for educational guidance, not only chat.
2. It is localized for Hyderabad students instead of generic Indian finance advice.
3. It mixes coaching, schemes, markets, and progress tracking in one workflow.
4. It is modular enough to keep growing after the hackathon.

## Recommended Next Upgrades

1. Replace mock events with one realtime provider
2. Add richer charts to the Market tab
3. Add better session analytics and curriculum completion logic
4. Add admin-side scheme ingestion and event moderation
5. Add model routing and retry logic for OpenRouter

## Summary

Hyperlocal Finance Wealth Studio is a complete student-focused finance assistant that combines local context, structured AI guidance, secure auth, market data, and progress tracking in one cohesive product. The backend is now configured to use a live OpenRouter key, the coach uses a stronger location-aware system prompt, and this README serves as a full single-file explanation of the project.
