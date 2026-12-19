# MediCare Hospital Management (Node.js + Express + MongoDB)

## Setup
1. Install Node.js 18+ and MongoDB (local) or create a free MongoDB Atlas cluster.
2. Edit `.env` (set `MONGO_URI` and a strong `JWT_SECRET`).
3. Install and seed:
   ```
   npm install
   npm run seed     # creates admin user + sample doctors/patients
   npm start        # or: npm run dev
   ```
4. Open http://localhost:5000 and log in with `admin@medicare.com` / `admin123`.

## Structure
```
server.js            Express app, serves /public and /api
config/db.js         MongoDB connection
models/              User, Patient, Doctor, Appointment, Bill
middleware/auth.js   JWT check
routes/              auth, patients, doctors, appointments, bills, stats
seed.js              Admin user + sample data
public/              Frontend (Login, Home, Management pages)
```

## API (all except /auth/login need `Authorization: Bearer <token>`)
| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/login | Login, returns JWT |
| GET | /api/auth/me | Current user |
| GET/POST | /api/patients | List / add patient |
| PUT/DELETE | /api/patients/:id | Update / delete patient |
| GET/POST | /api/doctors | List / add doctor |
| PUT/DELETE | /api/doctors/:id | Update / delete doctor |
| GET/POST | /api/appointments | List / book (auto-creates pending bill) |
| PATCH | /api/appointments/:id/status | Change status |
| DELETE | /api/appointments/:id | Delete (cancels pending bill) |
| GET/POST | /api/bills | List / generate bill |
| PATCH | /api/bills/:id/pay | Mark paid |
| PATCH | /api/bills/:id/cancel | Cancel |
| GET | /api/stats | Dashboard totals |
