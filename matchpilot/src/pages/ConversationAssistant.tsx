import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useMatches } from '../hooks/useMatches'
import { generateReply } from '../lib/ai'
import { saveSuggestion, getUsageSummary } from '../lib/db'
import { TONES, TONE_LABELS, DEFAULT_TONE, type Tone } from '../constants/tones'
import type { ReplyResult, UsageSummary } from '../types'
import { ReplyCard } from '../components/ai/ReplyCard'
import { Button } from '../components/ui/Button'
import { Banner } from '../components/ui/Banner'
import { Spinner } from '../components/ui/Spinner'

type Status = 'idle' | 'loading' | 'done' | 'blocked' | 'rate_limited' | 'error'

export default function ConversationAssistant() {
  const { user } = useAuth()
  const { matches } = useMatches()

  const [theirMessage, setTheirMessage] = useState('')
  const [context, setContext] = useState('')
  const [tone, setTone] = useState<Tone>(DEFAULT_TONE)

  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState<string | null>(null)
  const [result, setResult] = useState<ReplyResult | null>(null)

  const [usage, setUsage] = useState<UsageSummary | null>(null)
  const [saveMatchId, setSaveMatchId] = useState('')
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle')

  useEffect(() => {
    if (user) void getUsageSummary(user.id).then(setUsage)
  }, [user])

  async function onGenerate() {
    if (!user) return
    setStatus('loading')
    setMessage(null)
    setResult(null)
    setSaveState('idle')

    const outcome = await generateReply({ theirMessage, context, tone, userId: user.id })

    if (outcome.ok) {
      setResult(outcome.result)
      setStatus('done')
      void getUsageSummary(user.id).then(setUsage)
    } else {
      setMessage(outcome.message)
      setStatus(
        outcome.kind === 'blocked'
          ? 'blocked'
          : outcome.kind === 'rate_limited'
            ? 'rate_limited'
            : 'error',
      )
    }
  }

  async function onSave() {
    if (!user || !result) return
    setSaveState('saving')
    try {
      await saveSuggestion(user.id, {
        matchId: saveMatchId || null,
        suggestionType: 'conversation_reply',
        inputText: theirMessage,
        output: result,
        tone,
      })
      setSaveState('saved')
    } catch {
      setSaveState('idle')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Conversation Assistant</h1>
        <p className="text-sm text-slate-500">
          Paste a message you received, pick a tone, and get reply options you can edit and send
          yourself.
        </p>
      </div>

      <Banner tone="privacy">
        Only paste messages you're comfortable saving. You can generate replies without saving the
        conversation — nothing is stored unless you choose “Save to match”.
      </Banner>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input column */}
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="their-message">
              Their latest message
            </label>
            <textarea
              id="their-message"
              className="input min-h-[110px]"
              value={theirMessage}
              onChange={(e) => setTheirMessage(e.target.value)}
              placeholder="Paste what they sent you…"
            />
          </div>

          <div>
            <label className="label" htmlFor="context">
              Context <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="context"
              className="input min-h-[80px]"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Anything that helps — how you matched, inside jokes, where the convo is heading…"
            />
          </div>

          <div>
            <span className="label">Tone</span>
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  className={`rounded-full border px-3 py-1 text-sm transition ${
                    tone === t
                      ? 'border-brand-300 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {TONE_LABELS[t]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={() => void onGenerate()} disabled={status === 'loading'}>
              {status === 'loading' ? 'Drafting…' : 'Generate replies'}
            </Button>
            {usage && (
              <span className="text-xs text-slate-400">
                {usage.used}/{usage.limit} used this month
              </span>
            )}
          </div>
        </div>

        {/* Output column */}
        <div className="space-y-3">
          {status === 'idle' && !result && (
            <div className="card flex h-full min-h-[200px] flex-col items-center justify-center p-6 text-center">
              <div className="mb-2 text-2xl">✎</div>
              <p className="text-sm text-slate-500">
                Paste a message, choose a tone, and MatchPilot will draft better replies.
              </p>
            </div>
          )}

          {status === 'loading' && (
            <div className="card flex h-full min-h-[200px] items-center justify-center p-6">
              <span className="flex items-center gap-2 text-sm text-slate-500">
                <Spinner /> Drafting replies…
              </span>
            </div>
          )}

          {status === 'blocked' && message && <Banner tone="danger">{message}</Banner>}
          {status === 'error' && message && <Banner tone="danger">{message}</Banner>}
          {status === 'rate_limited' && message && (
            <Banner tone="warning">
              {message}{' '}
              <a className="font-medium underline" href="/billing">
                See plans
              </a>
            </Banner>
          )}

          {status === 'done' && result && (
            <>
              <ReplyCard label="Best reply" accent="text-brand-600" text={result.best_reply} />
              <ReplyCard label="Safer reply" accent="text-emerald-600" text={result.safe_reply} />
              <ReplyCard label="Bolder reply" accent="text-violet-600" text={result.bold_reply} />

              {result.why_it_works && (
                <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                  <span className="font-semibold text-slate-700">Why it works: </span>
                  {result.why_it_works}
                </div>
              )}
              {result.tone_notes && (
                <p className="text-xs text-slate-400">{result.tone_notes}</p>
              )}
              {result.risk_flags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {result.risk_flags.map((f) => (
                    <span
                      key={f}
                      className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700"
                    >
                      ⚠ {f.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              )}

              {/* Save to match */}
              <div className="card flex flex-wrap items-center gap-2 p-3">
                <select
                  className="input max-w-[200px]"
                  value={saveMatchId}
                  onChange={(e) => {
                    setSaveMatchId(e.target.value)
                    setSaveState('idle')
                  }}
                >
                  <option value="">No match (don't link)</option>
                  {matches.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <Button
                  variant="secondary"
                  onClick={() => void onSave()}
                  disabled={saveState === 'saving'}
                >
                  {saveState === 'saved'
                    ? '✓ Saved'
                    : saveState === 'saving'
                      ? 'Saving…'
                      : 'Save to match'}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
