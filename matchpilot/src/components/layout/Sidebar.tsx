import { NavLink } from 'react-router-dom'

interface NavItem {
  to: string
  label: string
  icon: string
  soon?: boolean
}

interface NavGroup {
  heading: string
  items: NavItem[]
}

const NAV: NavGroup[] = [
  {
    heading: 'Main',
    items: [
      { to: '/', label: 'Dashboard', icon: '▦' },
      { to: '/matches', label: 'Matches', icon: '✦' },
      { to: '/assistant', label: 'Conversation Assistant', icon: '✎' },
    ],
  },
  {
    heading: 'Improve',
    items: [
      { to: '/profile-optimizer', label: 'Profile Optimizer', icon: '◎', soon: true },
      { to: '/bio-generator', label: 'Bio Generator', icon: '✺', soon: true },
      { to: '/photo-review', label: 'Photo Review', icon: '❏', soon: true },
      { to: '/opener-generator', label: 'Opener Generator', icon: '➹', soon: true },
    ],
  },
  {
    heading: 'Plan',
    items: [{ to: '/date-planner', label: 'Date Planner', icon: '✈', soon: true }],
  },
  {
    heading: 'Account',
    items: [
      { to: '/settings', label: 'Settings', icon: '⚙', soon: true },
      { to: '/billing', label: 'Billing', icon: '◈', soon: true },
    ],
  },
]

export function Brand() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-600 text-sm font-bold text-white">
        M
      </div>
      <div className="font-semibold tracking-tight text-slate-800">
        MatchPilot <span className="text-brand-600">AI</span>
      </div>
    </div>
  )
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex h-full flex-col gap-6 p-4">
      <div className="px-2 pt-1">
        <Brand />
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto">
        {NAV.map((group) => (
          <div key={group.heading}>
            <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {group.heading}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                        isActive
                          ? 'bg-brand-50 text-brand-700'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`
                    }
                  >
                    <span className="w-4 text-center text-base leading-none opacity-70">
                      {item.icon}
                    </span>
                    <span className="flex-1">{item.label}</span>
                    {item.soon && (
                      <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Soon
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="px-2 text-xs text-slate-400">A private assistant. You stay in control.</p>
    </nav>
  )
}
