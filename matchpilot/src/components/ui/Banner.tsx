import type { ReactNode } from 'react'

type Tone = 'info' | 'warning' | 'privacy' | 'danger'

const TONE: Record<Tone, string> = {
  info: 'bg-sky-50 text-sky-800 border-sky-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  privacy: 'bg-violet-50 text-violet-800 border-violet-200',
  danger: 'bg-rose-50 text-rose-800 border-rose-200',
}

export function Banner({ tone = 'info', children }: { tone?: Tone; children: ReactNode }) {
  return <div className={`rounded-xl border px-3 py-2 text-sm ${TONE[tone]}`}>{children}</div>
}
