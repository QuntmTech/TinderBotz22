import { Link } from 'react-router-dom'
import type { Match, MatchStage } from '../../types'
import { MATCH_STAGES, MATCH_STAGE_META } from '../../constants/matchStages'

export function MatchCard({
  match,
  onStageChange,
  onEdit,
  onDelete,
}: {
  match: Match
  onStageChange: (stage: MatchStage) => void
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            to={`/matches/${match.id}`}
            className="block truncate font-semibold text-slate-800 hover:text-brand-600"
          >
            {match.name}
            {match.age != null && <span className="font-normal text-slate-400"> · {match.age}</span>}
          </Link>
          {match.app_name && <p className="text-xs text-slate-400">{match.app_name}</p>}
        </div>
      </div>

      {match.notes && <p className="mt-2 line-clamp-2 text-sm text-slate-500">{match.notes}</p>}

      <div className="mt-3">
        <label className="sr-only" htmlFor={`stage-${match.id}`}>
          Stage
        </label>
        <select
          id={`stage-${match.id}`}
          className={`w-full rounded-lg border px-2 py-1 text-xs font-medium ${MATCH_STAGE_META[match.stage].badge}`}
          value={match.stage}
          onChange={(e) => onStageChange(e.target.value as MatchStage)}
        >
          {MATCH_STAGES.map((s) => (
            <option key={s} value={s}>
              {MATCH_STAGE_META[s].label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs">
        <button onClick={onEdit} className="text-slate-500 hover:text-brand-600">
          Edit
        </button>
        <span className="text-slate-200">|</span>
        <button onClick={onDelete} className="text-slate-500 hover:text-rose-600">
          Delete
        </button>
        <Link to={`/matches/${match.id}`} className="ml-auto text-brand-600 hover:underline">
          Open →
        </Link>
      </div>
    </div>
  )
}
