import api from "./client";
import type {
  AgentResponse,
  AuthResponse,
  CoachResponse,
  DashboardResponse,
  LearnerLevel,
  LearnerProfile,
  MarketResponse,
  SchemesResponse,
  SimulateResponse,
  EventsResponse,
} from "../types/api";

export async function register(payload: {
  name: string;
  email: string;
  password: string;
  language: string;
  level: LearnerLevel;
  region: string;
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/register", payload);
  return data;
}

export async function login(payload: { email: string; password: string }): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/login", payload);
  return data;
}

export async function getDashboard(): Promise<DashboardResponse> {
  const { data } = await api.get<DashboardResponse>("/progress/dashboard");
  return data;
}

export async function coach(payload: { learner: LearnerProfile; goal: string }): Promise<CoachResponse> {
  const { data } = await api.post<CoachResponse>("/coach", payload);
  return data;
}

export async function runTextAgent(payload: {
  text: string;
  language: string;
  learner: LearnerProfile;
}): Promise<AgentResponse> {
  const { data } = await api.post<AgentResponse>("/agent/text", payload);
  return data;
}

export async function runVoiceAgent(payload: {
  transcript: string;
  language: string;
  learner: LearnerProfile;
}): Promise<AgentResponse> {
  const { data } = await api.post<AgentResponse>("/agent/voice", payload);
  return data;
}

export async function searchSchemes(payload: {
  state: string;
  district: string;
  level: LearnerLevel;
}): Promise<SchemesResponse> {
  const { data } = await api.post<SchemesResponse>("/schemes/search", payload);
  return data;
}

export async function market(ticker: string): Promise<MarketResponse> {
  const { data } = await api.get<MarketResponse>(`/market/${encodeURIComponent(ticker)}`);
  return data;
}

export async function simulate(payload: {
  ticker: string;
  amount_inr: number;
  horizon_years: number;
  expected_cagr: number;
}): Promise<SimulateResponse> {
  const { data } = await api.post<SimulateResponse>("/simulate", payload);
  return data;
}

export async function getEvents(payload: {
  filter_type?: string;
  filter_difficulty?: string;
}): Promise<EventsResponse> {
  const { data } = await api.post<EventsResponse>("/events", payload);
  return data;
}
