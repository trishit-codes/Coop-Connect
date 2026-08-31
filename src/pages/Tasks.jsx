import { useStore } from '../lib/store'
import { formatINR, formatDate, STATUS_LABEL } from '../lib/format'
import EmptyState from '../components/EmptyState'

export default function Tasks() {
  const { state, dispatch } = useStore()
  const mine = state.bookings.filter((b) => b.workerId === state.currentWorkerId)
  const active = mine.filter((b) => b.status !== 'completed')
  const done = mine.filter((b) => b.status === 'completed')

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-2xl font-medium" style={{ color: 'var(--color-forest-900)' }}>
          Task queue
        </h1>
        <p className="mt-1 text-sm text-ink/60">
          Bookings land here the moment the fair-matching engine assigns them to you.
        </p>
      </div>

      {active.length === 0 ? (
        <EmptyState
          title="Queue is empty"
          body="Ask a customer to book this service category from the Booking a service view — a matching one will land here instantly."
        />
      ) : (
        <div className="space-y-3">
          {active.map((b) => (
            <div key={b.id} className="rounded-2xl border border-[var(--color-line)] bg-white p-4 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold" style={{ color: 'var(--color-forest-900)' }}>
                  {b.categoryLabel}
                </p>
                <p className="mt-0.5 text-sm text-ink/60">
                  {b.customerName} · requested {formatDate(b.createdAt)}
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
              </div>
            </div>
          ))}
        </div>
      )}

      {done.length > 0 && (
        <div>
          <h2 className="font-display text-lg font-medium" style={{ color: 'var(--color-forest-900)' }}>
            Completed
          </h2>
          <div className="mt-3 space-y-2">
            {done.map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-xl border border-[var(--color-line)] bg-white/60 px-4 py-2.5 text-sm">
                <span>{b.categoryLabel} · {b.customerName}</span>
                <span className="text-ink/50">
                  {STATUS_LABEL[b.status]} · you kept {formatINR(b.workerShare)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
