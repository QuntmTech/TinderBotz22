import { TONES, type Tone } from '../constants/tones'

export const LIMITS = {
  theirMessage: 2000,
  context: 2000,
  matchName: 80,
  notes: 4000,
} as const

export interface ValidationResult {
  valid: boolean
  error?: string
}

export function isValidTone(value: string): value is Tone {
  return (TONES as readonly string[]).includes(value)
}

export function validateReplyRequest(input: {
  theirMessage: string
  context: string
  tone: string
}): ValidationResult {
  if (!input.theirMessage || input.theirMessage.trim().length === 0) {
    return {
      valid: false,
      error: 'Paste the message you received so MatchPilot has something to reply to.',
    }
  }
  if (input.theirMessage.length > LIMITS.theirMessage) {
    return {
      valid: false,
      error: `That message is too long (max ${LIMITS.theirMessage} characters).`,
    }
  }
  if (input.context.length > LIMITS.context) {
    return { valid: false, error: `Context is too long (max ${LIMITS.context} characters).` }
  }
  if (!isValidTone(input.tone)) {
    return { valid: false, error: 'Pick a tone for your reply.' }
  }
  return { valid: true }
}

export function validateMatchInput(input: { name: string; age?: number | null }): ValidationResult {
  if (!input.name || input.name.trim().length === 0) {
    return { valid: false, error: 'A name (or nickname) is required.' }
  }
  if (input.name.length > LIMITS.matchName) {
    return { valid: false, error: `Name is too long (max ${LIMITS.matchName} characters).` }
  }
  if (input.age != null && (input.age < 18 || input.age > 120)) {
    return { valid: false, error: 'Age must be between 18 and 120.' }
  }
  return { valid: true }
}
