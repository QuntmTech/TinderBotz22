import { Routes, Route, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { AppLayout } from './components/layout/AppLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import MatchCRM from './pages/MatchCRM'
import MatchDetail from './pages/MatchDetail'
import ConversationAssistant from './pages/ConversationAssistant'
import ComingSoon from './pages/ComingSoon'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/matches" element={<MatchCRM />} />
          <Route path="/matches/:id" element={<MatchDetail />} />
          <Route path="/assistant" element={<ConversationAssistant />} />

          {/* Planned features — visible in nav, not yet built. */}
          <Route path="/profile-optimizer" element={<ComingSoon />} />
          <Route path="/bio-generator" element={<ComingSoon />} />
          <Route path="/photo-review" element={<ComingSoon />} />
          <Route path="/opener-generator" element={<ComingSoon />} />
          <Route path="/date-planner" element={<ComingSoon />} />
          <Route path="/settings" element={<ComingSoon />} />
          <Route path="/billing" element={<ComingSoon />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
