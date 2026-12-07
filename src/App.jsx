import { useDB } from "./store.jsx";
import Login from "./pages/Login.jsx";
import Patient from "./pages/Patient.jsx";
import Doctor from "./pages/Doctor.jsx";
import Admin from "./pages/Admin.jsx";

const PAGES = { patient: Patient, doctor: Doctor, admin: Admin };

export default function App() {
  const { user, logout } = useDB();
  if (!user) return <Login />;
  const Page = PAGES[user.role];
  return (
    <div className="shell">
      <header className="top">
        <div className="brand"><span className="mark">+</span>CareSlot</div>
        <div className="who">
          <span>{user.name}</span>
          <em>{user.role}</em>
          <button className="outline sm" onClick={logout}>Log out</button>
        </div>
      </header>
      <main><Page /></main>
    </div>
  );
}
