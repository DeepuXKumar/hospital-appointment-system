import { useState } from "react";
import { useDB } from "../store.jsx";
import { Tabs, Slip, Empty } from "../ui.jsx";
import { WEEKDAYS, fmtTime } from "../utils.js";

const blank = { name: "", email: "", password: "", specialty: "", fee: "", days: [1, 2, 3, 4, 5], start: "09:00", end: "13:00" };

function Doctors() {
  const { db, addDoctor, removeDoctor } = useDB();
  const [f, setF] = useState(blank);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (n) => setF({ ...f, days: f.days.includes(n) ? f.days.filter((d) => d !== n) : [...f.days, n] });

  const submit = (e) => {
    e.preventDefault();
    if (!f.days.length) return setError("Select at least one working day.");
    if (f.end <= f.start) return setError("End time must be after start time.");
    const err = addDoctor(f);
    if (err) return setError(err);
    setError(""); setF(blank);
  };

  return (
    <div className="two">
      <form className="panel" onSubmit={submit}>
        <h3>Add a doctor</h3>
        <label>Full name<input required value={f.name} onChange={set("name")} placeholder="Dr. Full Name" /></label>
        <label>Specialty<input required value={f.specialty} onChange={set("specialty")} /></label>
        <label>Consultation fee (₹)<input required type="number" min="0" value={f.fee} onChange={set("fee")} /></label>
        <label>Login email<input required type="email" value={f.email} onChange={set("email")} /></label>
        <label>Temporary password<input required minLength={6} value={f.password} onChange={set("password")} /></label>
        <fieldset>
          <legend>Working days</legend>
          <div className="chips">
            {WEEKDAYS.map((w, n) => (
              <button type="button" key={w} className={`chip ${f.days.includes(n) ? "on" : ""}`} aria-pressed={f.days.includes(n)} onClick={() => toggle(n)}>{w}</button>
            ))}
          </div>
        </fieldset>
        <div className="row">
          <label>From<input type="time" required value={f.start} onChange={set("start")} /></label>
          <label>To<input type="time" required value={f.end} onChange={set("end")} /></label>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="dark" type="submit">Add doctor</button>
      </form>

      <div className="stack">
        {db.doctors.map((d) => (
          <article className="panel doc-row" key={d.id}>
            <div>
              <h4>{d.name}</h4>
              <p className="muted">{d.specialty} · ₹{d.fee}</p>
              <p className="muted">{d.days.map((n) => WEEKDAYS[n]).join(", ")} · {fmtTime(d.start)}–{fmtTime(d.end)}</p>
            </div>
            <button className="danger" onClick={() => window.confirm(`Remove ${d.name}? Their active appointments will be cancelled.`) && removeDoctor(d.id)}>Remove</button>
          </article>
        ))}
        {!db.doctors.length && <Empty title="No doctors yet" hint="Add the first doctor using the form." />}
      </div>
    </div>
  );
}

function All() {
  const { db, updateAppointment } = useDB();
  const [status, setStatus] = useState("all");
  const list = db.appointments
    .filter((a) => status === "all" || a.status === status)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  return (
    <>
      <div className="chips">
        {["all", "pending", "confirmed", "completed", "cancelled"].map((s) => (
          <button key={s} className={`chip ${status === s ? "on" : ""}`} onClick={() => setStatus(s)}>{s === "all" ? "All" : s[0].toUpperCase() + s.slice(1)}</button>
        ))}
      </div>
      {!list.length && <Empty title="No appointments match" hint="Try a different status." />}
      <div className="stack">
        {list.map((a) => {
          const doctor = db.doctors.find((d) => d.id === a.doctorId);
          const patient = db.users.find((u) => u.id === a.patientId);
          return (
            <Slip key={a.id} appt={a} who="doctor" doctor={doctor}>
              <span className="muted">Patient: {patient?.name || "Unknown"}</span>
              {(a.status === "pending" || a.status === "confirmed") && (
                <button className="danger" onClick={() => window.confirm("Cancel this appointment?") && updateAppointment(a.id, { status: "cancelled" })}>Cancel</button>
              )}
            </Slip>
          );
        })}
      </div>
    </>
  );
}

export default function Admin() {
  const { db, resetDemo } = useDB();
  const [tab, setTab] = useState("appointments");
  const count = (s) => db.appointments.filter((a) => a.status === s).length;
  return (
    <>
      <h1 className="page">Front desk</h1>
      <div className="stats">
        <div><b>{db.doctors.length}</b><span>doctors</span></div>
        <div><b>{db.users.filter((u) => u.role === "patient").length}</b><span>patients</span></div>
        <div><b>{count("pending")}</b><span>pending</span></div>
        <div><b>{count("confirmed")}</b><span>confirmed</span></div>
        <div><b>{count("completed")}</b><span>completed</span></div>
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "appointments", label: "All appointments", count: db.appointments.length }, { id: "doctors", label: "Doctors", count: db.doctors.length }]} />
      {tab === "doctors" ? <Doctors /> : <All />}
      <p className="reset"><button className="link" onClick={() => window.confirm("Reset all data to the demo set?") && resetDemo()}>Reset demo data</button></p>
    </>
  );
}
