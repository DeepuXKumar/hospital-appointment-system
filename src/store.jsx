import { createContext, useContext, useEffect, useState } from "react";
import { makeSeed } from "./seed.js";

// Frontend-only "database": everything is kept in the browser's localStorage.
const DB_KEY = "careslot_db_v1";
const SESSION_KEY = "careslot_session_v1";
const Ctx = createContext(null);
export const useDB = () => useContext(Ctx);

const load = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } };
const uid = (p) => p + Math.random().toString(36).slice(2, 9);
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function DBProvider({ children }) {
  const [db, setDb] = useState(() => load(DB_KEY, null) || makeSeed());
  const [sessionId, setSessionId] = useState(() => load(SESSION_KEY, null));

  useEffect(() => save(DB_KEY, db), [db]);
  useEffect(() => save(SESSION_KEY, sessionId), [sessionId]);

  const user = db.users.find((u) => u.id === sessionId) || null;
  const isTaken = (doctorId, date, time) =>
    db.appointments.some((a) => a.doctorId === doctorId && a.date === date && a.time === time && a.status !== "cancelled");

  const api = {
    db, user, isTaken,
    login(email, password) {
      const u = db.users.find((x) => same(x.email, email) && x.password === password);
      if (!u) return "Email or password is incorrect.";
      setSessionId(u.id);
      return null;
    },
    register({ name, email, password, phone }) {
      if (db.users.some((u) => same(u.email, email))) return "An account with this email already exists.";
      const u = { id: uid("u_"), role: "patient", name: name.trim(), email: email.trim(), password, phone: phone.trim() };
      setDb((d) => ({ ...d, users: [...d.users, u] }));
      setSessionId(u.id);
      return null;
    },
    logout: () => setSessionId(null),
    book({ doctorId, date, time, reason }) {
      if (isTaken(doctorId, date, time)) return "That slot was just taken. Pick another time.";
      const a = { id: uid("a_"), patientId: user.id, doctorId, date, time, reason: reason.trim(), status: "pending", notes: "" };
      setDb((d) => ({ ...d, appointments: [...d.appointments, a] }));
      return null;
    },
    updateAppointment(id, patch) {
      setDb((d) => ({ ...d, appointments: d.appointments.map((a) => (a.id === id ? { ...a, ...patch } : a)) }));
    },
    addDoctor({ name, email, password, specialty, fee, days, start, end }) {
      if (db.users.some((u) => same(u.email, email))) return "A user with this email already exists.";
      const id = uid("d_"), userId = uid("u_");
      setDb((d) => ({
        ...d,
        users: [...d.users, { id: userId, role: "doctor", name: name.trim(), email: email.trim(), password, doctorId: id }],
        doctors: [...d.doctors, { id, userId, name: name.trim(), specialty: specialty.trim(), fee: Number(fee), days, start, end }],
      }));
      return null;
    },
    removeDoctor(id) {
      setDb((d) => ({
        users: d.users.filter((u) => u.doctorId !== id),
        doctors: d.doctors.filter((x) => x.id !== id),
        appointments: d.appointments.map((a) =>
          a.doctorId === id && (a.status === "pending" || a.status === "confirmed") ? { ...a, status: "cancelled" } : a
        ),
      }));
    },
    resetDemo() { setDb(makeSeed()); setSessionId(null); },
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
