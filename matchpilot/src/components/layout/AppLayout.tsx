import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar, Brand } from './Sidebar'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../ui/Button'

export function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { user, isDemo, signOut } = useAuth()

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden
          />
          <aside className="absolute left-0 top-0 h-full w-64 border-r border-slate-200 bg-white shadow-xl">
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              className="btn btn-ghost lg:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              ☰
            </button>
            <div className="lg:hidden">
              <Brand />
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isDemo && (
              <span className="hidden rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 sm:inline">
                Demo mode
              </span>
            )}
            <span className="hidden max-w-[180px] truncate text-sm text-slate-500 sm:inline">
              {user?.email}
            </span>
            <Button variant="secondary" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
            {isDemo && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                <strong>Demo mode.</strong> Your data is stored only in this browser. Add Supabase
                credentials to enable real accounts and sync across devices.
              </div>
            )}
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
