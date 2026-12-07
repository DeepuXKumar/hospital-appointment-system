export const pad = (n) => String(n).padStart(2, "0");
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISO(new Date());
export const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return toISO(d); };
export const fmtDate = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
export const fmtTime = (t) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h >= 12 ? "pm" : "am"}`;
};
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// 30-minute slots between a doctor's start and end time
export function slotsFor(doc) {
  const [sh, sm] = doc.start.split(":").map(Number);
  const [eh, em] = doc.end.split(":").map(Number);
  const out = [];
  for (let m = sh * 60 + sm; m + 30 <= eh * 60 + em; m += 30) out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  return out;
}
export const worksOn = (doc, iso) => doc.days.includes(new Date(iso + "T00:00:00").getDay());
export const isPast = (iso, time) => new Date(`${iso}T${time}:00`) < new Date();
