import { useCallback, useEffect, useState } from 'react'
import {
  listMatches,
  createMatch,
  updateMatch,
  updateMatchStage,
  deleteMatch,
} from '../lib/db'
import type { Match, MatchInput, MatchStage } from '../types'
import { useAuth } from './useAuth'

export function useMatches() {
  const { user } = useAuth()
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      setMatches(await listMatches(user.id))
    } catch {
      setError('Could not load your matches. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const add = useCallback(
    async (input: MatchInput) => {
      if (!user) return
      const match = await createMatch(user.id, input)
      setMatches((prev) => [match, ...prev])
      return match
    },
    [user],
  )

  const edit = useCallback(
    async (id: string, patch: Partial<MatchInput>) => {
      if (!user) return
      const match = await updateMatch(user.id, id, patch)
      setMatches((prev) => prev.map((m) => (m.id === id ? match : m)))
      return match
    },
    [user],
  )

  const setStage = useCallback(
    async (id: string, stage: MatchStage) => {
      if (!user) return
      const match = await updateMatchStage(user.id, id, stage)
      setMatches((prev) => prev.map((m) => (m.id === id ? match : m)))
    },
    [user],
  )

  const remove = useCallback(
    async (id: string) => {
      if (!user) return
      await deleteMatch(user.id, id)
      setMatches((prev) => prev.filter((m) => m.id !== id))
    },
    [user],
  )

  return { matches, loading, error, refresh, add, edit, setStage, remove }
}
