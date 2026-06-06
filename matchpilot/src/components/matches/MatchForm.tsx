import { useState, type FormEvent } from 'react'
import type { MatchInput, MatchStage } from '../../types'
import { MATCH_STAGES, MATCH_STAGE_META } from '../../constants/matchStages'
import { validateMatchInput } from '../../lib/validators'
import { Button } from '../ui/Button'

const APPS = ['Tinder', 'Bumble', 'Hinge', 'Facebook Dating', 'OkCupid', 'Other']

export function MatchForm({
  initial,
  submitLabel = 'Save match',
  submitting,
  onSubmit,
  onCancel,
}: {
  initial?: Partial<MatchInput>
  submitLabel?: string
  submitting?: boolean
  onSubmit: (input: MatchInput) => void | Promise<void>
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [age, setAge] = useState(initial?.age != null ? String(initial.age) : '')
  const [appName, setAppName] = useState(initial?.app_name ?? '')
  const [stage, setStage] = useState<MatchStage>(initial?.stage ?? 'new_match')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [error, setError] = useState<string | null>(null)

  function submit(e: FormEvent) {
    e.preventDefault()
    const parsedAge = age.trim() ? Number(age) : null
    const result = validateMatchInput({ name, age: parsedAge })
    if (!result.valid) {
      setError(result.error ?? 'Please check the form.')
      return
    }
    setError(null)
    void onSubmit({
      name: name.trim(),
      age: parsedAge,
      app_name: appName.trim() || null,
      stage,
      notes: notes.trim() || null,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="match-name">
          Name or nickname
        </label>
        <input
          id="match-name"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Alex from the bookstore"
          autoFocus
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="match-age">
            Age <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="match-age"
            className="input"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            inputMode="numeric"
            placeholder="—"
          />
        </div>
        <div>
          <label className="label" htmlFor="match-app">
            App <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <select
            id="match-app"
            className="input"
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
          >
            <option value="">—</option>
            {APPS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="match-stage">
          Stage
        </label>
        <select
          id="match-stage"
          className="input"
          value={stage}
          onChange={(e) => setStage(e.target.value as MatchStage)}
        >
          {MATCH_STAGES.map((s) => (
            <option key={s} value={s}>
              {MATCH_STAGE_META[s].label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label" htmlFor="match-notes">
          Notes <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="match-notes"
          className="input min-h-[80px]"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="What you know so far, things to remember, ideas for a date…"
        />
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
