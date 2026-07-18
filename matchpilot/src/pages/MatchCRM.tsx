import { useState } from 'react'
import { useMatches } from '../hooks/useMatches'
import { MATCH_STAGES, MATCH_STAGE_META } from '../constants/matchStages'
import type { Match, MatchInput } from '../types'
import { MatchCard } from '../components/matches/MatchCard'
import { MatchForm } from '../components/matches/MatchForm'
import { Modal } from '../components/ui/Modal'
import { EmptyState } from '../components/ui/EmptyState'
import { Spinner } from '../components/ui/Spinner'
import { Button } from '../components/ui/Button'
import { Banner } from '../components/ui/Banner'

export default function MatchCRM() {
  const { matches, loading, error, add, edit, setStage, remove } = useMatches()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Match | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function openNew() {
    setEditing(null)
    setShowForm(true)
  }
  function openEdit(match: Match) {
    setEditing(match)
    setShowForm(true)
  }
  function close() {
    setShowForm(false)
    setEditing(null)
  }

  async function handleSubmit(input: MatchInput) {
    setSubmitting(true)
    try {
      if (editing) await edit(editing.id, input)
      else await add(input)
      close()
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(match: Match) {
    if (window.confirm(`Delete ${match.name}? This can't be undone.`)) {
      await remove(match.id)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Matches</h1>
          <p className="text-sm text-slate-500">
            Your dating pipeline. Everything here is entered by you.
          </p>
        </div>
        <Button onClick={openNew}>+ Add match</Button>
      </div>

      {error && <Banner tone="danger">{error}</Banner>}

      {loading ? (
        <div className="flex justify-center py-10">
          <Spinner className="h-6 w-6" />
        </div>
      ) : matches.length === 0 ? (
        <EmptyState
          icon="✦"
          title="Your dating pipeline is empty"
          description="Add a match manually to track notes, messages, and next steps."
          action={<Button onClick={openNew}>Add your first match</Button>}
        />
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {MATCH_STAGES.map((stage) => {
            const items = matches.filter((m) => m.stage === stage)
            return (
              <div key={stage} className="w-72 shrink-0">
                <div className="mb-2 flex items-center gap-2 px-1">
                  <span className={`h-2 w-2 rounded-full ${MATCH_STAGE_META[stage].dot}`} />
                  <h3 className="text-sm font-semibold text-slate-700">
                    {MATCH_STAGE_META[stage].label}
                  </h3>
                  <span className="text-xs text-slate-400">{items.length}</span>
                </div>
                <div className="space-y-3">
                  {items.map((match) => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      onStageChange={(s) => void setStage(match.id, s)}
                      onEdit={() => openEdit(match)}
                      onDelete={() => void handleDelete(match)}
                    />
                  ))}
                  {items.length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-200 px-3 py-6 text-center text-xs text-slate-400">
                      Nothing here yet
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={showForm} title={editing ? 'Edit match' : 'Add match'} onClose={close}>
        <MatchForm
          initial={editing ?? undefined}
          submitLabel={editing ? 'Save changes' : 'Add match'}
          submitting={submitting}
          onSubmit={handleSubmit}
          onCancel={close}
        />
      </Modal>
    </div>
  )
}
