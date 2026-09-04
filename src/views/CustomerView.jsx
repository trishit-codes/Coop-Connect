import { useState } from "react";
import Nav from "../components/Nav";
import { useApp } from "../context/AppContext";
import { SERVICES } from "../data/initialState";

const TABS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "book", label: "Book a service" },
  { id: "bookings", label: "My bookings" },
  { id: "cooperatives", label: "About CoopConnect" },
  { id: "profile", label: "Profile" },
];

function StarRating({ value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[1, 2, 3, 4, 5].map(s => (
        <span key={s} onClick={() => onChange && onChange(s)} style={{ fontSize: 24, cursor: onChange ? "pointer" : "default", color: s <= value ? "#e6a817" : "#ddd" }}>★</span>
      ))}
    </div>
  );
}

function PaymentModal({ booking, onClose, onPay }) {
  const [method, setMethod] = useState("upi");
  const [paid, setPaid] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (submitted) return (
    <div style={overlay}>
      <div style={modal}>
        <div style={{ textAlign: "center", padding: "1rem 0" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
          <h2 style={{ margin: "0 0 8px", color: "#1a3a2a" }}>All done!</h2>
          <p style={{ color: "#666", marginBottom: 20 }}>Payment confirmed and review submitted. Thank you for using Coop Connect.</p>
          <button onClick={onClose} style={btnPrimary}>Close</button>
        </div>
      </div>
    </div>
  );

  if (paid) return (
    <div style={overlay}>
      <div style={modal}>
        <h2 style={{ margin: "0 0 4px", color: "#1a3a2a" }}>Leave a review</h2>
        <p style={{ color: "#666", fontSize: 14, marginBottom: 20 }}>How was {booking.worker}?</p>
        <div style={{ marginBottom: 16 }}>
          <StarRating value={rating} onChange={setRating} />
        </div>
        <textarea value={review} onChange={e => setReview(e.target.value)} placeholder="Share your experience..." style={{ width: "100%", height: 100, borderRadius: 8, border: "1px solid #e0ddd6", padding: "10px", fontFamily: "inherit", fontSize: 14, resize: "vertical", boxSizing: "border-box" }} />
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <button onClick={() => { onPay(booking.id, rating, review); setSubmitted(true); }} disabled={!rating} style={{ ...btnPrimary, flex: 1, opacity: rating ? 1 : 0.5 }}>Submit review</button>
          <button onClick={() => { onPay(booking.id, 0, ""); setSubmitted(true); }} style={{ ...btnSecondary, flex: 1 }}>Skip review</button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={overlay}>
      <div style={modal}>
        <h2 style={{ margin: "0 0 4px", color: "#1a3a2a" }}>Pay for {booking.service}</h2>
        <div style={{ fontSize: 28, fontWeight: 600, color: "#1a3a2a", margin: "12px 0" }}>₹{booking.price}</div>
        <div style={{ background: "#f6f4ef", borderRadius: 10, padding: "12px 16px", marginBottom: 20, fontSize: 13, color: "#666" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>Service fee</span><span>₹{booking.price}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>Platform commission (10%)</span><span>₹{Math.round(booking.price * 0.1)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#1a3a2a", fontWeight: 500 }}>
            <span>Worker earns</span><span>₹{Math.round(booking.price * 0.9)}</span>
          </div>
        </div>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 13, color: "#888", marginBottom: 8 }}>Payment method</div>
          {["upi", "card", "cash"].map(m => (
            <label key={m} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, cursor: "pointer" }}>
              <input type="radio" value={m} checked={method === m} onChange={() => setMethod(m)} />
              <span style={{ fontSize: 14 }}>{{ upi: "UPI / Google Pay", card: "Credit / Debit card", cash: "Cash on delivery" }[m]}</span>
            </label>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => setPaid(true)} style={{ ...btnPrimary, flex: 1 }}>Pay ₹{booking.price}</button>
          <button onClick={onClose} style={{ ...btnSecondary, flex: 1 }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function SOSModal({ onConfirm, onClose }) {
  return (
    <div style={overlay}>
      <div style={{ ...modal, border: "2px solid #dc2626" }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>🆘</div>
        <h2 style={{ margin: "0 0 8px", color: "#dc2626" }}>Send SOS alert?</h2>
        <p style={{ color: "#555", fontSize: 14, lineHeight: 1.6 }}>This will immediately notify nearby workers and platform admin. Only use in a genuine emergency.</p>
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button onClick={onConfirm} style={{ flex: 1, background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, padding: "12px", fontSize: 15, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>Yes, send SOS</button>
          <button onClick={onClose} style={{ ...btnSecondary, flex: 1 }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function CustomerView() {
  const { appState, updateState } = useApp();
  const [tab, setTab] = useState("dashboard");
  const [selectedService, setSelectedService] = useState("cleaning");
  const [notes, setNotes] = useState("");
  const [address, setAddress] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [matched, setMatched] = useState(null);
  const [payModal, setPayModal] = useState(null);
  const [sosModal, setSosModal] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const [sosTimer, setSosTimer] = useState(0);
  const [sosId, setSosId] = useState(null);
  const [timerRef, setTimerRef] = useState(null);

  const bookings = appState.bookings;
  const activeBooking = bookings.find(b => b.status === "in_progress");
  const service = SERVICES.find(s => s.id === selectedService);

  const handleBook = () => {
    const worker = ["Meena Kumari", "Ananya Das", "Raghav Iyer"][Math.floor(Math.random() * 3)];
    setMatched({ worker, score: (0.85 + Math.random() * 0.1).toFixed(2) });
    const newBooking = {
      id: "b" + Date.now(), service: service.name, price: service.price,
      status: "matched", worker, requestedAt: "just now", paid: false, reviewed: false,
      commission: Math.round(service.price * 0.1), workerEarning: Math.round(service.price * 0.9)
    };
    updateState(s => ({ ...s, bookings: [newBooking, ...s.bookings] }));
  };

  const handleMarkComplete = (id) => {
    updateState(s => ({
      ...s, bookings: s.bookings.map(b => b.id === id ? { ...b, status: "completed" } : b)
    }));
    const b = bookings.find(b => b.id === id);
    if (b) setPayModal(b);
  };

  const handlePay = (id, rating, review) => {
    updateState(s => ({
      ...s,
      bookings: s.bookings.map(b => b.id === id ? { ...b, paid: true, reviewed: !!rating, rating, review, status: "completed" } : b),
      reviews: rating ? [{ id: "r" + Date.now(), customer: "Priya Sharma", rating, text: review, service: bookings.find(b => b.id === id)?.service, date: "just now" }, ...s.reviews] : s.reviews,
    }));
    setPayModal(null);
  };

  const triggerSOS = () => {
    const id = "SOS-" + Date.now().toString().slice(-6);
    setSosId(id);
    setSosActive(true);
    setSosModal(false);
    let seconds = 0;
    const ref = setInterval(() => { seconds++; setSosTimer(seconds); }, 1000);
    setTimerRef(ref);
    const incident = { id, timestamp: new Date().toLocaleTimeString(), location: "12 MG Road, Chennai", status: "Active", customer: "Priya Sharma" };
    updateState(s => ({ ...s, sosIncidents: [incident, ...s.sosIncidents] }));
  };

  const cancelSOS = () => {
    clearInterval(timerRef);
    setSosActive(false);
    setSosTimer(0);
    updateState(s => ({ ...s, sosIncidents: s.sosIncidents.map((i, idx) => idx === 0 ? { ...i, status: "Resolved" } : i) }));
  };

  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const statusColors = { in_progress: "#1a6640", matched: "#8b6914", completed: "#555", pending: "#555" };
  const statusLabels = { in_progress: "In progress", matched: "Matched", completed: "Completed", pending: "Pending" };

  return (
    <div style={{ minHeight: "100vh", background: sosActive ? "#fff5f5" : "#f6f4ef", transition: "background 0.5s" }}>
      {sosActive && (
        <div style={{ background: "#dc2626", color: "#fff", padding: "12px 2rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 20, animation: "pulse 1s infinite" }}>🆘</span>
            <div>
              <strong>SOS ACTIVE</strong> — Help is on the way · Incident {sosId} · {fmt(sosTimer)}
            </div>
          </div>
          <button onClick={cancelSOS} style={{ background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.5)", color: "#fff", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontFamily: "inherit", fontSize: 14 }}>Cancel SOS</button>
        </div>
      )}
      <Nav tabs={TABS} activeTab={tab} setTab={setTab} userName="Priya Sharma" role="Customer" />

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "2.5rem 2rem" }}>

        {tab === "dashboard" && (
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 600, color: "#1a1a1a", marginBottom: 4 }}>Welcome back</h1>
            <p style={{ color: "#666", marginBottom: 24 }}>Here's where your bookings and spend stand.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32 }}>
              {[
                { label: "Active bookings", value: bookings.filter(b => ["in_progress", "matched"].includes(b.status)).length },
                { label: "Completed", value: bookings.filter(b => b.status === "completed").length },
                { label: "Total spent", value: "₹" + bookings.filter(b => b.paid).reduce((s, b) => s + b.price, 0).toLocaleString() },
              ].map(c => (
                <div key={c.label} style={{ background: "#fff", borderRadius: 12, padding: "1.25rem 1.5rem", border: "1px solid #e8e5de" }}>
                  <div style={{ fontSize: 13, color: "#888", marginBottom: 4 }}>{c.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 600, color: "#1a1a1a" }}>{c.value}</div>
                </div>
              ))}
            </div>
            <button onClick={() => setTab("book")} style={btnPrimary}>Book a service</button>

            <h2 style={{ fontSize: 18, fontWeight: 500, marginTop: 40, marginBottom: 16, color: "#1a1a1a" }}>How every booking moves through the cooperative</h2>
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
                  <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 4, color: "#1a1a1a" }}>{s.title}</div>
                  <div style={{ fontSize: 13, color: "#888", lineHeight: 1.5 }}>{s.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "book" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, alignItems: "start" }}>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 600, color: "#1a1a1a", marginBottom: 4 }}>Book a service</h1>
              <p style={{ color: "#666", marginBottom: 24, fontSize: 14 }}>A member is matched fairly — not just by who's fastest to accept.</p>
              <div style={{ background: "#fff", borderRadius: 14, padding: "1.5rem", border: "1px solid #e8e5de" }}>
                <div style={{ marginBottom: 16 }}>
                  <label style={labelStyle}>Service</label>
                  <select value={selectedService} onChange={e => { setSelectedService(e.target.value); setMatched(null); }} style={inputStyle}>
                    {SERVICES.map(s => <option key={s.id} value={s.id}>{s.name} — ₹{s.price} per visit</option>)}
                  </select>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={labelStyle}>What do you need done? <span style={{ color: "#aaa" }}>(optional)</span></label>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g. Leaking tap in the kitchen, needs a new washer" style={{ ...inputStyle, height: 80, resize: "vertical" }} />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={labelStyle}>Your address</label>
                  <input value={address} onChange={e => setAddress(e.target.value)} placeholder="e.g. 42 Anna Salai, Chennai" style={inputStyle} />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label style={labelStyle}>Preferred time</label>
                  <input type="datetime-local" value={preferredTime} onChange={e => setPreferredTime(e.target.value)} style={inputStyle} />
                </div>
                <div style={{ background: "#f6f4ef", borderRadius: 8, padding: "12px 14px", marginBottom: 20, display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                  <span style={{ color: "#666" }}>Total price</span>
                  <span style={{ fontWeight: 600, color: "#1a3a2a", fontSize: 16 }}>₹{service?.price}</span>
                </div>
                <button onClick={handleBook} style={{ ...btnPrimary, width: "100%" }}>Find a fair match</button>
              </div>
            </div>

            <div>
              <h2 style={{ fontSize: 16, fontWeight: 500, color: "#1a3a2a", marginBottom: 16 }}>Matching, made transparent</h2>
              {matched ? (
                <div>
                  <div style={{ background: "#e8f4ec", border: "1px solid #b8d9c4", borderRadius: 12, padding: "1.25rem", marginBottom: 12 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: "#1a6640", letterSpacing: "0.08em", marginBottom: 4 }}>MATCHED</div>
                    <div style={{ fontSize: 18, fontWeight: 600, color: "#1a3a2a" }}>{matched.worker}</div>
                    <div style={{ fontSize: 13, color: "#666", marginBottom: 8 }}>for {service?.name}</div>
                    <button onClick={() => setTab("bookings")} style={{ fontSize: 13, color: "#1a6640", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", padding: 0, textDecoration: "underline" }}>Track this booking →</button>
                  </div>
                  {[{ name: matched.worker, rating: 4.8, fair: 0.92, dist: "2.5 km", score: matched.score, top: true }, { name: "Ananya Das", rating: 4.7, fair: 0.81, dist: "6.2 km", score: "0.82", top: false }].map(w => (
                    <div key={w.name} style={{ background: "#fff", borderRadius: 10, padding: "1rem 1.25rem", border: `1px solid ${w.top ? "#b8d9c4" : "#e8e5de"}`, marginBottom: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <span style={{ fontWeight: 500, fontSize: 14 }}>{w.top && "★ "}{w.name}</span>
                        <span style={{ fontSize: 13, color: "#888" }}>score {w.score}</span>
                      </div>
                      <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#888" }}>
                        <div><span>Rating {w.rating}</span><div style={{ height: 4, width: 80, background: "#e8e5de", borderRadius: 2, marginTop: 2 }}><div style={{ width: `${(w.rating / 5) * 100}%`, height: "100%", background: "#e6a817", borderRadius: 2 }} /></div></div>
                        <div><span>Rest fairness</span><div style={{ height: 4, width: 80, background: "#e8e5de", borderRadius: 2, marginTop: 2 }}><div style={{ width: `${w.fair * 100}%`, height: "100%", background: "#1a6640", borderRadius: 2 }} /></div></div>
                        <div><span>{w.dist}</span><div style={{ height: 4, width: 80, background: "#e8e5de", borderRadius: 2, marginTop: 2 }}><div style={{ width: "40%", height: "100%", background: "#dc3545", borderRadius: 2 }} /></div></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ background: "#fff", borderRadius: 12, padding: "2rem", border: "1px solid #e8e5de", textAlign: "center", color: "#aaa" }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🔍</div>
                  <div style={{ fontSize: 14 }}>Fill in the form and click "Find a fair match" to see eligible workers.</div>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "bookings" && (
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 600, color: sosActive ? "#dc2626" : "#1a1a1a", marginBottom: 24 }}>My bookings {sosActive && "— 🆘 SOS Active"}</h1>
            {bookings.map(b => (
              <div key={b.id} style={{ background: "#fff", borderRadius: 12, padding: "1.25rem 1.5rem", marginBottom: 10, border: `1px solid ${b.status === "in_progress" && sosActive ? "#dc2626" : "#e8e5de"}`, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontWeight: 500, fontSize: 15 }}>{b.service}</span>
                    <span style={{ fontSize: 11, fontWeight: 500, color: statusColors[b.status], background: b.status === "in_progress" ? "#e8f4ec" : b.status === "matched" ? "#fef9ec" : "#f0f0f0", padding: "2px 8px", borderRadius: 10 }}>{statusLabels[b.status]}</span>
                  </div>
                  <div style={{ fontSize: 13, color: "#888", marginTop: 2 }}>{b.worker} · requested {b.requestedAt}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontWeight: 500 }}>₹{b.price}</span>
                  {b.status === "completed" && b.commission && (
                    <span style={{ fontSize: 12, color: "#888" }}>Coop fee ₹{b.commission} · worker kept ₹{b.workerEarning}</span>
                  )}
                  {b.status === "in_progress" && (
                    <button onClick={() => handleMarkComplete(b.id)} style={btnPrimary}>Mark complete</button>
                  )}
                  {b.status === "completed" && !b.paid && (
                    <button onClick={() => setPayModal(b)} style={{ ...btnPrimary, background: "#e6a817" }}>Pay now</button>
                  )}
                  {b.status === "completed" && b.paid && b.reviewed && b.rating && (
                    <div style={{ display: "flex", gap: 2 }}>{[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= b.rating ? "#e6a817" : "#ddd", fontSize: 14 }}>★</span>)}</div>
                  )}
                  {b.status === "in_progress" && !sosActive && (
                    <button onClick={() => setSosModal(true)} style={{ background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: 500 }}>🆘 SOS</button>
                  )}
                </div>
              </div>
            ))}
            {bookings.length === 0 && <div style={{ color: "#aaa", textAlign: "center", padding: "3rem" }}>No bookings yet. <button onClick={() => setTab("book")} style={{ color: "#1a6640", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textDecoration: "underline" }}>Book your first service</button></div>}
          </div>
        )}

        {tab === "cooperatives" && (
          <div style={{ maxWidth: 700 }}>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 4 }}>About CoopConnect</h1>
            <p style={{ color: "#666", fontSize: 16, lineHeight: 1.7, marginBottom: 32 }}>We're not just a marketplace — we're a cooperative owned by the workers who power it.</p>

            {[
              { icon: "🤝", title: "Worker-owned", body: "Every service provider on Coop Connect is a member-owner of the cooperative. They have a real stake in how the platform operates — not just in what they earn, but in the decisions that shape it." },
              { icon: "⚖️", title: "Fair matching", body: "Our algorithm considers rating, proximity, and how recently each worker has been assigned a job — so opportunities rotate equitably, rather than going to whoever clicks fastest." },
              { icon: "💰", title: "Transparent earnings", body: "90% of every booking goes directly to the worker. The remaining 10% builds a shared profit pool that members control through democratic votes." },
              { icon: "🗳️", title: "Democratic governance", body: "Members vote on how the platform runs — commission rates, new features, pool spending. No unilateral platform decisions. Every worker gets one equal vote." },
              { icon: "🛡️", title: "Safety & welfare", body: "The platform includes an SOS feature for customers during active jobs, welfare monitoring for workers, and a solidarity pool that supports members during difficult periods." },
              { icon: "📊", title: "Solidarity pool", body: "20% of the worker pool is distributed equally among all eligible members — regardless of how much they earned — as a safety net for those with fewer bookings in a given period." },
            ].map(s => (
              <div key={s.title} style={{ marginBottom: 28, display: "flex", gap: 20 }}>
                <div style={{ fontSize: 32, flexShrink: 0, marginTop: 2 }}>{s.icon}</div>
                <div>
                  <h3 style={{ fontSize: 17, fontWeight: 600, margin: "0 0 6px" }}>{s.title}</h3>
                  <p style={{ color: "#555", lineHeight: 1.7, margin: 0 }}>{s.body}</p>
                </div>
              </div>
            ))}

            <div style={{ background: "#1a3a2a", borderRadius: 14, padding: "2rem", color: "#fff", marginTop: 16 }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 18 }}>The profit split in numbers</h3>
              {[
                ["Commission on each booking", "10%"],
                ["→ Platform operational costs", "40% of commission"],
                ["→ Worker shared pool", "60% of commission"],
                ["  · Proportional (by revenue)", "80% of worker pool"],
                ["  · Solidarity (equal split)", "20% of worker pool"],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.1)", fontSize: 14 }}>
                  <span style={{ color: "rgba(255,255,255,0.8)" }}>{k}</span>
                  <span style={{ fontWeight: 500 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "profile" && (
          <div style={{ maxWidth: 600 }}>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 24 }}>Your profile</h1>
            <div style={{ background: "#fff", borderRadius: 14, padding: "1.5rem", border: "1px solid #e8e5de", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
                <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#1a3a2a", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 600 }}>PS</div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 600 }}>Priya Sharma</div>
                  <div style={{ fontSize: 13, color: "#888" }}>priya@demo.com</div>
                </div>
              </div>
              {[["Address", "12 MG Road, Chennai – 600001"], ["Saved payment", "UPI: priya@okaxis"], ["Member since", "January 2024"]].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid #f0ede6", fontSize: 14 }}>
                  <span style={{ color: "#888" }}>{k}</span><span style={{ color: "#333" }}>{v}</span>
                </div>
              ))}
            </div>

            <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 12 }}>Booking history</h2>
            {bookings.slice(0, 5).map(b => (
              <div key={b.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f0ede6", fontSize: 14 }}>
                <span>{b.service}</span>
                <div style={{ display: "flex", gap: 12, color: "#888" }}>
                  <span>₹{b.price}</span>
                  <span style={{ color: statusColors[b.status] }}>{statusLabels[b.status]}</span>
                </div>
              </div>
            ))}

            {appState.sosIncidents.length > 0 && (
              <div style={{ marginTop: 24 }}>
                <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 12 }}>SOS history</h2>
                {appState.sosIncidents.map(i => (
                  <div key={i.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f0ede6", fontSize: 14 }}>
                    <span style={{ color: "#dc2626" }}>Incident {i.id}</span>
                    <div style={{ display: "flex", gap: 12, color: "#888" }}>
                      <span>{i.timestamp}</span>
                      <span style={{ color: i.status === "Active" ? "#dc2626" : "#1a6640" }}>{i.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {sosModal && <SOSModal onConfirm={triggerSOS} onClose={() => setSosModal(false)} />}
      {payModal && <PaymentModal booking={payModal} onClose={() => setPayModal(null)} onPay={handlePay} />}
    </div>
  );
}

const overlay = { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" };
const modal = { background: "#fff", borderRadius: 16, padding: "2rem", maxWidth: 440, width: "100%", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" };
const btnPrimary = { background: "#1a3a2a", color: "#fff", border: "none", borderRadius: 10, padding: "11px 22px", fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" };
const btnSecondary = { background: "#fff", color: "#333", border: "1px solid #e0ddd6", borderRadius: 10, padding: "11px 22px", fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" };
const labelStyle = { display: "block", fontSize: 13, color: "#666", marginBottom: 6, fontWeight: 500 };
const inputStyle = { width: "100%", padding: "10px 12px", border: "1px solid #e0ddd6", borderRadius: 8, fontSize: 14, fontFamily: "inherit", boxSizing: "border-box", outline: "none" };
