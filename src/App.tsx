import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import Apply from './routes/Apply'
import Explore from './routes/Explore'
import Master from './routes/Master'
import Practise from './routes/Practise'

function App() {
  return (
    <div className="min-h-full">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <img src="/ratio.svg" alt="" width="42" height="42" className="max-[359px]:hidden" />
            <div>
              <div className="text-base font-extrabold text-slate-900 sm:text-lg">Ratio Explorer</div>
              <div className="hidden text-xs font-semibold text-slate-700 sm:block">See it. Group it. Scale it.</div>
            </div>
          </div>

          <a
            href="https://www.learningarcade.uk"
            className="flex items-center gap-1.5 rounded-2xl border border-indigo-100 bg-indigo-50/70 py-1 pl-1.5 pr-2.5 transition-colors hover:border-indigo-300 hover:bg-indigo-100 sm:mr-auto sm:gap-2 sm:pr-3"
          >
            <img src="/learning-arcade-mascot.png" alt="" width="36" height="36" />
            <div className="leading-tight">
              <span className="block text-[11px] font-medium text-slate-600">Part of</span>
              <span className="block text-xs font-bold text-indigo-900 sm:text-sm">Learning Arcade</span>
            </div>
          </a>

          <nav className="flex w-full items-center justify-center gap-1 md:w-auto">
            <TopLink to="/">Explore</TopLink>
            <TopLink to="/practise">Practise</TopLink>
            <TopLink to="/master">Master</TopLink>
            <TopLink to="/apply">Apply</TopLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Explore />} />
          <Route path="/practise" element={<Practise />} />
          <Route path="/master" element={<Master />} />
          <Route path="/apply/*" element={<Apply />} />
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
          'inline-flex h-11 items-center rounded-xl px-2 sm:px-3 text-sm font-bold transition',
          isActive
            ? 'bg-indigo-700 text-white'
            : 'text-slate-700 hover:bg-slate-50',
        ].join(' ')
      }
    >
      {children}
    </NavLink>
  )
}

export default App
