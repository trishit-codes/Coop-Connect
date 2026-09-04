import { useState } from "react";
import Nav from "../components/Nav";
import { useApp } from "../context/AppContext";

const TABS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "workers", label: "Workers" },
  { id: "customers", label: "Customers" },
  { id: "bookings", label: "Bookings" },
  { id: "pool", label: "Pool & Payouts" },
  { id: "governance", label: "Governance" },
  { id: "welfare", label: "Welfare" },
];

export default function AdminView() {
  const { appState, updateState } = useApp();
  const [tab, setTab] = useState("dashboard");
  const [bookingFilter, setBookingFilter] = useState("all");

  const { bookings, workers, customers, proposals, sosIncidents, solidarityPool } = appState;
  const totalRevenue = bookings.filter(b => b.paid).reduce((s, b) => s + b.price, 0);
  const totalCommission = bookings.filter(b => b.commission).reduce((s, b) => s + (b.commission || 0), 0);
  const activeWorkers = workers.filter(w => w.status === "active").length;

  const toggleWorkerStatus = (id) => {
    updateState(s => ({
      ...s,
      workers: s.workers.map(w => w.id === id ? { ...w, status: w.status === "active" ? "suspended" : "active" } : w),
    }));
  };

  const resolveIncident = (id) => {
    updateState(s => ({
      ...s,
      sosIncidents: s.sosIncidents.map(i => i.id === id ? { ...i, status: "Resolved" } : i),
    }));
  };

  const handleProposalAction = (id, action) => {
    updateState(s => ({
      ...s,
      proposals: s.proposals.map(p => p.id === id ? { ...p, status: action } : p),
    }));
  };

  const runPayout = () => {
    const payout = Math.round(solidarityPool * 0.4);
    updateState(s => ({ ...s, solidarityPool: s.solidarityPool - payout }));
  };

  const filteredBookings = bookingFilter === "all" ? bookings : bookings.filter(b => b.status === bookingFilter);
  const statusColors = { in_progress: "#1a6640", matched: "#8b6914", completed: "#555" };
  const statusLabels = { in_progress: "In progress", matched: "Matched", completed: "Completed" };

  return (
    <div style={{ minHeight: "100vh", background: "#f6f4ef" }}>
      <Nav tabs={TABS} activeTab={tab} setTab={setTab} userName="Admin" role="Admin" />
      <div style={{ maxWidth: 1050, margin: "0 auto", padding: "2.5rem 2rem" }}>

        {tab === "dashboard" && (
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 4 }}>Platform dashboard</h1>
            <p style={{ color: "#666", marginBottom: 24 }}>Real-time overview of all activity on Coop Connect.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 32 }}>
              {[
                { label: "Total bookings", value: bookings.length },
                { label: "Platform revenue", value: "₹" + totalCommission.toLocaleString() },
                { label: "Active workers", value: activeWorkers },
                { label: "Solidarity pool", value: "₹" + solidarityPool },
              ].map(c => (
                <div key={c.label} style={statCard}>
                  <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>{c.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 600, color: "#1a1a1a" }}>{c.value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div style={card}>
                <h2 style={cardTitle}>Recent bookings</h2>
                {bookings.slice(0, 5).map(b => (
                  <div key={b.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f0ede6", fontSize: 13 }}>
                    <div>
                      <span style={{ fontWeight: 500 }}>{b.service}</span>
                      <span style={{ color: "#aaa", marginLeft: 8 }}>· {b.worker}</span>
                    </div>
                    <div style={{ display: "flex", gap: 10, color: "#888" }}>
                      <span>₹{b.price}</span>
                      <span style={{ color: statusColors[b.status] || "#888" }}>{statusLabels[b.status] || b.status}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div style={card}>
                <h2 style={cardTitle}>Worker performance</h2>
                {workers.slice(0, 5).map(w => (
                  <div key={w.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f0ede6", fontSize: 13 }}>
                    <span style={{ fontWeight: 500 }}>{w.name}</span>
                    <div style={{ display: "flex", gap: 10, color: "#888" }}>
                      <span>★ {w.rating}</span>
                      <span>{w.jobs} jobs</span>
                      <span style={{ color: w.status === "active" ? "#1a6640" : "#dc2626" }}>{w.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {sosIncidents.filter(i => i.status === "Active").length > 0 && (
              <div style={{ marginTop: 20, background: "#fee2e2", border: "1px solid #fca5a5", borderRadius: 12, padding: "1rem 1.5rem" }}>
                <div style={{ fontWeight: 600, color: "#dc2626", marginBottom: 4 }}>🆘 Active SOS incidents — {sosIncidents.filter(i => i.status === "Active").length} unresolved</div>
                <button onClick={() => setTab("welfare")} style={{ fontSize: 13, color: "#dc2626", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textDecoration: "underline", padding: 0 }}>View in Welfare tab →</button>
              </div>
            )}
          </div>
        )}

        {tab === "workers" && (
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 24 }}>Workers</h1>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: 12, overflow: "hidden", border: "1px solid #e8e5de" }}>
              <thead>
                <tr style={{ background: "#f6f4ef" }}>
                  {["Name", "Skills", "Rating", "Jobs", "Earnings", "Hours/wk", "Status", "Action"].map(h => (
                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, color: "#888", fontWeight: 500, borderBottom: "1px solid #e8e5de" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {workers.map(w => (
                  <tr key={w.id}>
                    <td style={td}><strong style={{ fontSize: 14 }}>{w.name}</strong></td>
                    <td style={td}><span style={{ fontSize: 12, color: "#666" }}>{w.skills.join(", ")}</span></td>
                    <td style={td}>★ {w.rating}</td>
                    <td style={td}>{w.jobs}</td>
                    <td style={td}>₹{w.earnings.toLocaleString()}</td>
                    <td style={td}>{w.hoursThisWeek}h</td>
                    <td style={td}>
                      <span style={{ fontSize: 12, padding: "3px 10px", borderRadius: 20, background: w.status === "active" ? "#e8f4ec" : "#fee2e2", color: w.status === "active" ? "#1a6640" : "#dc2626" }}>{w.status}</span>
                    </td>
                    <td style={td}>
                      <button onClick={() => toggleWorkerStatus(w.id)} style={{ fontSize: 12, padding: "5px 12px", border: `1px solid ${w.status === "active" ? "#dc2626" : "#1a6640"}`, color: w.status === "active" ? "#dc2626" : "#1a6640", background: "#fff", borderRadius: 8, cursor: "pointer", fontFamily: "inherit" }}>
                        {w.status === "active" ? "Suspend" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "customers" && (
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 24 }}>Customers</h1>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: 12, overflow: "hidden", border: "1px solid #e8e5de" }}>
              <thead>
                <tr style={{ background: "#f6f4ef" }}>
                  {["Name", "Email", "Bookings", "Total spent", "Flags"].map(h => (
                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, color: "#888", fontWeight: 500, borderBottom: "1px solid #e8e5de" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {customers.map(c => (
                  <tr key={c.id}>
                    <td style={td}><strong style={{ fontSize: 14 }}>{c.name}</strong></td>
                    <td style={td}><span style={{ fontSize: 13, color: "#888" }}>{c.email}</span></td>
                    <td style={td}>{c.bookings}</td>
                    <td style={td}>₹{c.totalSpent.toLocaleString()}</td>
                    <td style={td}>
                      {c.flags > 0 ? <span style={{ fontSize: 12, padding: "3px 10px", borderRadius: 20, background: "#fee2e2", color: "#dc2626" }}>⚠️ {c.flags} flag{c.flags > 1 ? "s" : ""}</span> : <span style={{ color: "#aaa", fontSize: 13 }}>None</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "bookings" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h1 style={{ fontSize: 26, fontWeight: 600, margin: 0 }}>All bookings</h1>
              <select value={bookingFilter} onChange={e => setBookingFilter(e.target.value)} style={{ padding: "8px 14px", border: "1px solid #e0ddd6", borderRadius: 8, fontSize: 14, fontFamily: "inherit", background: "#fff" }}>
                <option value="all">All statuses</option>
                <option value="in_progress">In progress</option>
                <option value="matched">Matched</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: 12, overflow: "hidden", border: "1px solid #e8e5de" }}>
              <thead>
                <tr style={{ background: "#f6f4ef" }}>
                  {["Service", "Worker", "Price", "Coop fee", "Status", "Paid", "Reviewed"].map(h => (
                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, color: "#888", fontWeight: 500, borderBottom: "1px solid #e8e5de" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map(b => (
                  <tr key={b.id}>
                    <td style={td}><strong style={{ fontSize: 14 }}>{b.service}</strong></td>
                    <td style={td}><span style={{ fontSize: 13 }}>{b.worker}</span></td>
                    <td style={td}>₹{b.price}</td>
                    <td style={td}>{b.commission ? `₹${b.commission}` : "—"}</td>
                    <td style={td}><span style={{ fontSize: 12, padding: "3px 10px", borderRadius: 20, background: b.status === "completed" ? "#f0f0f0" : b.status === "in_progress" ? "#e8f4ec" : "#fef9ec", color: statusColors[b.status] || "#888" }}>{statusLabels[b.status] || b.status}</span></td>
                    <td style={td}>{b.paid ? <span style={{ color: "#1a6640" }}>✓ Paid</span> : <span style={{ color: "#888" }}>Pending</span>}</td>
                    <td style={td}>{b.reviewed ? <span style={{ color: "#1a6640" }}>★ {b.rating}</span> : <span style={{ color: "#aaa" }}>—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "pool" && (
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 24 }}>Pool & Payouts</h1>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
              {[
                { label: "Solidarity pool balance", value: "₹" + solidarityPool },
                { label: "Workers eligible", value: appState.workers.filter(w => w.hoursThisWeek >= 2).length },
                { label: "Last payout total", value: "₹327" },
              ].map(c => (
                <div key={c.label} style={statCard}>
                  <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>{c.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 600, color: "#1a1a1a" }}>{c.value}</div>
                </div>
              ))}
            </div>

            <div style={card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div>
                  <h2 style={{ ...cardTitle, marginBottom: 4 }}>Run dividend distribution</h2>
                  <p style={{ margin: 0, fontSize: 13, color: "#666" }}>Distributes the pool proportionally and equally to all eligible members (≥2 hours this week). No one member takes more than 40%.</p>
                </div>
                <button onClick={runPayout} style={{ background: "#e6a817", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", flexShrink: 0, marginLeft: 16 }}>
                  Run payout on ₹{solidarityPool}
                </button>
              </div>
              <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 10 }}>Eligible workers</h3>
              {appState.workers.filter(w => w.hoursThisWeek >= 2).map(w => (
                <div key={w.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f0ede6", fontSize: 14 }}>
                  <span>{w.name}</span>
                  <span style={{ color: "#888" }}>{w.hoursThisWeek}h this week · estimated ₹{Math.round(solidarityPool * 0.2 / appState.workers.filter(w => w.hoursThisWeek >= 2).length)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "governance" && (
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 24 }}>Governance</h1>
            {proposals.map(p => (
              <div key={p.id} style={card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 500 }}>{p.title}</h3>
                    <p style={{ margin: 0, fontSize: 13, color: "#666", lineHeight: 1.6 }}>{p.description}</p>
                  </div>
                  <span style={{ fontSize: 12, padding: "3px 10px", borderRadius: 20, marginLeft: 12, flexShrink: 0, background: p.status === "passed" ? "#e8f4ec" : p.status === "rejected" ? "#fee2e2" : "#f6f4ef", color: p.status === "passed" ? "#1a6640" : p.status === "rejected" ? "#dc2626" : "#888" }}>{p.status}</span>
                </div>
                <div style={{ margin: "12px 0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#888", marginBottom: 4 }}>
                    <span>{p.votesFor} for</span><span>{p.votesAgainst} against</span>
                  </div>
                  <div style={{ height: 6, background: "#e8e5de", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(p.votesFor / Math.max(p.votesFor + p.votesAgainst, 1)) * 100}%`, background: "#1a3a2a", borderRadius: 3 }} />
                  </div>
                </div>
                {p.status === "active" && (
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => handleProposalAction(p.id, "passed")} style={{ fontSize: 13, padding: "6px 14px", background: "#e8f4ec", color: "#1a6640", border: "1px solid #b8d9c4", borderRadius: 8, cursor: "pointer", fontFamily: "inherit" }}>Approve</button>
                    <button onClick={() => handleProposalAction(p.id, "rejected")} style={{ fontSize: 13, padding: "6px 14px", background: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5", borderRadius: 8, cursor: "pointer", fontFamily: "inherit" }}>Reject</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "welfare" && (
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Welfare management</h1>
            <p style={{ color: "#666", marginBottom: 24 }}>Monitor worker wellbeing, SOS incidents, and flag concerns.</p>

            <div style={{ ...card, marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <h2 style={cardTitle}>SOS incident log {sosIncidents.filter(i => i.status === "Active").length > 0 && <span style={{ fontSize: 13, background: "#fee2e2", color: "#dc2626", padding: "2px 8px", borderRadius: 10, marginLeft: 8 }}>● {sosIncidents.filter(i => i.status === "Active").length} active</span>}</h2>
              </div>
              {sosIncidents.length === 0 ? (
                <div style={{ color: "#aaa", fontSize: 14, padding: "1rem 0" }}>No SOS incidents recorded.</div>
              ) : sosIncidents.map(i => (
                <div key={i.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #f0ede6" }}>
                  <div>
                    <div style={{ fontWeight: 500, color: i.status === "Active" ? "#dc2626" : "#333", fontSize: 14 }}>🆘 Incident {i.id}</div>
                    <div style={{ fontSize: 13, color: "#888" }}>Customer: {i.customer} · {i.location} · {i.timestamp}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 12, padding: "3px 10px", borderRadius: 20, background: i.status === "Active" ? "#fee2e2" : "#e8f4ec", color: i.status === "Active" ? "#dc2626" : "#1a6640" }}>{i.status}</span>
                    {i.status === "Active" && <button onClick={() => resolveIncident(i.id)} style={{ fontSize: 13, padding: "5px 12px", background: "#1a3a2a", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontFamily: "inherit" }}>Resolve</button>}
                  </div>
                </div>
              ))}
            </div>

            <div style={card}>
              <h2 style={cardTitle}>Workers flagged for low activity</h2>
              {appState.workers.filter(w => w.hoursThisWeek === 0).map(w => (
                <div key={w.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f0ede6", fontSize: 14 }}>
                  <div>
                    <span style={{ fontWeight: 500 }}>{w.name}</span>
                    <span style={{ fontSize: 12, color: "#888", marginLeft: 8 }}>0 hours this week</span>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <span style={{ fontSize: 12, padding: "3px 10px", borderRadius: 20, background: w.status === "active" ? "#fef9ec" : "#fee2e2", color: w.status === "active" ? "#8b6914" : "#dc2626" }}>
                      {w.status === "active" ? "Inactive" : "Suspended"}
                    </span>
                    <button style={{ fontSize: 12, padding: "4px 10px", border: "1px solid #e0ddd6", borderRadius: 8, background: "#fff", cursor: "pointer", fontFamily: "inherit", color: "#555" }}>Check in</button>
                  </div>
                </div>
              ))}
              {appState.workers.filter(w => w.hoursThisWeek === 0).length === 0 && (
                <div style={{ color: "#aaa", fontSize: 14, padding: "1rem 0" }}>All workers are active this week.</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const statCard = { background: "#fff", borderRadius: 12, padding: "1.25rem 1.5rem", border: "1px solid #e8e5de" };
const card = { background: "#fff", borderRadius: 14, padding: "1.5rem", border: "1px solid #e8e5de", marginBottom: 16 };
const cardTitle = { fontSize: 16, fontWeight: 500, margin: "0 0 12px" };
const td = { padding: "12px 16px", borderBottom: "1px solid #f0ede6", fontSize: 14, verticalAlign: "middle" };
const statusColors = { in_progress: "#1a6640", matched: "#8b6914", completed: "#555" };
const statusLabels = { in_progress: "In progress", matched: "Matched", completed: "Completed" };
