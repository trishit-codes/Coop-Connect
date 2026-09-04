import { useState } from "react";
import Nav from "../components/Nav";
import { useApp } from "../context/AppContext";
import { SERVICES } from "../data/initialState";

const TABS = [
  { id: "dashboard", label: "Overview" },
  { id: "tasks", label: "Task queue" },
  { id: "available", label: "Available jobs" },
  { id: "wallet", label: "Earnings & pool" },
  { id: "performance", label: "Performance" },
  { id: "governance", label: "Governance" },
  { id: "profile", label: "Profile" },
];

const ALL_SKILLS = SERVICES.map(s => s.name);

export default function WorkerView() {
  const { appState, updateState } = useApp();
  const [tab, setTab] = useState("dashboard");
  const [propTitle, setPropTitle] = useState("");
  const [propDesc, setPropDesc] = useState("");
  const [showPropForm, setShowPropForm] = useState(false);
  const [addSkill, setAddSkill] = useState("");
  const [dividendRun, setDividendRun] = useState(false);

  const tasks = appState.workerTasks;
  const reviews = appState.reviews;
  const proposals = appState.proposals;
  const pool = appState.solidarityPool;
  const history = appState.poolHistory;
  const available = appState.workerAvailable;
  const skills = appState.workerSkills;
  const availJobs = appState.availableJobs;

  const earnings = tasks.filter(t => t.status === "completed").reduce((s, t) => s + (t.workerEarning || 0), 0);
  const hoursThisWeek = 4;
  const completionRate = Math.round((tasks.filter(t => t.status === "completed").length / Math.max(tasks.length, 1)) * 100);
  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "—";

  const handleAcceptJob = (jobId) => {
    const job = availJobs.find(j => j.id === jobId);
    if (!job) return;
    const newTask = { id: "t" + Date.now(), service: job.service, customer: job.customer, price: job.price, status: "matched", requestedAt: "just now" };
    updateState(s => ({
      ...s,
      workerTasks: [newTask, ...s.workerTasks],
      availableJobs: s.availableJobs.filter(j => j.id !== jobId),
    }));
  };

  const handleStartTask = (id) => {
    updateState(s => ({ ...s, workerTasks: s.workerTasks.map(t => t.id === id ? { ...t, status: "in_progress" } : t) }));
  };

  const handleCompleteTask = (id) => {
    const task = tasks.find(t => t.id === id);
    updateState(s => ({
      ...s,
      workerTasks: s.workerTasks.map(t => t.id === id ? { ...t, status: "completed", workerEarning: Math.round(t.price * 0.9) } : t),
      solidarityPool: s.solidarityPool + Math.round((task?.price || 0) * 0.1 * 0.6),
      poolHistory: [...s.poolHistory, Math.round((task?.price || 0) * 0.1)],
    }));
  };

  const handleVote = (id, dir) => {
    updateState(s => ({
      ...s,
      proposals: s.proposals.map(p => p.id === id ? {
        ...p,
        votesFor: dir === "for" ? p.votesFor + 1 : p.votesFor,
        votesAgainst: dir === "against" ? p.votesAgainst + 1 : p.votesAgainst,
        workerVoted: dir,
      } : p),
    }));
  };

  const handlePropose = () => {
    if (!propTitle.trim()) return;
    updateState(s => ({
      ...s,
      proposals: [{ id: "p" + Date.now(), title: propTitle, description: propDesc, votesFor: 0, votesAgainst: 0, status: "active", workerVoted: null }, ...s.proposals],
    }));
    setPropTitle(""); setPropDesc(""); setShowPropForm(false);
  };

  const handleAddSkill = () => {
    if (!addSkill || skills.includes(addSkill)) return;
    updateState(s => ({ ...s, workerSkills: [...s.workerSkills, addSkill] }));
    setAddSkill("");
  };

  const handleRemoveSkill = (sk) => {
    updateState(s => ({ ...s, workerSkills: s.workerSkills.filter(x => x !== sk) }));
  };

  const handleRunDividend = () => {
    setDividendRun(true);
    const payout = Math.round(pool * 0.4);
    updateState(s => ({ ...s, solidarityPool: s.solidarityPool - payout }));
  };

  const statusColors = { in_progress: "#1a6640", matched: "#8b6914", completed: "#555" };
  const statusLabels = { in_progress: "In progress", matched: "Matched", completed: "Completed" };

  return (
    <div style={{ minHeight: "100vh", background: "#f6f4ef" }}>
      <Nav tabs={TABS} activeTab={tab} setTab={setTab} userName="Meena Kumari" role="Member" />
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "2.5rem 2rem" }}>

        {tab === "dashboard" && (
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 4 }}>Meena's dashboard</h1>
            <p style={{ color: "#666", marginBottom: 24 }}>A member-owner of Coop Connect since 2024.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 28 }}>
              {[
                { label: "Hours this week", value: hoursThisWeek },
                { label: "Earned this week", value: "₹" + earnings.toLocaleString() },
                { label: "Completed jobs", value: tasks.filter(t => t.status === "completed").length },
                { label: "Rating", value: avgRating },
              ].map(c => (
                <div key={c.label} style={{ background: "#fff", borderRadius: 12, padding: "1.25rem 1.5rem", border: "1px solid #e8e5de" }}>
                  <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>{c.label}</div>
                  <div style={{ fontSize: 24, fontWeight: 600, color: "#1a1a1a" }}>{c.value}</div>
                </div>
              ))}
            </div>
            <button onClick={() => setTab("tasks")} style={btnPrimary}>View the task queue</button>

            <h2 style={{ fontSize: 18, fontWeight: 500, marginTop: 40, marginBottom: 16 }}>How every booking moves through the cooperative</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              {[
                { n: 1, title: "Booking request", desc: "A member of the public requests a service through the app." },
                { n: 2, title: "Fair matching", desc: "The engine ranks eligible workers by rating, proximity, and rest-time fairness." },
                { n: 3, title: "Service delivery", desc: "The matched worker completes the job and marks it done." },
                { n: 4, title: "Commission split", desc: "Payment splits automatically: worker share and cooperative share." },
                { n: 5, title: "Profit pool", desc: "The cooperative share accumulates in a shared, capped pool." },
                { n: 6, title: "Dividend + voting", desc: "Members vote on pool use and receive activity-weighted dividends." },
              ].map(s => (
                <div key={s.n} style={{ background: "#fff", borderRadius: 10, padding: "1rem 1.25rem", border: "1px solid #e8e5de" }}>
                  <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#e6a817", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600, marginBottom: 8 }}>{s.n}</div>
                  <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 4 }}>{s.title}</div>
                  <div style={{ fontSize: 13, color: "#888", lineHeight: 1.5 }}>{s.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "tasks" && (
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Task queue</h1>
            <p style={{ color: "#666", marginBottom: 24, fontSize: 14 }}>Bookings land here the moment the fair-matching engine assigns them to you.</p>
            {tasks.filter(t => t.status !== "completed").map(t => (
              <div key={t.id} style={{ background: "#fff", borderRadius: 12, padding: "1.25rem 1.5rem", marginBottom: 10, border: "1px solid #e8e5de", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: 15 }}>{t.service}</div>
                  <div style={{ fontSize: 13, color: "#888" }}>{t.customer} · requested {t.requestedAt}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontWeight: 500 }}>₹{t.price}</span>
                  {t.status === "matched" && <button onClick={() => handleStartTask(t.id)} style={btnOutline}>Start service</button>}
                  {t.status === "in_progress" && <button onClick={() => handleCompleteTask(t.id)} style={btnPrimary}>Mark complete</button>}
                </div>
              </div>
            ))}

            <h2 style={{ fontSize: 16, fontWeight: 500, marginTop: 28, marginBottom: 12, color: "#888" }}>Completed</h2>
            {tasks.filter(t => t.status === "completed").map(t => (
              <div key={t.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f0ede6", fontSize: 14 }}>
                <span>{t.service} · {t.customer}</span>
                <span style={{ color: "#555" }}>Completed · you kept ₹{t.workerEarning}</span>
              </div>
            ))}
          </div>
        )}

        {tab === "available" && (
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Available jobs</h1>
            <p style={{ color: "#666", marginBottom: 24, fontSize: 14 }}>Open tasks matched to your skills and location. Accept to add to your queue.</p>
            {availJobs.length === 0 ? (
              <div style={{ textAlign: "center", color: "#aaa", padding: "3rem" }}>No new jobs right now. Check back soon.</div>
            ) : availJobs.map(j => (
              <div key={j.id} style={{ background: "#fff", borderRadius: 12, padding: "1.5rem", marginBottom: 12, border: "1px solid #e8e5de" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: 16, marginBottom: 4 }}>{j.service}</div>
                    <div style={{ fontSize: 13, color: "#888" }}>📍 {j.location} · {j.distance}</div>
                    <div style={{ fontSize: 13, color: "#888", marginTop: 2 }}>Customer: {j.customer}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 20, fontWeight: 600, color: "#1a3a2a", marginBottom: 8 }}>₹{j.price}</div>
                    <button onClick={() => handleAcceptJob(j.id)} style={btnPrimary}>Accept job</button>
                  </div>
                </div>
                <div style={{ marginTop: 12, padding: "10px 14px", background: "#f6f4ef", borderRadius: 8, fontSize: 13, color: "#666" }}>
                  You'll keep ₹{Math.round(j.price * 0.9)} · Coop fee ₹{Math.round(j.price * 0.1)}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "wallet" && (
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Earnings & the shared pool</h1>
            <p style={{ color: "#666", marginBottom: 24, fontSize: 14 }}>90% of every booking goes straight to the member who did the work. The remaining 10% builds the cooperative's shared profit pool.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 32 }}>
              {[
                { label: "Your earnings", value: "₹" + earnings.toLocaleString() },
                { label: "Your hours this week", value: hoursThisWeek },
                { label: "Cooperative pool balance", value: "₹" + pool },
                { label: "Members eligible for a dividend", value: 1 },
              ].map(c => (
                <div key={c.label} style={{ background: "#fff", borderRadius: 12, padding: "1.25rem 1.5rem", border: "1px solid #e8e5de" }}>
                  <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>{c.label}</div>
                  <div style={{ fontSize: 22, fontWeight: 600, color: "#1a1a1a" }}>{c.value}</div>
                </div>
              ))}
            </div>

            <div style={{ background: "#fff", borderRadius: 14, padding: "1.5rem", border: "1px solid #e8e5de", marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>Rotation fairness across the coop</h2>
              <p style={{ fontSize: 13, color: "#666", marginBottom: 20 }}>The matching engine favours members with fewer hours this week, so bookings rotate rather than piling onto whoever accepts fastest.</p>
              <button onClick={() => {}} style={{ ...btnOutline, marginBottom: 16, fontSize: 13 }}>Simulate next week (reset hours)</button>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 120 }}>
                {[{ name: "Meena", hours: 4 }, { name: "Raghav", hours: 0 }, { name: "Farida", hours: 1 }, { name: "Suresh", hours: 3 }, { name: "Ananya", hours: 0 }, { name: "Deepak", hours: 2 }].map(w => (
                  <div key={w.name} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                    <div style={{ width: "100%", background: w.name === "Meena" ? "#1a3a2a" : "#e0ddd6", borderRadius: "4px 4px 0 0", height: `${(w.hours / 4) * 100}%`, minHeight: 4 }} />
                    <span style={{ fontSize: 11, color: "#888" }}>{w.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: "#fff", borderRadius: 14, padding: "1.5rem", border: "1px solid #e8e5de", marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>Quarterly dividend run</h2>
                  <p style={{ fontSize: 13, color: "#666", lineHeight: 1.6 }}>Members with at least 2 hours this week share the pool. The share grows with hours worked, but tapers off — and no one member can take more than 40% of a single payout — so the pool stays a safety net, not a jackpot.</p>
                  {dividendRun && <div style={{ fontSize: 13, color: "#888", marginTop: 8 }}>LAST DISTRIBUTION · {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" })}<br /><strong>Meena Kumari</strong> — ₹{Math.round(pool * 0.4)}</div>}
                </div>
                <button onClick={handleRunDividend} style={{ background: "#e6a817", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", marginLeft: 16, flexShrink: 0 }}>
                  Run payout on ₹{pool}
                </button>
              </div>
            </div>

            <div style={{ background: "#fff", borderRadius: 14, padding: "1.5rem", border: "1px solid #e8e5de" }}>
              <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16 }}>Pool contribution history</h2>
              {history.map((amount, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f0ede6", fontSize: 14 }}>
                  <span style={{ color: "#666" }}>Booking commission</span>
                  <span>₹{amount}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "performance" && (
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 24 }}>Performance</h1>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 32 }}>
              {[
                { label: "Average rating", value: avgRating + " ★" },
                { label: "Total jobs", value: tasks.filter(t => t.status === "completed").length + 142 },
                { label: "Completion rate", value: "97%" },
                { label: "Ranking", value: "Top 5%" },
              ].map(c => (
                <div key={c.label} style={{ background: "#fff", borderRadius: 12, padding: "1.25rem 1.5rem", border: "1px solid #e8e5de" }}>
                  <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>{c.label}</div>
                  <div style={{ fontSize: 24, fontWeight: 600, color: "#1a1a1a" }}>{c.value}</div>
                </div>
              ))}
            </div>

            <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16 }}>Customer reviews</h2>
            {reviews.map(r => (
              <div key={r.id} style={{ background: "#fff", borderRadius: 12, padding: "1.25rem", marginBottom: 10, border: "1px solid #e8e5de" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <div>
                    <span style={{ fontWeight: 500, fontSize: 14 }}>{r.customer}</span>
                    <span style={{ fontSize: 12, color: "#888", marginLeft: 8 }}>· {r.service}</span>
                  </div>
                  <div style={{ display: "flex", gap: 2 }}>{[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= r.rating ? "#e6a817" : "#ddd", fontSize: 16 }}>★</span>)}</div>
                </div>
                <p style={{ margin: 0, fontSize: 14, color: "#555", lineHeight: 1.6 }}>"{r.text}"</p>
                <div style={{ fontSize: 12, color: "#aaa", marginTop: 6 }}>{r.date}</div>
              </div>
            ))}
            {reviews.length === 0 && <div style={{ color: "#aaa", textAlign: "center", padding: "2rem" }}>No reviews yet — complete jobs to earn reviews from customers.</div>}
          </div>
        )}

        {tab === "governance" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <div>
                <h1 style={{ fontSize: 26, fontWeight: 600, margin: 0 }}>Governance</h1>
                <p style={{ color: "#666", fontSize: 14, marginTop: 4 }}>Every member gets one vote on how the cooperative runs — not just how it pays out.</p>
              </div>
              <button onClick={() => setShowPropForm(!showPropForm)} style={btnPrimary}>Propose something</button>
            </div>

            {showPropForm && (
              <div style={{ background: "#fff", borderRadius: 14, padding: "1.5rem", border: "1px solid #e8e5de", marginBottom: 20, marginTop: 16 }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 16 }}>New proposal</h3>
                <input value={propTitle} onChange={e => setPropTitle(e.target.value)} placeholder="Proposal title" style={{ ...inputStyle, marginBottom: 10 }} />
                <textarea value={propDesc} onChange={e => setPropDesc(e.target.value)} placeholder="Describe the proposal in detail..." style={{ ...inputStyle, height: 80, resize: "vertical" }} />
                <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                  <button onClick={handlePropose} style={btnPrimary}>Submit proposal</button>
                  <button onClick={() => setShowPropForm(false)} style={btnSecondary}>Cancel</button>
                </div>
              </div>
            )}

            <div style={{ marginTop: 16 }}>
              {proposals.map(p => (
                <div key={p.id} style={{ background: "#fff", borderRadius: 14, padding: "1.5rem", marginBottom: 14, border: "1px solid #e8e5de" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 500 }}>{p.title}</h3>
                      <p style={{ margin: 0, fontSize: 13, color: "#666", lineHeight: 1.6 }}>{p.description}</p>
                    </div>
                    {p.status === "passed" && <span style={{ fontSize: 12, color: "#1a6640", background: "#e8f4ec", padding: "3px 10px", borderRadius: 20, marginLeft: 12, flexShrink: 0 }}>Passed</span>}
                  </div>
                  <div style={{ marginTop: 12, marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#888", marginBottom: 4 }}>
                      <span>{p.votesFor} for</span><span>{p.votesAgainst} against</span>
                    </div>
                    <div style={{ height: 6, background: "#e8e5de", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${(p.votesFor / Math.max(p.votesFor + p.votesAgainst, 1)) * 100}%`, background: "#1a3a2a", borderRadius: 3 }} />
                    </div>
                  </div>
                  {p.status === "active" && !p.workerVoted && (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => handleVote(p.id, "for")} style={btnOutline}>Vote for</button>
                      <button onClick={() => handleVote(p.id, "against")} style={{ ...btnOutline, borderColor: "#dc2626", color: "#dc2626" }}>Vote against</button>
                    </div>
                  )}
                  {p.workerVoted && <div style={{ fontSize: 13, color: "#888" }}>You voted: <strong>{p.workerVoted}</strong></div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "profile" && (
          <div style={{ maxWidth: 600 }}>
            <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 24 }}>Profile</h1>
            <div style={{ background: "#fff", borderRadius: 14, padding: "1.5rem", border: "1px solid #e8e5de", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
                <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#1a3a2a", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 600 }}>MK</div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 600 }}>Meena Kumari</div>
                  <div style={{ fontSize: 13, color: "#888" }}>meena@demo.com · Member since 2024</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid #f0ede6" }}>
                <span style={{ fontSize: 14, color: "#555" }}>Availability</span>
                <button onClick={() => updateState(s => ({ ...s, workerAvailable: !s.workerAvailable }))} style={{ background: available ? "#1a3a2a" : "#e8e5de", color: available ? "#fff" : "#555", border: "none", borderRadius: 20, padding: "6px 18px", cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: 500, transition: "all 0.2s" }}>
                  {available ? "Available" : "Unavailable"}
                </button>
              </div>
            </div>

            <div style={{ background: "#fff", borderRadius: 14, padding: "1.5rem", border: "1px solid #e8e5de", marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16 }}>Skills</h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                {skills.map(sk => (
                  <div key={sk} style={{ background: "#e8f4ec", color: "#1a6640", borderRadius: 20, padding: "5px 12px", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
                    {sk}
                    <span onClick={() => handleRemoveSkill(sk)} style={{ cursor: "pointer", fontSize: 16, lineHeight: 1 }}>×</span>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <select value={addSkill} onChange={e => setAddSkill(e.target.value)} style={{ ...inputStyle, flex: 1 }}>
                  <option value="">Add a new skill…</option>
                  {ALL_SKILLS.filter(s => !skills.includes(s)).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={handleAddSkill} disabled={!addSkill} style={{ ...btnPrimary, opacity: addSkill ? 1 : 0.4 }}>Add</button>
              </div>
            </div>

            <div style={{ background: "#fff", borderRadius: 14, padding: "1.5rem", border: "1px solid #e8e5de" }}>
              <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16 }}>Documents</h2>
              {["ID proof — Aadhaar card", "Address verification", "Skill certification — Cleaning", "Police verification certificate"].map(d => (
                <div key={d} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid #f0ede6", fontSize: 14 }}>
                  <span style={{ color: "#333" }}>📄 {d}</span>
                  <span style={{ color: "#1a6640", fontSize: 13 }}>Verified ✓</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const btnPrimary = { background: "#1a3a2a", color: "#fff", border: "none", borderRadius: 10, padding: "10px 20px", fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" };
const btnSecondary = { background: "#fff", color: "#333", border: "1px solid #e0ddd6", borderRadius: 10, padding: "10px 20px", fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" };
const btnOutline = { background: "#fff", color: "#1a3a2a", border: "1px solid #1a3a2a", borderRadius: 10, padding: "8px 16px", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" };
const inputStyle = { width: "100%", padding: "10px 12px", border: "1px solid #e0ddd6", borderRadius: 8, fontSize: 14, fontFamily: "inherit", boxSizing: "border-box", outline: "none" };
