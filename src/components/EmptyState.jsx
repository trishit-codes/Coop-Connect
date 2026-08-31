export default function EmptyState({ title, body, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--color-line)] px-6 py-12 text-center">
      <p className="font-display text-lg" style={{ color: 'var(--color-forest-900)' }}>{title}</p>
      {body && <p className="mx-auto mt-2 max-w-sm text-sm text-ink/60">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
