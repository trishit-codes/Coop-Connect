import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { CATEGORIES, SEED_PROPOSALS, SEED_WORKERS } from '../data/seed'

const STORAGE_KEY = 'coopconnect_v1'
const COMMISSION_RATE = 0.10
const ELIGIBLE_HOURS_MIN = 2
const DIVIDEND_SHARE_CAP = 0.4 // no single member can take more than 40% of a payout run

const DURATION_HOURS = {
  cleaning: 2,
  plumbing: 1,
  electrical: 1,
  gardening: 1.5,
  eldercare: 3,
  tutoring: 1,
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    // ignore corrupted storage, fall through to fresh seed
  }
  return {
    role: 'customer',
    currentWorkerId: 'w1',
    workers: SEED_WORKERS,
    bookings: [],
    profitPool: { balance: 0, contributions: [], distributions: [] },
    proposals: SEED_PROPOSALS,
  }
}

function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id)
}

/** Ranks eligible workers for a category. Exposed for the transparency panel. */
export function rankCandidates(workers, categoryId) {
  const eligible = workers.filter((w) => w.skills.includes(categoryId))
  if (eligible.length === 0) return []
  const maxHours = Math.max(1, ...eligible.map((w) => w.hoursThisWeek))
  return eligible
    .map((w) => {
      // Distance is simulated per match; in a real deployment this comes from geolocation.
      const distanceKm = Math.round((0.5 + Math.random() * 8.5) * 10) / 10
      const ratingNorm = w.rating / 5
      const fairnessNorm = 1 - w.hoursThisWeek / maxHours
      const proximityNorm = 1 - Math.min(distanceKm, 10) / 10
      const score = 0.45 * ratingNorm + 0.3 * fairnessNorm + 0.25 * proximityNorm
      return {
        workerId: w.id,
        name: w.name,
        rating: w.rating,
        hoursThisWeek: w.hoursThisWeek,
        distanceKm,
        ratingNorm,
        fairnessNorm,
        proximityNorm,
        score,
      }
    })
    .sort((a, b) => b.score - a.score)
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ROLE':
      return { ...state, role: action.role }

    case 'SET_CURRENT_WORKER':
      return { ...state, currentWorkerId: action.workerId }

    case 'CREATE_BOOKING': {
      const { category, note, customerName } = action
      const candidates = rankCandidates(state.workers, category)
      if (candidates.length === 0) return state
      const winner = candidates[0]
      const cat = categoryOf(category)
      const booking = {
        id: `b_${Date.now()}`,
        category,
        categoryLabel: cat.label,
        note,
        customerName: customerName || 'You',
        status: 'matched',
        workerId: winner.workerId,
        matchBreakdown: candidates,
        amount: cat.rate,
        commission: null,
        workerShare: null,
        createdAt: new Date().toISOString(),
        completedAt: null,
      }
      return { ...state, bookings: [booking, ...state.bookings] }
    }

    case 'START_SERVICE': {
      const bookings = state.bookings.map((b) =>
        b.id === action.bookingId ? { ...b, status: 'in_progress' } : b
      )
      return { ...state, bookings }
    }

    case 'COMPLETE_BOOKING': {
      const target = state.bookings.find((b) => b.id === action.bookingId)
      if (!target || target.status === 'completed') return state
      const commission = Math.round(target.amount * COMMISSION_RATE)
      const workerShare = target.amount - commission
      const duration = DURATION_HOURS[target.category] ?? 1.5

      const bookings = state.bookings.map((b) =>
        b.id === action.bookingId
          ? { ...b, status: 'completed', commission, workerShare, completedAt: new Date().toISOString() }
          : b
      )
      const workers = state.workers.map((w) =>
        w.id === target.workerId
          ? { ...w, hoursThisWeek: w.hoursThisWeek + duration, completedJobs: w.completedJobs + 1 }
          : w
      )
      const profitPool = {
        ...state.profitPool,
        balance: state.profitPool.balance + commission,
        contributions: [
          { bookingId: target.id, amount: commission, at: new Date().toISOString(), workerId: target.workerId },
          ...state.profitPool.contributions,
        ],
      }
      return { ...state, bookings, workers, profitPool }
    }

    case 'RUN_PAYOUT': {
      const eligible = state.workers.filter((w) => w.hoursThisWeek >= ELIGIBLE_HOURS_MIN)
      const pool = state.profitPool.balance
      if (eligible.length === 0 || pool <= 0) return state

      // Tapering solidarity share: weight grows with hours worked, but sub-linearly,
      // so high-hours members don't crowd out lower-hours members entirely.
      const weights = eligible.map((w) => Math.sqrt(w.hoursThisWeek))
      const totalWeight = weights.reduce((a, b) => a + b, 0)
      const cap = pool * DIVIDEND_SHARE_CAP

      const perWorker = eligible.map((w, i) => {
        const raw = pool * (weights[i] / totalWeight)
        return { workerId: w.id, name: w.name, amount: Math.min(Math.round(raw), Math.round(cap)) }
      })
      const totalDistributed = perWorker.reduce((a, b) => a + b.amount, 0)

      const distribution = {
        id: `d_${Date.now()}`,
        at: new Date().toISOString(),
        totalDistributed,
        perWorker,
      }

      return {
        ...state,
        profitPool: {
          ...state.profitPool,
          balance: Math.max(0, pool - totalDistributed),
          distributions: [distribution, ...state.profitPool.distributions],
        },
      }
    }

    case 'RESET_WEEK': {
      const workers = state.workers.map((w) => ({ ...w, hoursThisWeek: 0 }))
      return { ...state, workers }
    }

    case 'VOTE': {
      const { proposalId, workerId, direction } = action
      const proposals = state.proposals.map((p) => {
        if (p.id !== proposalId || p.status !== 'open') return p
        const votesFor = p.votesFor.filter((id) => id !== workerId)
        const votesAgainst = p.votesAgainst.filter((id) => id !== workerId)
        const alreadyVotedThisWay =
          direction === 'for' ? p.votesFor.includes(workerId) : p.votesAgainst.includes(workerId)
        if (alreadyVotedThisWay) {
          // toggling off an existing vote
          return { ...p, votesFor, votesAgainst }
        }
        if (direction === 'for') votesFor.push(workerId)
        else votesAgainst.push(workerId)
        return { ...p, votesFor, votesAgainst }
      })
      return { ...state, proposals }
    }

    case 'ADD_PROPOSAL': {
      const proposal = {
        id: `p_${Date.now()}`,
        title: action.title,
        description: action.description,
        votesFor: [state.currentWorkerId],
        votesAgainst: [],
        status: 'open',
        authorId: state.currentWorkerId,
      }
      return { ...state, proposals: [proposal, ...state.proposals] }
    }

    default:
      return state
  }
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}

export { COMMISSION_RATE, ELIGIBLE_HOURS_MIN, DIVIDEND_SHARE_CAP }
