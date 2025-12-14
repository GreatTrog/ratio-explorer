import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import Explore from './routes/Explore'
import Master from './routes/Master'
import Practise from './routes/Practise'

function App() {
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-10 border-b-2 border-slate-200 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-violet-600 text-xl font-black text-white shadow-sm">
              R
            </div>
            <div>
              <div className="text-lg font-extrabold text-slate-900">Ratio Explorer</div>
              <div className="text-xs font-semibold text-slate-700">See it. Group it. Scale it.</div>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            <TopLink to="/">Explore</TopLink>
            <TopLink to="/practise">Practise</TopLink>
            <TopLink to="/master">Master</TopLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Explore />} />
          <Route path="/practise" element={<Practise />} />
          <Route path="/master" element={<Master />} />
          <Route path="/questions" element={<Navigate to="/practise" replace />} />
        </Routes>
      </main>
    </div>
  )
}

function TopLink({ to, children }: { to: string; children: string }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        [
          'inline-flex h-11 items-center justify-center rounded-2xl px-4 text-sm font-extrabold leading-none transition',
          isActive
            ? 'bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-sm'
            : 'bg-white text-slate-900 shadow-sm hover:bg-slate-50',
        ].join(' ')
      }
    >
      {children}
    </NavLink>
  )
}

export default App
