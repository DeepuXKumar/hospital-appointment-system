import { useRef, useState } from "react";
import { useDB } from "../store.jsx";

const DEMO = [
  { label: "Patient", email: "patient@careslot.com", password: "patient123" },
  { label: "Doctor", email: "meera@careslot.com", password: "doctor123" },
  { label: "Admin", email: "admin@careslot.com", password: "admin123" },
];

export default function Login() {
  const { db, login, register } = useDB();
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ name: "", phone: "", email: "", password: "" });
  const [error, setError] = useState("");
  const formRef = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const goForm = (m) => { if (m) { setMode(m); setError(""); } formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); };
  const featured = db.doctors[0];
  const specialties = [...new Set(db.doctors.map((d) => d.specialty))];

  const submit = (e) => {
    e.preventDefault();
    setError((mode === "login" ? login(f.email, f.password) : register(f)) || "");
  };

  return (
    <div className="landing">
      <nav className="nav">
        <div className="brand"><span className="mark">+</span>CareSlot</div>
        <button className="dark sm" onClick={() => goForm("login")}>Get started</button>
      </nav>

      <section className="hero">
        <div className="hero-text">
          <h1>Caring Hands,<br />Healing Hearts.</h1>
          <p>Book a time with the right doctor in a few taps. Doctors confirm your visit and the front desk keeps every appointment in order.</p>
          <div className="cta">
            <button className="dark" onClick={() => goForm("login")}>Book an Appointment</button>
            <button className="outline" onClick={() => goForm("register")}>Create account</button>
          </div>
          <div className="glass demo">
            <b>Try a demo account</b>
            <div>{DEMO.map((d) => (
              <button key={d.label} type="button" className="outline sm" onClick={() => { setMode("login"); setF({ ...f, email: d.email, password: d.password }); goForm(); }}>{d.label}</button>
            ))}</div>
          </div>
        </div>

        <div className="hero-art">
          <div className="frame"><img className="art" src={`${import.meta.env.BASE_URL}doctor-care.jpg`} alt="Doctor in a white coat" /></div>
          {featured && <div className="glass float"><b>{featured.name}</b><span>{featured.specialty}</span></div>}
          <span className="heart" aria-hidden="true">♥</span>
        </div>

        <div className="specialties">
          <span>{db.doctors.length} doctors on duty</span>
          {specialties.map((s) => <em key={s}>{s}</em>)}
        </div>
      </section>

      <section className="access" ref={formRef}>
        <h2>{mode === "login" ? "Log in to your account" : "Create a patient account"}</h2>
        <form onSubmit={submit}>
          {mode === "register" && (
            <>
              <label>Full name<input required value={f.name} onChange={set("name")} autoComplete="name" /></label>
              <label>Phone number<input required pattern="[0-9+ ]{7,15}" title="Enter 7 to 15 digits" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
            </>
          )}
          <label>Email<input type="email" required value={f.email} onChange={set("email")} autoComplete="email" /></label>
          <label>Password<input type="password" required minLength={6} value={f.password} onChange={set("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="dark" type="submit">{mode === "login" ? "Log in" : "Create account"}</button>
        </form>
        <p className="switch">
          {mode === "login" ? "New patient?" : "Already registered?"}{" "}
          <button className="link" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
            {mode === "login" ? "Create an account" : "Log in"}
          </button>
        </p>
      </section>
    </div>
  );
}
