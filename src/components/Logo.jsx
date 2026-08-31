// A hub-and-spoke mark: six members around a shared center — the cooperative
// structure the product is built on. Deliberately not a generic circular logomark.
export default function Logo({ className = 'h-8 w-8' }) {
  const nodes = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2
    return { x: 16 + Math.cos(angle) * 11, y: 16 + Math.sin(angle) * 11 }
  })
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      {nodes.map((n, i) => (
        <line key={i} x1="16" y1="16" x2={n.x} y2={n.y} stroke="var(--color-gold-500)" strokeWidth="1.4" />
      ))}
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r="2.6" fill="var(--color-forest-800)" />
      ))}
      <circle cx="16" cy="16" r="4.2" fill="var(--color-gold-500)" />
    </svg>
  )
}
