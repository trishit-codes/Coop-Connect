// Seed data for the Coop Connect prototype.
// Everything here is mock/demo data — no real backend. The app persists
// working state to localStorage so a demo survives a page refresh.

export const CATEGORIES = [
  { id: 'cleaning', label: 'Home Cleaning', rate: 449, unit: 'per visit' },
  { id: 'plumbing', label: 'Plumbing & Repair', rate: 349, unit: 'per visit' },
  { id: 'electrical', label: 'Electrical Work', rate: 399, unit: 'per visit' },
  { id: 'gardening', label: 'Gardening & Outdoor', rate: 299, unit: 'per visit' },
  { id: 'eldercare', label: 'Elder & Community Care', rate: 599, unit: 'per visit' },
  { id: 'tutoring', label: 'Tutoring & Errands', rate: 249, unit: 'per hour' },
]

export const SEED_WORKERS = [
  { id: 'w1', name: 'Meena Kumari', skills: ['cleaning', 'eldercare'], rating: 4.8, hoursThisWeek: 6, completedJobs: 142, joined: '2024' },
  { id: 'w2', name: 'Raghav Iyer', skills: ['plumbing', 'electrical'], rating: 4.6, hoursThisWeek: 11, completedJobs: 98, joined: '2024' },
  { id: 'w3', name: 'Farida Sheikh', skills: ['tutoring', 'eldercare'], rating: 4.9, hoursThisWeek: 3, completedJobs: 76, joined: '2025' },
  { id: 'w4', name: 'Suresh Pillai', skills: ['gardening', 'electrical'], rating: 4.5, hoursThisWeek: 8, completedJobs: 121, joined: '2023' },
  { id: 'w5', name: 'Ananya Das', skills: ['cleaning', 'gardening'], rating: 4.7, hoursThisWeek: 2, completedJobs: 54, joined: '2025' },
  { id: 'w6', name: 'Deepak Rana', skills: ['plumbing', 'tutoring'], rating: 4.4, hoursThisWeek: 14, completedJobs: 167, joined: '2023' },
]

export const SEED_PROPOSALS = [
  {
    id: 'p1',
    title: 'Lower the platform commission from 10% to 8%',
    description:
      'Reduce the cooperative\u2019s commission on completed bookings to grow member take-home pay, funded by higher booking volume this quarter.',
    votesFor: ['w2', 'w4', 'w6'],
    votesAgainst: ['w1'],
    status: 'open',
  },
  {
    id: 'p2',
    title: 'Add a night-shift fairness multiplier',
    description:
      'Give a small matching-priority boost to members who take bookings after 8pm, since fewer workers are available then.',
    votesFor: ['w1', 'w3', 'w5'],
    votesAgainst: [],
    status: 'open',
  },
  {
    id: 'p3',
    title: 'Fund a shared tool-and-equipment locker',
    description:
      'Use 5% of the quarterly profit pool to buy shared plumbing and electrical equipment members can borrow instead of buying individually.',
    votesFor: ['w1', 'w2', 'w3', 'w4', 'w5', 'w6'],
    votesAgainst: [],
    status: 'passed',
  },
]

export const FLOW_STEPS = [
  { key: 'request', label: 'Booking request', blurb: 'A member of the public requests a service through the app.' },
  { key: 'match', label: 'Fair matching', blurb: 'The engine ranks eligible workers by rating, proximity, and rest-time fairness.' },
  { key: 'delivery', label: 'Service delivery', blurb: 'The matched worker completes the job and marks it done.' },
  { key: 'split', label: 'Commission split', blurb: 'Payment splits automatically: worker share and cooperative share.' },
  { key: 'pool', label: 'Profit pool', blurb: 'The cooperative share accumulates in a shared, capped pool.' },
  { key: 'dividend', label: 'Dividend + voting', blurb: 'Members vote on pool use and receive activity-weighted dividends.' },
]
