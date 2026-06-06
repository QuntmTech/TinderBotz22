import type { MatchStage } from '../constants/matchStages'
import type { Tone } from '../constants/tones'

export type { MatchStage } from '../constants/matchStages'
export type { Tone } from '../constants/tones'

export interface Match {
  id: string
  user_id: string
  name: string
  age: number | null
  app_name: string | null
  stage: MatchStage
  notes: string | null
  last_message_at: string | null
  created_at: string
  updated_at: string
}

/** Fields a user can set when creating or editing a match. */
export interface MatchInput {
  name: string
  age?: number | null
  app_name?: string | null
  stage?: MatchStage
  notes?: string | null
}

/** Structured Conversation Assistant output — never loose paragraphs. */
export interface ReplyResult {
  best_reply: string
  safe_reply: string
  bold_reply: string
  why_it_works: string
  tone_notes: string
  risk_flags: string[]
}

export interface AiSuggestion {
  id: string
  user_id: string
  match_id: string | null
  suggestion_type: string
  input_text: string
  output: ReplyResult
  tone: Tone | null
  created_at: string
}

export interface UsageSummary {
  used: number
  limit: number
  plan: string
}
