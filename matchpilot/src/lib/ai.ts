import { supabase, isSupabaseConfigured } from './supabase'
import { generateMockReply } from './mockAi'
import { preCheckContent } from './safety'
import { validateReplyRequest } from './validators'
import { getUsageSummary, incrementLocalUsage } from './db'
import type { ReplyResult } from '../types'
import type { Tone } from '../constants/tones'

// Use the deterministic mock when there is no backend, or when explicitly
// requested via env. The AI provider is NEVER called from the browser — the
// real path goes through the `generate-ai-response` Supabase Edge Function,
// which holds the provider key as a server-side secret.
const USE_MOCK = !isSupabaseConfigured || import.meta.env.VITE_USE_MOCK_AI === 'true'

export type GenerateReplyOutcome =
  | { ok: true; result: ReplyResult }
  | { ok: false; kind: 'blocked' | 'rate_limited' | 'invalid' | 'error'; message: string }

export interface GenerateReplyParams {
  theirMessage: string
  context: string
  tone: Tone
  userId: string
}

export async function generateReply(params: GenerateReplyParams): Promise<GenerateReplyOutcome> {
  // 1. Validate input before doing anything else.
  const validation = validateReplyRequest(params)
  if (!validation.valid) return { ok: false, kind: 'invalid', message: validation.error! }

  // 2. Safety pre-check (the server repeats this — never trust the client alone).
  const safety = preCheckContent(`${params.theirMessage}\n${params.context}`)
  if (!safety.allowed) return { ok: false, kind: 'blocked', message: safety.reason! }

  // 3a. Mock / demo path.
  if (USE_MOCK) {
    const usage = await getUsageSummary(params.userId)
    if (usage.used >= usage.limit) {
      return {
        ok: false,
        kind: 'rate_limited',
        message: `You've used your ${usage.limit} free AI generations for this month. Upgrade to keep generating replies.`,
      }
    }
    const result = await generateMockReply({
      theirMessage: params.theirMessage,
      context: params.context,
      tone: params.tone,
      flags: safety.flags,
    })
    await incrementLocalUsage(params.userId)
    return { ok: true, result }
  }

  // 3b. Real server path via Edge Function.
  try {
    const { data, error } = await supabase!.functions.invoke('generate-ai-response', {
      body: {
        suggestion_type: 'conversation_reply',
        their_message: params.theirMessage,
        context: params.context,
        tone: params.tone,
      },
    })
    if (error) {
      return {
        ok: false,
        kind: 'error',
        message: "Couldn't generate a reply right now. Try again in a few seconds.",
      }
    }
    if (data && data.ok === false) {
      return {
        ok: false,
        kind: (data.kind as 'blocked' | 'rate_limited' | 'invalid' | 'error') ?? 'error',
        message: data.message ?? 'Something went wrong.',
      }
    }
    return { ok: true, result: data.result as ReplyResult }
  } catch {
    return {
      ok: false,
      kind: 'error',
      message: "Couldn't generate a reply right now. Try again in a few seconds.",
    }
  }
}
