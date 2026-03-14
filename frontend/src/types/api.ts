export type LearnerLevel = "class_11_12" | "undergraduate" | "graduate";
export type LanguageCode = "en" | "hi" | "te" | "ta" | "kn" | "bn";
export type RiskAppetite = "low" | "medium" | "high";

export interface LearnerProfile {
  name: string;
  age: number;
  level: LearnerLevel;
  language: LanguageCode;
  region: string;
  monthly_income: number;
  monthly_expenses: number;
  risk_appetite: RiskAppetite;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  language: LanguageCode;
  level: LearnerLevel;
  region: string;
}

export interface AuthResponse {
  access_token: string;
  user: AuthUser;
}

export interface CoachResponse {
  summary: string;
  local_language_tip: string;
  action_plan: string[];
  suggested_tools: string[];
  disclaimer: string;
}

export interface AgentResponse {
  mode: "text" | "voice";
  input?: string;
  transcript?: string;
  response: CoachResponse;
  tts: string;
}

export interface SchemeEntry {
  state: string;
  district: string;
  audience_levels: string[];
  scheme_name: string;
  benefit: string;
  eligibility: string;
  language_support: string[];
}

export interface SchemesResponse {
  count: number;
  schemes: SchemeEntry[];
}

export interface MarketResponse {
  quote: Record<string, unknown>;
  history: Record<string, unknown>[];
}

export interface SimulateResponse {
  ticker: string;
  lumpsum_future_value_inr: number;
  monthly_sip_inr: number;
  sip_future_value_inr: number;
}

export interface ProgressEvent {
  id: number;
  event_type: string;
  module_name: string;
  score: number | null;
  notes: string | null;
  created_at: string;
}

export interface DashboardResponse {
  learner: AuthUser;
  stats: {
    total_events: number;
    modules_completed: number;
    avg_quiz_score: number | null;
    modules_seen: string[];
  };
  recent_events: ProgressEvent[];
}

export interface Event {
  id: string;
  title: string;
  type: "hackathon" | "bizzathon" | "ideathon";
  description: string;
  date: string;
  location: string;
  mode: "online" | "offline" | "hybrid";
  prize_pool: string;
  team_size: string;
  registration_deadline: string;
  website: string;
  tags: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
  is_featured: boolean;
}

export interface EventsResponse {
  events: Event[];
  featured_events: Event[];
  total_events: number;
  filters: {
    type: string;
    difficulty: string;
  };
}
