import { useState } from 'react'
import { useStore } from '../lib/store'
import ProgressBar from '../components/ProgressBar'

export default function Governance() {
  const { state, dispatch } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const voterId = state.currentWorkerId

  function submitProposal(e) {
    e.preventDefault()
    if (!title.trim()) return
    dispatch({ type: 'ADD_PROPOSAL', title: title.trim(), description: description.trim() })
    setTitle('')
    setDescription('')
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-medium" style={{ color: 'var(--color-forest-900)' }}>
            Governance
          </h1>
          <p className="mt-1 max-w-xl text-sm text-ink/60">
            Every member gets one vote on how the cooperative runs — not just how it pays out.
            {state.role === 'customer' && ' Switch to member view to vote as one of the workers.'}
          </p>
        </div>
        {state.role === 'worker' && (
          <button
            onClick={() => setShowForm((s) => !s)}
            className="rounded-full px-4 py-2 text-sm font-semibold text-white"
            style={{ background: 'var(--color-forest-900)' }}
          >
            {showForm ? 'Cancel' : 'Propose something'}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={submitProposal} className="space-y-3 rounded-2xl border border-[var(--color-line)] bg-white p-5">
          <div>
            <label className="text-sm font-semibold" style={{ color: 'var(--color-forest-900)' }}>
              Proposal title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-[var(--color-line)] px-3 py-2 text-sm"
              placeholder="e.g. Extend booking hours to 10pm"
            />
          </div>
          <div>
            <label className="text-sm font-semibold" style={{ color: 'var(--color-forest-900)' }}>
              Details
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="mt-1.5 w-full rounded-xl border border-[var(--color-line)] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-full px-4 py-2 text-sm font-semibold text-white"
            style={{ background: 'var(--color-gold-600)' }}
          >
            Put it to a vote
          </button>
        </form>
      )}

      <div className="space-y-4">
        {state.proposals.map((p) => {
          const total = p.votesFor.length + p.votesAgainst.length
          const votedFor = p.votesFor.includes(voterId)
          const votedAgainst = p.votesAgainst.includes(voterId)
          return (
            <div key={p.id} className="rounded-2xl border border-[var(--color-line)] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold" style={{ color: 'var(--color-forest-900)' }}>
                    {p.title}
                  </p>
                  <p className="mt-1 text-sm text-ink/60">{p.description}</p>
                </div>
                {p.status === 'passed' && (
                  <span
                    className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{ background: 'var(--color-forest-50)', color: 'var(--color-forest-700)' }}
                  >
                    Passed
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center gap-3 text-xs text-ink/50">
                <span>{p.votesFor.length} for</span>
                <div className="flex-1">
                  <ProgressBar value={p.votesFor.length} max={Math.max(total, 1)} color="var(--color-forest-700)" />
                </div>
                <span>{p.votesAgainst.length} against</span>
              </div>

              {p.status === 'open' && state.role === 'worker' && (
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => dispatch({ type: 'VOTE', proposalId: p.id, workerId: voterId, direction: 'for' })}
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      background: votedFor ? 'var(--color-forest-900)' : 'var(--color-mist)',
                      color: votedFor ? 'white' : 'inherit',
                    }}
                  >
                    Vote for
                  </button>
                  <button
                    onClick={() => dispatch({ type: 'VOTE', proposalId: p.id, workerId: voterId, direction: 'against' })}
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      background: votedAgainst ? 'var(--color-clay-600)' : 'var(--color-mist)',
                      color: votedAgainst ? 'white' : 'inherit',
                    }}
                  >
                    Vote against
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
