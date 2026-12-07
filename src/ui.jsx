import { fmtDate, fmtTime } from "./utils.js";

export const StatusBadge = ({ status }) => <span className={`badge ${status}`}>{status}</span>;

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} className={value === t.id ? "on" : ""} onClick={() => onChange(t.id)}>
          {t.label}{t.count != null && <span className="count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export const Empty = ({ title, hint }) => (
  <div className="empty"><strong>{title}</strong><p>{hint}</p></div>
);

// One appointment, laid out like a clinic slip: time on the left, details on the right.
export function Slip({ appt, doctor, patient, who, children }) {
  return (
    <article className={`slip ${appt.status}`}>
      <div className="when">
        <b>{fmtTime(appt.time)}</b>
        <span>{fmtDate(appt.date)}</span>
      </div>
      <div className="what">
        <div className="line">
          <h4>{who === "patient" ? patient?.name || "Unknown patient" : doctor?.name || "Doctor removed"}</h4>
          <StatusBadge status={appt.status} />
        </div>
        <p className="muted">{who === "patient" ? patient?.phone && `Phone ${patient.phone}` : doctor?.specialty}</p>
        <p>{appt.reason}</p>
        {appt.notes && <p className="note"><b>Doctor's notes:</b> {appt.notes}</p>}
        {children && <div className="actions">{children}</div>}
      </div>
    </article>
  );
}
