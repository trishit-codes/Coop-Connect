import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Handshake, ScaleIcon, ShieldCheck, Vote } from 'lucide-react'
import Logo from '../components/Logo'
import { FLOW_STEPS } from '../data/seed'

const FEATURES = [
  {
    icon: Handshake,
    title: 'Worker-owned membership',
    body: 'Every service provider is a member-owner, not a contractor working for a platform they have no stake in.',
  },
  {
    icon: ScaleIcon,
    title: 'Smart, fair task matching',
    body: 'Bookings rotate toward members who\u2019ve worked less this week, not just whoever taps accept first.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent profit-sharing',
    body: 'A 10% commission — well under the industry\u2019s 20\u201330% — funds a capped, shared pool with visible math.',
  },
  {
    icon: Vote,
    title: 'Cooperative governance',
    body: 'Commission rates, fairness rules, and pool spending are decided by member vote, not head office.',
  },
]

export default function Landing() {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setActive((a) => (a + 1) % FLOW_STEPS.length), 1900)
    return () => clearInterval(id)
  }, [])

  return (
    <div>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
        <div className="flex items-center gap-2">
          <Logo />
          <span className="font-display text-lg font-medium" style={{ color: 'var(--color-forest-900)' }}>
            Coop Connect
          </span>
        </div>
        <Link
          to="/app"
          className="rounded-full border border-[var(--color-forest-900)] px-4 py-2 text-sm font-semibold"
          style={{ color: 'var(--color-forest-900)' }}
        >
          Open the prototype
        </Link>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-20">
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--color-gold-600)' }}>
            SIH26089 · Cooperative Gig Services Platform
          </p>
          <h1 className="mt-3 font-display text-4xl font-medium leading-[1.1] sm:text-5xl" style={{ color: 'var(--color-forest-900)' }}>
            Household and community services, run by the people who do the work.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-ink/70">
            Coop Connect matches customers with home-service workers who fairly share ownership,
            earnings, and a say in how the platform is run — instead of handing 20&ndash;30% of every
            booking to a company with no stake in either side.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/app"
              className="rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
              style={{ background: 'var(--color-forest-900)' }}
            >
              Try the live prototype
            </Link>
            <a
              href="#how-it-works"
              className="rounded-full px-5 py-2.5 text-sm font-semibold"
              style={{ color: 'var(--color-forest-900)', border: '1px solid var(--color-line)' }}
            >
              See how it works
            </a>
          </div>
        </div>

        {/* Live sequence visual — the flow is genuinely a sequence, so numbering earns its place */}
        <div id="how-it-works" className="rounded-3xl border border-[var(--color-line)] bg-white p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">One booking, end to end</p>
          <ol className="mt-4 space-y-0">
            {FLOW_STEPS.map((step, i) => (
              <li key={step.key} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-500"
                    style={{
                      background: i === active ? 'var(--color-gold-500)' : 'var(--color-mist)',
                      color: i === active ? 'white' : 'var(--color-ink)',
                    }}
                  >
                    {i + 1}
                  </span>
                  {i < FLOW_STEPS.length - 1 && (
                    <span className="w-px flex-1" style={{ background: 'var(--color-line)', minHeight: '1.5rem' }} />
                  )}
                </div>
                <div className="pb-5">
                  <p
                    className="text-sm font-semibold transition-colors duration-500"
                    style={{ color: i === active ? 'var(--color-forest-900)' : 'inherit' }}
                  >
                    {step.label}
                  </p>
                  <p className="mt-0.5 text-xs text-ink/55">{step.blurb}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="font-display text-2xl font-medium" style={{ color: 'var(--color-forest-900)' }}>
          What makes it a cooperative, not just an app
        </h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex gap-4">
              <f.icon className="mt-1 h-5 w-5 shrink-0" style={{ color: 'var(--color-gold-600)' }} />
              <div>
                <p className="font-semibold" style={{ color: 'var(--color-forest-900)' }}>
                  {f.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink/65">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Impact */}
      <section className="border-t border-[var(--color-line)]" style={{ background: 'var(--color-forest-950)' }}>
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="font-display text-2xl font-medium text-white">Who this changes things for</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <p className="text-sm font-semibold text-white/90">Workers</p>
              <ul className="mt-3 space-y-2 text-sm text-white/65">
                <li>Fair wages instead of a race to accept the next job</li>
                <li>A real vote in how the platform they depend on is run</li>
                <li>A shared pool that acts as a safety net between bookings</li>
              </ul>
            </div>
            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <p className="text-sm font-semibold text-white/90">Customers</p>
              <ul className="mt-3 space-y-2 text-sm text-white/65">
                <li>Lower commission means more competitive pricing</li>
                <li>Ratings and rotation keep quality and availability consistent</li>
                <li>An ethical alternative to extractive corporate apps</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-8 text-xs text-ink/40">
        Team Hexanova · SIH 2026 · Problem Statement SIH26089 — this is a working prototype, all data is simulated.
      </footer>
    </div>
  )
}
