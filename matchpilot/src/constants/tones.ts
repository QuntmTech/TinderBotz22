// Single source of truth for reply tones.

export const TONES = [
  'funny',
  'flirty',
  'direct',
  'chill',
  'warm',
  'confident',
  'respectful',
] as const

export type Tone = (typeof TONES)[number]

export const TONE_LABELS: Record<Tone, string> = {
  funny: 'Funny',
  flirty: 'Flirty',
  direct: 'Direct',
  chill: 'Chill',
  warm: 'Warm',
  confident: 'Confident',
  respectful: 'Respectful',
}

export const DEFAULT_TONE: Tone = 'warm'
