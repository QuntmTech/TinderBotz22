import { Link, useLocation } from 'react-router-dom'
import { EmptyState } from '../components/ui/EmptyState'

const TITLES: Record<string, string> = {
  '/profile-optimizer': 'Profile Optimizer',
  '/bio-generator': 'Bio Generator',
  '/photo-review': 'Photo Review',
  '/opener-generator': 'Opener Generator',
  '/date-planner': 'Date Planner',
  '/settings': 'Settings',
  '/billing': 'Billing',
}

export default function ComingSoon() {
  const { pathname } = useLocation()
  const title = TITLES[pathname] ?? 'Coming soon'

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold text-slate-800">{title}</h1>
      <p className="mb-6 text-sm text-slate-500">This feature is on the roadmap.</p>
      <EmptyState
        icon="✺"
        title={`${title} is coming soon`}
        description="The Dashboard, Match CRM, and Conversation Assistant are live now. This page is part of the planned build-out — all of it manual, all of it private to you."
        action={
          <Link to="/assistant" className="btn btn-primary">
            Try the Conversation Assistant
          </Link>
        }
      />
    </div>
  )
}
