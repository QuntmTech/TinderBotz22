// Single source of truth for match pipeline stages.
// Never hard-code these strings elsewhere — import from here.

export const MATCH_STAGES = [
  'new_match',
  'active_chat',
  'date_suggested',
  'date_planned',
  'ghosted',
  'archived',
] as const

export type MatchStage = (typeof MATCH_STAGES)[number]

export const MATCH_STAGE_META: Record<
  MatchStage,
  { label: string; description: string; badge: string; dot: string }
> = {
  new_match: {
    label: 'New Match',
    description: 'Just matched — no real conversation yet.',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    dot: 'bg-sky-400',
  },
  active_chat: {
    label: 'Active Chat',
    description: 'A conversation is going.',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-400',
  },
  date_suggested: {
    label: 'Date Suggested',
    description: 'You floated the idea of meeting.',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-400',
  },
  date_planned: {
    label: 'Date Planned',
    description: 'Time and place are set.',
    badge: 'bg-brand-50 text-brand-700 border-brand-200',
    dot: 'bg-brand-400',
  },
  ghosted: {
    label: 'Ghosted',
    description: 'Conversation went quiet.',
    badge: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  },
  archived: {
    label: 'Archived',
    description: 'Filed away.',
    badge: 'bg-slate-100 text-slate-500 border-slate-200',
    dot: 'bg-slate-300',
  },
}
