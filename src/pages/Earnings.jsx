import { useStore, ELIGIBLE_HOURS_MIN } from '../lib/store'
import { formatINR, formatDate } from '../lib/format'
import StatCard from '../components/StatCard'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

export default function Earnings() {
  const { state, dispatch } = useStore()
  const me = state.workers.find((w) => w.id === state.currentWorkerId)
  const myEarnings = state.bookings
    .filter((b) => b.workerId === me.id && b.status === 'completed')
    .reduce((a, b) => a + b.workerShare, 0)

  const chartData = state.workers.map((w) => ({
    name: w.name.split(' ')[0],
    hours: w.hoursThisWeek,
    eligible: w.hoursThisWeek >= ELIGIBLE_HOURS_MIN,
  }))

  const lastDistribution = state.profitPool.distributions[0]

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-2xl font-medium" style={{ color: 'var(--color-forest-900)' }}>
          Earnings &amp; the shared pool
        </h1>
        <p className="mt-1 text-sm text-ink/60">
          90% of every booking goes straight to the member who did the work. The remaining 10% builds the
          cooperative's shared profit pool.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Your earnings" value={formatINR(myEarnings)} />
        <StatCard label="Your hours this week" value={me.hoursThisWeek} />
        <StatCard label="Cooperative pool balance" value={formatINR(state.profitPool.balance)} />
        <StatCard label="Members eligible for a dividend" value={chartData.filter((c) => c.eligible).length} />
      </div>

      <div className="rounded-2xl border border-[var(--color-line)] bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-medium" style={{ color: 'var(--color-forest-900)' }}>
            Rotation fairness across the coop
          </h2>
          <button
            onClick={() => dispatch({ type: 'RESET_WEEK' })}
            className="rounded-full border border-[var(--color-line)] px-3 py-1.5 text-xs font-semibold hover:bg-mist"
          >
            Simulate next week (reset hours)
          </button>
        </div>
        <p className="mt-1 text-sm text-ink/60">
          The matching engine favours members with fewer hours this week, so bookings rotate rather than
          piling onto whoever accepts fastest.
        </p>
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={{ stroke: 'var(--color-line)' }} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={30} />
              <Tooltip
                formatter={(v) => [`${v} hrs`, 'This week']}
                contentStyle={{ borderRadius: 10, border: '1px solid var(--color-line)', fontSize: 12 }}
              />
              <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={entry.eligible ? 'var(--color-forest-700)' : 'var(--color-gold-300)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--color-line)] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-medium" style={{ color: 'var(--color-forest-900)' }}>
              Quarterly dividend run
            </h2>
            <p className="mt-1 max-w-lg text-sm text-ink/60">
              Members with at least {ELIGIBLE_HOURS_MIN} hours this week share the pool. The share grows
              with hours worked, but tapers off — and no one member can take more than 40% of a single
              payout — so the pool stays a safety net, not a jackpot.
            </p>
          </div>
          <button
            onClick={() => dispatch({ type: 'RUN_PAYOUT' })}
            disabled={state.profitPool.balance <= 0}
            className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
            style={{ background: 'var(--color-gold-600)' }}
          >
            Run payout on {formatINR(state.profitPool.balance)}
          </button>
        </div>

        {lastDistribution && (
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">
              Last distribution · {formatDate(lastDistribution.at)}
            </p>
            <div className="mt-2 divide-y divide-[var(--color-line)]">
              {lastDistribution.perWorker.map((p) => (
                <div key={p.workerId} className="flex items-center justify-between py-2 text-sm">
                  <span>{p.name}</span>
                  <span className="font-semibold" style={{ color: 'var(--color-forest-900)' }}>
                    {formatINR(p.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {state.profitPool.contributions.length > 0 && (
        <div className="rounded-2xl border border-[var(--color-line)] bg-white p-5">
          <h2 className="font-display text-lg font-medium" style={{ color: 'var(--color-forest-900)' }}>
            Pool contribution history
          </h2>
          <div className="mt-3 divide-y divide-[var(--color-line)]">
            {state.profitPool.contributions.slice(0, 8).map((c, i) => (
              <div key={i} className="flex items-center justify-between py-2 text-sm text-ink/70">
                <span>Booking commission</span>
                <span>{formatINR(c.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
