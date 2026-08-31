import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store'
import { CATEGORIES } from '../data/seed'
import { formatINR } from '../lib/format'
import ProgressBar from '../components/ProgressBar'

export default function Book() {
  const { state, dispatch } = useStore()
  const navigate = useNavigate()
  const [category, setCategory] = useState(CATEGORIES[0].id)
  const [note, setNote] = useState('')
  const [justMatched, setJustMatched] = useState(null)

  const cat = CATEGORIES.find((c) => c.id === category)

  function handleSubmit(e) {
    e.preventDefault()
    dispatch({ type: 'CREATE_BOOKING', category, note, customerName: 'You' })
    setJustMatched(category)
  }

  const latest = justMatched ? state.bookings.find((b) => b.category === justMatched) : null

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
      <div>
        <h1 className="font-display text-2xl font-medium" style={{ color: 'var(--color-forest-900)' }}>
          Book a service
        </h1>
        <p className="mt-1 text-sm text-ink/60">
          A member is matched fairly — not just by who's fastest to accept.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5 rounded-2xl border border-[var(--color-line)] bg-white p-5">
          <div>
            <label className="text-sm font-semibold" style={{ color: 'var(--color-forest-900)' }}>
              Service
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--color-line)] px-3 py-2 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label} — {formatINR(c.rate)} {c.unit}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold" style={{ color: 'var(--color-forest-900)' }}>
              What do you need done? <span className="font-normal text-ink/40">(optional)</span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="e.g. Leaking tap in the kitchen, needs a new washer"
              className="mt-1.5 w-full rounded-xl border border-[var(--color-line)] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.01]"
            style={{ background: 'var(--color-forest-900)' }}
          >
            Find a fair match
          </button>
        </form>
      </div>

      <div>
        <h2 className="font-display text-lg font-medium" style={{ color: 'var(--color-forest-900)' }}>
          Matching, made transparent
        </h2>
        {!latest ? (
          <p className="mt-3 text-sm text-ink/60">
            Submit a request to see exactly how the matching engine ranked available members — by rating,
            rest-time fairness, and proximity.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl p-4" style={{ background: 'var(--color-forest-50)', border: '1px solid var(--color-forest-100)' }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-forest-700)' }}>
                Matched
              </p>
              <p className="mt-1 font-display text-xl" style={{ color: 'var(--color-forest-900)' }}>
                {state.workers.find((w) => w.id === latest.workerId)?.name}
              </p>
              <p className="text-sm text-ink/60">for {latest.categoryLabel}</p>
              <button
                onClick={() => navigate('/app/bookings')}
                className="mt-3 text-sm font-semibold underline decoration-2 underline-offset-2"
                style={{ color: 'var(--color-forest-800)' }}
              >
                Track this booking →
              </button>
            </div>

            <div className="space-y-3">
              {latest.matchBreakdown.map((c, i) => (
                <div key={c.workerId} className="rounded-xl border border-[var(--color-line)] bg-white p-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold" style={{ color: i === 0 ? 'var(--color-forest-900)' : 'inherit' }}>
                      {i === 0 ? '★ ' : ''}
                      {c.name}
                    </span>
                    <span className="text-ink/50">score {c.score.toFixed(2)}</span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] text-ink/60">
                    <div>
                      <p>Rating {c.rating}</p>
                      <ProgressBar value={c.ratingNorm} max={1} color="var(--color-gold-500)" />
                    </div>
                    <div>
                      <p>Rest fairness</p>
                      <ProgressBar value={c.fairnessNorm} max={1} color="var(--color-forest-700)" />
                    </div>
                    <div>
                      <p>{c.distanceKm} km away</p>
                      <ProgressBar value={c.proximityNorm} max={1} color="var(--color-clay-600)" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
