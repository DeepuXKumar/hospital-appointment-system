import { useMemo, useState } from "react";
import { useDB } from "../store.jsx";
import { Tabs, Slip, Empty } from "../ui.jsx";
import { slotsFor, worksOn, isPast, todayISO, fmtTime, fmtDate, WEEKDAYS } from "../utils.js";

function Book({ onBooked }) {
  const { db, book, isTaken } = useDB();
  const [specialty, setSpecialty] = useState("All");
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const specialties = ["All", ...new Set(db.doctors.map((d) => d.specialty))];
  const doctors = db.doctors.filter((d) => specialty === "All" || d.specialty === specialty);
  const doctor = db.doctors.find((d) => d.id === doctorId);
  const working = doctor && worksOn(doctor, date);
  const slots = useMemo(() => (doctor && working ? slotsFor(doctor) : []), [doctor, working]);

  const submit = (e) => {
    e.preventDefault();
    const err = book({ doctorId, date, time, reason });
    if (err) return setError(err);
    onBooked();
  };

  return (
    <form className="book" onSubmit={submit}>
      <div className="step">
        <h3>1. Choose a doctor</h3>
        <div className="chips">
          {specialties.map((s) => (
            <button type="button" key={s} className={`chip ${specialty === s ? "on" : ""}`} onClick={() => { setSpecialty(s); setDoctorId(""); setTime(""); }}>{s}</button>
          ))}
        </div>
        <div className="doctors">
          {doctors.map((d) => (
            <button type="button" key={d.id} className={`doc ${doctorId === d.id ? "on" : ""}`} onClick={() => { setDoctorId(d.id); setTime(""); setError(""); }}>
              <b>{d.name}</b>
              <span>{d.specialty}</span>
              <small>₹{d.fee} · {d.days.map((n) => WEEKDAYS[n]).join(", ")} · {fmtTime(d.start)}–{fmtTime(d.end)}</small>
            </button>
          ))}
          {!doctors.length && <Empty title="No doctors in this specialty" hint="Pick another specialty." />}
        </div>
      </div>

      <div className="step">
        <h3>2. Pick a date and time</h3>
        <label className="inline">Date
          <input type="date" min={todayISO()} value={date} onChange={(e) => { setDate(e.target.value || todayISO()); setTime(""); }} />
        </label>
        {!doctor && <p className="muted">Choose a doctor to see open times.</p>}
        {doctor && !working && <p className="warn">{doctor.name} does not see patients on {fmtDate(date).split(",")[0]}s. Try another date.</p>}
        {doctor && working && (
          <div className="slots">
            {slots.map((t) => {
              const off = isTaken(doctor.id, date, t) || isPast(date, t);
              return (
                <button type="button" key={t} disabled={off} className={`slot ${time === t ? "on" : ""}`} onClick={() => setTime(t)} aria-pressed={time === t}>
                  {fmtTime(t)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="step">
        <h3>3. Reason for visit</h3>
        <textarea required rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="For example: fever for three days, follow-up after surgery" />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="dark" type="submit" disabled={!doctor || !time}>Book appointment</button>
      </div>
    </form>
  );
}

function Mine() {
  const { db, user, updateAppointment } = useDB();
  const [filter, setFilter] = useState("upcoming");
  const mine = db.appointments.filter((a) => a.patientId === user.id);
  const active = (a) => a.status === "pending" || a.status === "confirmed";
  const list = mine
    .filter((a) => (filter === "upcoming" ? active(a) : !active(a)))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time) * (filter === "upcoming" ? 1 : -1));

  return (
    <>
      <Tabs value={filter} onChange={setFilter} tabs={[{ id: "upcoming", label: "Upcoming" }, { id: "past", label: "Past and cancelled" }]} />
      {!list.length && <Empty title={filter === "upcoming" ? "No upcoming appointments" : "Nothing here yet"} hint={filter === "upcoming" ? "Use Book appointment to reserve a time." : "Completed and cancelled visits show up here."} />}
      <div className="stack">
        {list.map((a) => (
          <Slip key={a.id} appt={a} who="doctor" doctor={db.doctors.find((d) => d.id === a.doctorId)}>
            {active(a) && <button className="danger" onClick={() => window.confirm("Cancel this appointment?") && updateAppointment(a.id, { status: "cancelled" })}>Cancel appointment</button>}
          </Slip>
        ))}
      </div>
    </>
  );
}

export default function Patient() {
  const [tab, setTab] = useState("mine");
  return (
    <>
      <h1 className="page">{tab === "book" ? "Book an appointment" : "Your appointments"}</h1>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "mine", label: "My appointments" }, { id: "book", label: "Book appointment" }]} />
      {tab === "book" ? <Book onBooked={() => setTab("mine")} /> : <Mine />}
    </>
  );
}
