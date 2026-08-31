import { Link } from 'react-router-dom'
import { useStore } from '../lib/store'
import StatCard from '../components/StatCard'
import { formatINR } from '../lib/format'
import { FLOW_STEPS } from '../data/seed'

function CustomerOverview() {
  const { state } = useStore()
  const mine = state.bookings.filter((b) => b.customerName === 'You')
  const active = mine.filter((b) => b.status !== 'completed')
  const spent = mine.filter((b) => b.status === 'completed').reduce((a, b) => a + b.amount, 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-medium" style={{ color: 'var(--color-forest-900)' }}>
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-ink/60">Here's where your bookings and spend stand.</p>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="Active bookings" value={active.length} />
        <StatCard label="Completed" value={mine.filter((b) => b.status === 'completed').length} />
        <StatCard label="Total spent" value={formatINR(spent)} />
      </div>
      <Link
        to="/app/book"
        className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
        style={{ background: 'var(--color-forest-900)' }}
      >
        Book a service
      </Link>
    </div>
  )
}

function WorkerOverview() {
  const { state } = useStore()
  const me = state.workers.find((w) => w.id === state.currentWorkerId)
  const myBookings = state.bookings.filter((b) => b.workerId === me.id)
  const earnedThisWeek = myBookings
    .filter((b) => b.status === 'completed')
    .reduce((a, b) => a + (b.workerShare || 0), 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-medium" style={{ color: 'var(--color-forest-900)' }}>
          {me.name.split(' ')[0]}'s dashboard
        </h1>
        <p className="mt-1 text-sm text-ink/60">A member-owner of Coop Connect since {me.joined}.</p>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Hours this week" value={me.hoursThisWeek} />
        <StatCard label="Earned this week" value={formatINR(earnedThisWeek)} />
        <StatCard label="Completed jobs" value={me.completedJobs} />
        <StatCard label="Rating" value={me.rating.toFixed(1)} />
      </div>
      <Link
        to="/app/tasks"
        className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
        style={{ background: 'var(--color-forest-900)' }}
      >
        View the task queue
      </Link>
    </div>
  )
}

export default function Home() {
  const { state } = useStore()
  return (
    <div className="space-y-12">
      {state.role === 'customer' ? <CustomerOverview /> : <WorkerOverview />}

      <div>
        <h2 className="font-display text-lg font-medium" style={{ color: 'var(--color-forest-900)' }}>
          How every booking moves through the cooperative
        </h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FLOW_STEPS.map((step, i) => (
            <li key={step.key} className="rounded-2xl border border-[var(--color-line)] bg-white p-4">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                  style={{ background: 'var(--color-gold-500)' }}
                >
                  {i + 1}
                </span>
                <p className="text-sm font-semibold" style={{ color: 'var(--color-forest-900)' }}>
                  {step.label}
                </p>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink/60">{step.blurb}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
