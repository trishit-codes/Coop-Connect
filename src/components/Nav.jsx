import { useApp } from "../context/AppContext";

export default function Nav({ tabs, activeTab, setTab, userName, role }) {
  const { logout } = useApp();
  return (
    <header style={{ background: "#fff", borderBottom: "1px solid #e8e5de", position: "sticky", top: 0, zIndex: 100 }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 2rem", display: "flex", alignItems: "center", gap: "2rem", height: 60 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 17, color: "#1a3a2a", flexShrink: 0 }}>
          <span style={{ fontSize: 20 }}>✦</span> Coop Connect
        </div>
        <nav style={{ display: "flex", gap: "0.25rem", flex: 1 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              background: activeTab === t.id ? "#1a3a2a" : "transparent",
              color: activeTab === t.id ? "#fff" : "#555",
              border: "none", borderRadius: 20, padding: "6px 16px",
              fontFamily: "inherit", fontSize: 14, cursor: "pointer", fontWeight: activeTab === t.id ? 500 : 400,
              transition: "all 0.15s"
            }}>{t.label}</button>
          ))}
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
          <span style={{ fontSize: 13, color: "#888", background: "#f5f3ee", padding: "4px 10px", borderRadius: 12 }}>{role}</span>
          <span style={{ fontSize: 14, fontWeight: 500, color: "#333" }}>{userName}</span>
          <button onClick={logout} style={{ fontSize: 13, color: "#888", background: "none", border: "1px solid #e0ddd6", borderRadius: 8, padding: "4px 12px", cursor: "pointer", fontFamily: "inherit" }}>Sign out</button>
        </div>
      </div>
    </header>
  );
}
