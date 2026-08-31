import { NavLink, Link } from 'react-router-dom'
import Logo from './Logo'
import { useStore } from '../lib/store'

const linkBase =
  'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap'

function TabLink({ to, children, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `${linkBase} ${
          isActive
            ? 'bg-forest-900 text-white'
            : 'text-ink/70 hover:bg-mist'
        }`
      }
      style={({ isActive }) => ({
        background: isActive ? 'var(--color-forest-900)' : undefined,
      })}
    >
      {children}
    </NavLink>
  )
}

export default function NavBar() {
  const { state, dispatch } = useStore()
  const { role, workers, currentWorkerId } = state

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--color-line)] bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link to="/" className="flex items-center gap-2">
          <Logo className="h-7 w-7" />
          <span className="font-display text-lg font-medium" style={{ color: 'var(--color-forest-900)' }}>
            Coop Connect
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1 rounded-full bg-mist p-1 sm:flex" style={{ background: 'var(--color-mist)' }}>
            <button
              onClick={() => dispatch({ type: 'SET_ROLE', role: 'customer' })}
              className="rounded-full px-3 py-1 text-xs font-semibold transition-colors"
              style={{
                background: role === 'customer' ? 'white' : 'transparent',
                color: role === 'customer' ? 'var(--color-forest-900)' : 'inherit',
                boxShadow: role === 'customer' ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              Booking a service
            </button>
            <button
              onClick={() => dispatch({ type: 'SET_ROLE', role: 'worker' })}
              className="rounded-full px-3 py-1 text-xs font-semibold transition-colors"
              style={{
                background: role === 'worker' ? 'white' : 'transparent',
                color: role === 'worker' ? 'var(--color-forest-900)' : 'inherit',
                boxShadow: role === 'worker' ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              Member view
            </button>
          </div>

          {role === 'worker' && (
            <select
              value={currentWorkerId}
              onChange={(e) => dispatch({ type: 'SET_CURRENT_WORKER', workerId: e.target.value })}
              className="rounded-full border border-[var(--color-line)] bg-white px-3 py-1.5 text-xs font-medium"
              aria-label="Choose which member you're signed in as"
            >
              {workers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5 pb-3">
        <TabLink to="/app" end>
          Overview
        </TabLink>
        {role === 'customer' ? (
          <>
            <TabLink to="/app/book">Book a service</TabLink>
            <TabLink to="/app/bookings">My bookings</TabLink>
          </>
        ) : (
          <>
            <TabLink to="/app/tasks">Task queue</TabLink>
            <TabLink to="/app/earnings">Earnings &amp; pool</TabLink>
          </>
        )}
        <TabLink to="/app/governance">Governance</TabLink>
      </nav>
    </header>
  )
}
