import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMatches } from '../hooks/useMatches'
import { useAuth } from '../hooks/useAuth'
import { getUsageSummary } from '../lib/db'
import { MATCH_STAGES, MATCH_STAGE_META } from '../constants/matchStages'
import { EmptyState } from '../components/ui/EmptyState'
import { Spinner } from '../components/ui/Spinner'

const ACTIVE_STAGES = ['new_match', 'active_chat', 'date_suggested', 'date_planned']
const DATE_STAGES = ['date_suggested', 'date_planned']

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-800">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
    </div>
  )
}

function QuickAction({
  to,
  title,
  description,
  primary,
}: {
  to: string
  title: string
  description: string
  primary?: boolean
}) {
  return (
    <Link
      to={to}
      className={`card flex flex-col p-4 transition hover:shadow-md ${
        primary ? 'ring-1 ring-brand-200' : ''
      }`}
    >
      <span className="font-medium text-slate-800">{title}</span>
      <span className="mt-1 text-sm text-slate-500">{description}</span>
    </Link>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { matches, loading } = useMatches()
  const [repliesThisMonth, setRepliesThisMonth] = useState<number | null>(null)

  useEffect(() => {
    if (!user) return
    void getUsageSummary(user.id).then((u) => setRepliesThisMonth(u.used))
  }, [user, matches.length])

  const activeCount = matches.filter((m) => ACTIVE_STAGES.includes(m.stage)).length
  const dateCount = matches.filter((m) => DATE_STAGES.includes(m.stage)).length
  const stageCounts = MATCH_STAGES.map((s) => ({
    stage: s,
    count: matches.filter((m) => m.stage === s).length,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500">Your dating command center.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Profile score" value="—" hint="Optimizer coming soon" />
        <StatCard label="Active matches" value={String(activeCount)} />
        <StatCard
          label="Replies generated"
          value={repliesThisMonth == null ? '—' : String(repliesThisMonth)}
          hint="This month"
        />
        <StatCard label="Date opportunities" value={String(dateCount)} />
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Quick actions
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <QuickAction
            to="/assistant"
            title="Generate a reply"
            description="Paste a message, get 3 options."
            primary
          />
          <QuickAction to="/matches" title="Add a new match" description="Track someone new." />
          <QuickAction
            to="/bio-generator"
            title="Improve my bio"
            description="Coming soon."
          />
          <QuickAction to="/photo-review" title="Review my photos" description="Coming soon." />
        </div>
      </div>

      {/* Match pipeline */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Match pipeline
        </h2>
        {loading ? (
          <div className="flex justify-center py-8">
            <Spinner className="h-6 w-6" />
          </div>
        ) : matches.length === 0 ? (
          <EmptyState
            icon="✦"
            title="No matches tracked yet"
            description="Add your first match to start organizing conversations and generating better replies."
            action={
              <Link to="/matches" className="btn btn-primary">
                Add your first match
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {stageCounts.map(({ stage, count }) => (
              <Link
                key={stage}
                to="/matches"
                className="card flex flex-col items-start gap-1 p-3 transition hover:shadow-md"
              >
                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className={`h-2 w-2 rounded-full ${MATCH_STAGE_META[stage].dot}`} />
                  {MATCH_STAGE_META[stage].label}
                </span>
                <span className="text-xl font-semibold text-slate-800">{count}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Recent AI suggestions */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Recent AI suggestions
        </h2>
        <div className="card p-4 text-sm text-slate-500">
          Replies you save to a match will show up here. Generate one in the{' '}
          <Link to="/assistant" className="font-medium text-brand-600 hover:underline">
            Conversation Assistant
          </Link>
          .
        </div>
      </div>
    </div>
  )
}
