export default function StatCard({ label, value, sublabel }) {
  return (
    <div className="rounded-2xl border border-[var(--color-line)] bg-white p-5">
      <p className="text-sm text-ink/60">{label}</p>
      <p className="mt-1 font-display text-3xl font-medium text-forest-900" style={{ color: 'var(--color-forest-900)' }}>
        {value}
      </p>
      {sublabel && <p className="mt-1 text-xs text-ink/50">{sublabel}</p>}
    </div>
  )
}
