import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMatches } from '../hooks/useMatches'
import { useAuth } from '../hooks/useAuth'
import { listSuggestionsForMatch } from '../lib/db'
import type { AiSuggestion } from '../types'
import { MATCH_STAGE_META } from '../constants/matchStages'
import { Badge } from '../components/ui/Badge'
import { Spinner } from '../components/ui/Spinner'
import { CopyButton } from '../components/ui/CopyButton'
import { Banner } from '../components/ui/Banner'

export default function MatchDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { matches, loading } = useMatches()
  const match = matches.find((m) => m.id === id)
  const [suggestions, setSuggestions] = useState<AiSuggestion[] | null>(null)

  useEffect(() => {
    if (!user || !id) return
    void listSuggestionsForMatch(user.id, id).then(setSuggestions)
  }, [user, id])

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Spinner className="h-6 w-6" />
      </div>
    )
  }

  if (!match) {
    return (
      <div className="space-y-3">
        <p className="text-slate-600">That match couldn't be found.</p>
        <Link to="/matches" className="text-brand-600 hover:underline">
          ← Back to matches
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Link to="/matches" className="text-sm text-slate-500 hover:text-brand-600">
        ← Back to matches
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">
            {match.name}
            {match.age != null && <span className="font-normal text-slate-400"> · {match.age}</span>}
          </h1>
          <div className="mt-2 flex items-center gap-2">
            <Badge className={MATCH_STAGE_META[match.stage].badge}>
              {MATCH_STAGE_META[match.stage].label}
            </Badge>
            {match.app_name && <span className="text-sm text-slate-400">{match.app_name}</span>}
          </div>
        </div>
        <Link to="/assistant" className="btn btn-primary">
          Draft a reply
        </Link>
      </div>

      {match.notes && (
        <div className="card p-4">
          <h2 className="mb-1 text-sm font-semibold text-slate-700">Notes</h2>
          <p className="whitespace-pre-wrap text-sm text-slate-600">{match.notes}</p>
        </div>
      )}

      <div>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Saved replies
        </h2>
        <Banner tone="privacy">
          Saved replies are private to your account. Deleting this match removes everything saved
          with it.
        </Banner>
        <div className="mt-3 space-y-3">
          {suggestions == null ? (
            <div className="flex justify-center py-6">
              <Spinner className="h-5 w-5" />
            </div>
          ) : suggestions.length === 0 ? (
            <div className="card p-4 text-sm text-slate-500">
              Nothing saved yet. When you generate a reply in the Conversation Assistant, choose
              “Save to match” to keep it here.
            </div>
          ) : (
            suggestions.map((s) => (
              <div key={s.id} className="card p-4">
                <p className="mb-1 text-xs text-slate-400">
                  {new Date(s.created_at).toLocaleString()}
                  {s.tone ? ` · ${s.tone}` : ''}
                </p>
                <p className="whitespace-pre-wrap text-sm text-slate-700">{s.output.best_reply}</p>
                <div className="mt-2">
                  <CopyButton text={s.output.best_reply} className="!px-2.5 !py-1 text-xs" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
