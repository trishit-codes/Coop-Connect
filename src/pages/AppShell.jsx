import { Outlet } from 'react-router-dom'
import NavBar from '../components/NavBar'

export default function AppShell() {
  return (
    <div className="min-h-dvh" style={{ background: 'var(--color-mist)' }}>
      <NavBar />
      <main className="mx-auto max-w-6xl px-5 py-8">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-6xl px-5 pb-10 pt-4 text-xs text-ink/40">
        Prototype for SIH26089 · Hexanova · all figures are simulated for demonstration.
      </footer>
    </div>
  )
}
