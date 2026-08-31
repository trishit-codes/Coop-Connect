import { useStore } from '../lib/store'
import { formatINR, formatDate, STATUS_LABEL } from '../lib/format'
import EmptyState from '../components/EmptyState'
import { Link } from 'react-router-dom'

const STATUS_STYLE = {
  matched: { bg: 'var(--color-gold-50)', fg: 'var(--color-gold-700)' },
  in_progress: { bg: 'var(--color-forest-50)', fg: 'var(--color-forest-700)' },
  completed: { bg: 'var(--color-mist)', fg: 'var(--color-ink)' },
}

export default function Bookings() {
  const { state, dispatch } = useStore()
  const mine = state.bookings.filter((b) => b.customerName === 'You')

  if (mine.length === 0) {
    return (
      <EmptyState
        title="No bookings yet"
        body="Book a service and it will show up here, along with the member matched to it."
        action={
          <Link
            to="/app/book"
            className="inline-flex rounded-full px-4 py-2 text-sm font-semibold text-white"
            style={{ background: 'var(--color-forest-900)' }}
          >
            Book a service
          </Link>
        }
      />
    )
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-medium" style={{ color: 'var(--color-forest-900)' }}>
        My bookings
      </h1>
      <div className="mt-6 space-y-3">
        {mine.map((b) => {
          const worker = state.workers.find((w) => w.id === b.workerId)
          const style = STATUS_STYLE[b.status]
          return (
            <div key={b.id} className="rounded-2xl border border-[var(--color-line)] bg-white p-4 sm:flex sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold" style={{ color: 'var(--color-forest-900)' }}>
                    {b.categoryLabel}
                  </p>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{ background: style.bg, color: style.fg }}
                  >
                    {STATUS_LABEL[b.status]}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-ink/60">
                  {worker?.name} · requested {formatDate(b.createdAt)}
                </p>
                {b.note && <p className="mt-1 text-sm text-ink/50">"{b.note}"</p>}
              </div>
              <div className="mt-3 flex items-center gap-3 sm:mt-0">
                <p className="text-sm font-semibold" style={{ color: 'var(--color-forest-900)' }}>
                  {formatINR(b.amount)}
                </p>
                {b.status === 'matched' && (
                  <button
                    onClick={() => dispatch({ type: 'START_SERVICE', bookingId: b.id })}
                    className="rounded-full border border-[var(--color-line)] px-3 py-1.5 text-xs font-semibold hover:bg-mist"
                  >
                    Start service
                  </button>
                )}
                {b.status === 'in_progress' && (
                  <button
                    onClick={() => dispatch({ type: 'COMPLETE_BOOKING', bookingId: b.id })}
                    className="rounded-full px-3 py-1.5 text-xs font-semibold text-white"
                    style={{ background: 'var(--color-forest-900)' }}
                  >
                    Mark complete
                  </button>
                )}
                {b.status === 'completed' && (
                  <p className="text-xs text-ink/40">
                    Coop fee {formatINR(b.commission)} · worker kept {formatINR(b.workerShare)}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
