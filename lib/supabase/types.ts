export type QualificationStatus = 'hot' | 'warm' | 'cold' | 'incomplete';

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface Organization {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  website_url?: string | null;
  notification_email?: string | null;
  cal_api_key?: string | null;
  knowledge_base: string;
  cal_event_type_id: string | null;
  vapi_assistant_id: string | null;
  created_at: string;
}

export interface Lead {
  id: string;
  org_id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  budget: string | null;
  need: string | null;
  timeline: string | null;
  qualification_status: QualificationStatus;
  meeting_booked_at: string | null;
  created_at: string;
}

export interface TranscriptEntry {
  role: 'user' | 'assistant' | 'system' | 'tool_calls' | 'tool_call_result';
  message?: string;
  time?: number;
  secondsFromStart?: number;
  [key: string]: unknown;
}

export interface Call {
  id: string;
  org_id: string;
  lead_id: string | null;
  vapi_call_id: string;
  duration_sec: number;
  transcript: TranscriptEntry[];
  summary: string | null;
  recording_url: string | null;
  ended_reason: string | null;
  created_at: string;
}
