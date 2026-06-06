import type { ReplyResult } from '../types'
import type { Tone } from '../constants/tones'

// Deterministic, offline stand-in for the real AI so the UI works with zero
// backend or API keys. Swapped for the server-side Edge Function by lib/ai.ts
// once Supabase + a provider key are configured.

const FLAVOR: Record<Tone, { best: string; safe: string; bold: string; note: string }> = {
  funny: {
    best: "Okay that made me laugh out loud — you've set a dangerously high bar for your second message. What's the story there?",
    safe: 'Ha, well played. So what got you into that?',
    bold: "I'm choosing to believe that was rehearsed. Prove me wrong over a drink?",
    note: 'Light and playful. The callback keeps it warm, not snarky.',
  },
  flirty: {
    best: "I'll admit it — that one got a smile out of me. You're trouble, aren't you?",
    safe: 'You have my attention. Tell me more.',
    bold: "If you're this fun over text I'm a little worried about meeting you in person. Friday?",
    note: 'Warm and interested without being over the top.',
  },
  direct: {
    best: "I like how you put that. I'm enjoying this — want to grab a coffee this week?",
    safe: 'Good answer. What does your week look like?',
    bold: "Let's skip the small talk — drinks Thursday?",
    note: 'Clear and confident. A direct ask gives them an easy yes/no.',
  },
  chill: {
    best: 'Haha nice. Honestly same. What else are you into when you actually have a free weekend?',
    safe: "That's pretty cool. What's keeping you busy lately?",
    bold: 'We should just hang out and compare notes. Coffee sometime?',
    note: 'Relaxed, low-pressure energy.',
  },
  warm: {
    best: "That's genuinely lovely — I can tell it means a lot to you. What first got you into it?",
    safe: 'I really like that. Thanks for sharing it.',
    bold: "You're easy to talk to. I'd love to keep this going over coffee — free this weekend?",
    note: 'Kind and sincere. Shows you actually read what they said.',
  },
  confident: {
    best: "Good taste. I'm enjoying this more than I expected — what's something you're great at that I'd never guess?",
    safe: 'Solid. So what are you into outside of all this?',
    bold: "I'm rarely wrong about these things, and I think we'd get along in person. Drinks this week?",
    note: 'Self-assured but still curious about them.',
  },
  respectful: {
    best: 'I really appreciate you sharing that. What drew you to it in the first place?',
    safe: 'Thank you for that — it says a lot about you. How did it start?',
    bold: "I've enjoyed talking with you. If you're comfortable, I'd love to continue over coffee.",
    note: 'Considerate and unhurried; leaves them room to set the pace.',
  },
}

export async function generateMockReply(params: {
  theirMessage: string
  context: string
  tone: Tone
  flags?: string[]
}): Promise<ReplyResult> {
  // Simulate network/model latency so loading states are exercised.
  await new Promise((resolve) => setTimeout(resolve, 600))

  const f = FLAVOR[params.tone]
  const snippet = params.theirMessage.trim().replace(/\s+/g, ' ').slice(0, 60)

  return {
    best_reply: f.best,
    safe_reply: f.safe,
    bold_reply: f.bold,
    why_it_works:
      `It responds to "${snippet}${snippet.length === 60 ? '…' : ''}" instead of ignoring it, ` +
      `keeps a ${params.tone} tone, and ends with an easy opening for them to reply.`,
    tone_notes: f.note,
    risk_flags: params.flags ?? [],
  }
}
