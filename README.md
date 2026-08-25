# Fleet Management System — Frontend (React + Vite)

## Prerequisites
- Node.js 18+ installed
- The backend running at `http://127.0.0.1:8000` (see `../backend/README.md`)

## Setup steps

1. **Open a terminal in the `frontend` folder.**
2. **Install dependencies:**
   ```
   npm install
   ```
3. **Run the dev server:**
   ```
   npm run dev
   ```
4. **Open** `http://localhost:5173` in your browser.

## What's built
- **Login** — JWT auth against `POST /api/auth/login`, token stored in `localStorage`
- **Protected routes** — any page under the main layout redirects to `/login` if not authenticated
- **Axios interceptors** (`src/api/client.js`) — attaches the JWT to every request automatically,
  and redirects to `/login` on a 401 response
- **Dashboard** — summary cards from `GET /api/dashboard/summary`
- **Vehicles** — list + search + add, with Make/Model cascading dropdowns
- **Drivers** — list + search + add
- **Suppliers** — list + search + add
- **Vehicle Allotment (Assignments)** — list + create, with lifecycle status buttons that only
  show the valid next steps (Available → Assigned → Dispatched → Handover → Recovery → Relieved),
  matching the backend's enforced transitions
- **Staff** — list + search + add, with Department → Designation cascading dropdowns

## Project structure
```
src/
  api/
    client.js       — axios instance + interceptors
    endpoints.js     — one function per backend endpoint used
  AuthContext.jsx    — login/logout state, stored in localStorage
  components/
    Layout.jsx       — sidebar + topbar shell for all authenticated pages
    Modal.jsx         — reusable modal used by every "Add ___" form
    ProtectedRoute.jsx
  pages/
    Login.jsx, Dashboard.jsx, Vehicles.jsx, Drivers.jsx,
    Suppliers.jsx, Assignments.jsx, Staff.jsx
```

## Coming next (not yet built)
- Edit/View detail pages for each entity (currently list + add only)
- Vehicle Documents upload UI, Trips/Dispatch UI, Payments UI
- Reports & Notifications pages
- Role-based UI (currently all logged-in users see the same nav —
  backend already enforces permissions regardless)
