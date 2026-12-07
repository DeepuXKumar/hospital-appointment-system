# CareSlot – Hospital Appointment System

A frontend-only hospital appointment system built with **React (Vite)**, styled after a soft lavender-gradient hospital landing design (dark pill buttons, light headings). There is no backend:
all data (users, doctors, appointments) is stored in the browser's `localStorage`, seeded with demo data on first load.

## Run it

```bash
npm install
npm run dev        # development server at http://localhost:5173
npm run build      # production build in /dist
npm run preview    # serve the production build
```

Requires Node.js 18 or newer.

## Deploy to GitHub Pages

Push to the `main` or `master` branch to build and deploy the site. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

## Demo accounts

| Role    | Email                | Password   |
|---------|----------------------|------------|
| Patient | patient@careslot.com | patient123 |
| Doctor  | meera@careslot.com   | doctor123  |
| Admin   | admin@careslot.com   | admin123   |

(Other doctors: arjun@careslot.com, kavita@careslot.com – same password.)

## Features

**Patient**
- Register and log in
- Filter doctors by specialty, pick a date, and choose from open 30-minute slots (taken and past slots are disabled)
- View upcoming and past appointments, read doctor's notes, cancel appointments

**Doctor**
- See today's load, pending requests and completed visits
- Confirm pending appointments, mark confirmed ones completed with visit notes, or cancel

**Admin (front desk)**
- Overview counts, filter all appointments by status, cancel any active appointment
- Add doctors (creates their login, working days and hours) and remove doctors (their active appointments are cancelled)
- Reset demo data

## Project structure

```
src/
  main.jsx        app entry
  App.jsx         header + role-based page
  store.jsx       localStorage-backed state and actions (login, book, confirm, ...)
  seed.js         demo data
  utils.js        date and slot helpers
  ui.jsx          shared components (tabs, status badge, appointment slip)
  pages/          Login, Patient, Doctor, Admin
  styles.css
```

## Notes

- Passwords are stored as plain text in localStorage because this is a demo without a server. Do not use real credentials.
- To connect a real backend later, replace the actions in `src/store.jsx` with API calls.
