export default function Login({ onLogin }) {
  const accounts = [
    { role: "customer", name: "Priya Sharma", email: "priya@demo.com", desc: "Book home services, track bookings, SOS safety feature", color: "#e8f4ec", border: "#1a3a2a", icon: "👤" },
    { role: "worker", name: "Meena Kumari", email: "meena@demo.com", desc: "View tasks, earnings, governance voting, cooperative wallet", color: "#fef9ec", border: "#8b6914", icon: "🔧" },
    { role: "admin", name: "Admin", email: "admin@demo.com", desc: "Platform dashboard, workers, bookings, welfare management", color: "#f0eeff", border: "#4a3a9a", icon: "⚙️" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#f6f4ef", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ marginBottom: "3rem", textAlign: "center" }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>✦</div>
        <h1 style={{ fontSize: 32, fontWeight: 600, color: "#1a3a2a", margin: "0 0 8px" }}>Coop Connect</h1>
        <p style={{ color: "#666", margin: 0, fontSize: 16 }}>A worker-owned home services cooperative — SIH26089 · Hexanova</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, maxWidth: 920, width: "100%" }}>
        {accounts.map(a => (
          <div key={a.role} style={{ background: "#fff", borderRadius: 16, padding: "2rem", border: `1px solid #e0ddd6`, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>{a.icon}</div>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", color: "#999", marginBottom: 4, textTransform: "uppercase" }}>{a.role}</div>
            <div style={{ fontSize: 18, fontWeight: 600, color: "#1a1a1a", marginBottom: 4 }}>{a.name}</div>
            <div style={{ fontSize: 13, color: "#888", marginBottom: 12 }}>{a.email}</div>
            <div style={{ fontSize: 13, color: "#555", lineHeight: 1.6, marginBottom: 20, minHeight: 48 }}>{a.desc}</div>
            <button onClick={() => onLogin(a.role)} style={{
              width: "100%", padding: "12px", background: "#1a3a2a", color: "#fff",
              border: "none", borderRadius: 10, fontSize: 15, fontWeight: 500, cursor: "pointer",
              fontFamily: "inherit", transition: "background 0.15s"
            }}>
              Sign in as {a.name.split(" ")[0]}
            </button>
          </div>
        ))}
      </div>

      <p style={{ marginTop: "2.5rem", fontSize: 12, color: "#aaa" }}>Prototype for SIH26089 · Hexanova · all figures are simulated for demonstration.</p>
    </div>
  );
}
