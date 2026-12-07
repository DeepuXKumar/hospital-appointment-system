import { useState } from "react";
import { useDB } from "../store.jsx";
import { Tabs, Slip, Empty } from "../ui.jsx";
import { todayISO } from "../utils.js";

export default function Doctor() {
  const { db, user, updateAppointment } = useDB();
  const [tab, setTab] = useState("upcoming");
  const [notes, setNotes] = useState({});
  const me = db.doctors.find((d) => d.id === user.doctorId);
  const mine = db.appointments.filter((a) => a.doctorId === user.doctorId);
  const active = (a) => a.status === "pending" || a.status === "confirmed";
  const today = todayISO();

  const todays = mine.filter((a) => a.date === today && active(a));
  const upcoming = mine.filter(active).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const history = mine.filter((a) => !active(a)).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const list = tab === "upcoming" ? upcoming : history;
  const patient = (id) => db.users.find((u) => u.id === id);

  return (
    <>
      <h1 className="page">{me ? `${me.name}, ${me.specialty}` : "Doctor"}</h1>
      <div className="stats">
        <div><b>{todays.length}</b><span>today</span></div>
        <div><b>{mine.filter((a) => a.status === "pending").length}</b><span>awaiting your confirmation</span></div>
        <div><b>{mine.filter((a) => a.status === "completed").length}</b><span>completed</span></div>
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "upcoming", label: "Upcoming", count: upcoming.length }, { id: "history", label: "History" }]} />
      {!list.length && <Empty title="No appointments" hint={tab === "upcoming" ? "New bookings will appear here." : "Completed and cancelled visits show up here."} />}
      <div className="stack">
        {list.map((a) => (
          <Slip key={a.id} appt={a} who="patient" patient={patient(a.patientId)}>
            {a.status === "pending" && <button className="dark sm" onClick={() => updateAppointment(a.id, { status: "confirmed" })}>Confirm</button>}
            {a.status === "confirmed" && (
              <>
                <input className="notes" placeholder="Visit notes for the patient" value={notes[a.id] || ""} onChange={(e) => setNotes({ ...notes, [a.id]: e.target.value })} />
                <button className="dark sm" onClick={() => updateAppointment(a.id, { status: "completed", notes: (notes[a.id] || "").trim() })}>Mark completed</button>
              </>
            )}
            {active(a) && <button className="danger" onClick={() => window.confirm("Cancel this appointment?") && updateAppointment(a.id, { status: "cancelled" })}>Cancel</button>}
          </Slip>
        ))}
      </div>
    </>
  );
}
