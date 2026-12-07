import { addDays } from "./utils.js";

export function makeSeed() {
  return {
    users: [
      { id: "u_admin", role: "admin", name: "Hospital Admin", email: "admin@careslot.com", password: "admin123" },
      { id: "u_d1", role: "doctor", name: "Dr. Meera Sharma", email: "meera@careslot.com", password: "doctor123", doctorId: "d1" },
      { id: "u_d2", role: "doctor", name: "Dr. Arjun Rao", email: "arjun@careslot.com", password: "doctor123", doctorId: "d2" },
      { id: "u_d3", role: "doctor", name: "Dr. Kavita Nair", email: "kavita@careslot.com", password: "doctor123", doctorId: "d3" },
      { id: "u_p1", role: "patient", name: "Riya Verma", email: "patient@careslot.com", password: "patient123", phone: "9876543210" },
    ],
    doctors: [
      { id: "d1", userId: "u_d1", name: "Dr. Meera Sharma", specialty: "Cardiology", fee: 800, days: [1, 2, 3, 4, 5], start: "09:00", end: "13:00" },
      { id: "d2", userId: "u_d2", name: "Dr. Arjun Rao", specialty: "Orthopaedics", fee: 700, days: [1, 3, 5, 6], start: "10:00", end: "16:00" },
      { id: "d3", userId: "u_d3", name: "Dr. Kavita Nair", specialty: "Paediatrics", fee: 500, days: [1, 2, 3, 4, 5, 6], start: "09:30", end: "14:30" },
    ],
    appointments: [
      { id: "a1", patientId: "u_p1", doctorId: "d1", date: addDays(1), time: "10:00", reason: "Routine heart check-up", status: "confirmed", notes: "" },
      { id: "a2", patientId: "u_p1", doctorId: "d3", date: addDays(3), time: "11:30", reason: "Child vaccination", status: "pending", notes: "" },
      { id: "a3", patientId: "u_p1", doctorId: "d2", date: addDays(-6), time: "12:00", reason: "Knee pain", status: "completed", notes: "Physiotherapy advised for 2 weeks. Avoid stairs." },
    ],
  };
}
