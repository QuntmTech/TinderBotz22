import { supabase, isSupabaseConfigured } from './supabase'
import type { Match, MatchInput, AiSuggestion, ReplyResult, UsageSummary } from '../types'
import type { Tone } from '../constants/tones'

// Data access layer. Uses Supabase (with RLS) when configured; otherwise falls
// back to localStorage so the whole app is runnable with no backend.

export const FREE_LIMIT = 10

const LS = {
  matches: 'matchpilot:matches',
  suggestions: 'matchpilot:suggestions',
  usage: (month: string) => `matchpilot:usage:${month}`,
}

function monthKey(date = new Date()): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeLS<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or unavailable — non-fatal in demo mode */
  }
}

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `id_${Date.now()}_${Math.random().toString(36).slice(2)}`
}

// ---- Matches ---------------------------------------------------------------

export async function listMatches(userId: string): Promise<Match[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .order('updated_at', { ascending: false })
    if (error) throw error
    return (data ?? []) as Match[]
  }
  return readLS<Match[]>(LS.matches, [])
    .filter((m) => m.user_id === userId)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
}

export async function createMatch(userId: string, input: MatchInput): Promise<Match> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('matches')
      .insert({
        user_id: userId,
        name: input.name,
        age: input.age ?? null,
        app_name: input.app_name ?? null,
        stage: input.stage ?? 'new_match',
        notes: input.notes ?? null,
      })
      .select()
      .single()
    if (error) throw error
    return data as Match
  }
  const now = new Date().toISOString()
  const match: Match = {
    id: newId(),
    user_id: userId,
    name: input.name,
    age: input.age ?? null,
    app_name: input.app_name ?? null,
    stage: input.stage ?? 'new_match',
    notes: input.notes ?? null,
    last_message_at: null,
    created_at: now,
    updated_at: now,
  }
  const all = readLS<Match[]>(LS.matches, [])
  all.push(match)
  writeLS(LS.matches, all)
  return match
}

export async function updateMatch(
  userId: string,
  id: string,
  patch: Partial<MatchInput>,
): Promise<Match> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('matches')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data as Match
  }
  const all = readLS<Match[]>(LS.matches, [])
  const idx = all.findIndex((m) => m.id === id && m.user_id === userId)
  if (idx === -1) throw new Error('Match not found')
  all[idx] = { ...all[idx], ...patch, updated_at: new Date().toISOString() } as Match
  writeLS(LS.matches, all)
  return all[idx]
}

export function updateMatchStage(userId: string, id: string, stage: Match['stage']): Promise<Match> {
  return updateMatch(userId, id, { stage })
}

export async function deleteMatch(userId: string, id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('matches').delete().eq('id', id)
    if (error) throw error
    return
  }
  const all = readLS<Match[]>(LS.matches, []).filter((m) => !(m.id === id && m.user_id === userId))
  writeLS(LS.matches, all)
}

// ---- Saved AI suggestions (only written when the user clicks "Save") -------

export async function saveSuggestion(
  userId: string,
  payload: {
    matchId: string | null
    suggestionType: string
    inputText: string
    output: ReplyResult
    tone: Tone | null
  },
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('ai_suggestions').insert({
      user_id: userId,
      match_id: payload.matchId,
      suggestion_type: payload.suggestionType,
      input_text: payload.inputText,
      output_text: JSON.stringify(payload.output),
      tone: payload.tone,
      is_saved: true,
    })
    if (error) throw error
    return
  }
  const all = readLS<AiSuggestion[]>(LS.suggestions, [])
  all.push({
    id: newId(),
    user_id: userId,
    match_id: payload.matchId,
    suggestion_type: payload.suggestionType,
    input_text: payload.inputText,
    output: payload.output,
    tone: payload.tone,
    created_at: new Date().toISOString(),
  })
  writeLS(LS.suggestions, all)
}

export async function listSuggestionsForMatch(
  userId: string,
  matchId: string,
): Promise<AiSuggestion[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('ai_suggestions')
      .select('*')
      .eq('match_id', matchId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return (data ?? []).map((row: Record<string, unknown>) => ({
      id: row.id as string,
      user_id: row.user_id as string,
      match_id: (row.match_id as string | null) ?? null,
      suggestion_type: row.suggestion_type as string,
      input_text: row.input_text as string,
      output: safeParse(row.output_text as string),
      tone: (row.tone as Tone | null) ?? null,
      created_at: row.created_at as string,
    }))
  }
  return readLS<AiSuggestion[]>(LS.suggestions, [])
    .filter((s) => s.user_id === userId && s.match_id === matchId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
}

function safeParse(text: string): ReplyResult {
  try {
    return JSON.parse(text) as ReplyResult
  } catch {
    return {
      best_reply: text,
      safe_reply: '',
      bold_reply: '',
      why_it_works: '',
      tone_notes: '',
      risk_flags: [],
    }
  }
}

// ---- Usage metering --------------------------------------------------------

export async function getUsageSummary(userId: string): Promise<UsageSummary> {
  if (isSupabaseConfigured && supabase) {
    const start = new Date()
    start.setUTCDate(1)
    start.setUTCHours(0, 0, 0, 0)
    const { count, error } = await supabase
      .from('ai_usage')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', start.toISOString())
    if (error) throw error
    return { used: count ?? 0, limit: FREE_LIMIT, plan: 'free' }
  }
  void userId
  return { used: readLS<number>(LS.usage(monthKey()), 0), limit: FREE_LIMIT, plan: 'free' }
}

/** Demo-mode only: the server-side Edge Function records usage in real mode. */
export async function incrementLocalUsage(userId: string): Promise<void> {
  void userId
  const key = LS.usage(monthKey())
  writeLS(key, readLS<number>(key, 0) + 1)
}
