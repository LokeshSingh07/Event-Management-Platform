# EventHub — Event Management & Registration Platform

A full-stack MERN (MongoDB, Express.js, React, Node.js) web application where organizations sign up, create events, build customizable public landing pages and dynamic registration forms, manage free ticket categories, and track participant registrations.

---

## Tech Stack & Choices

- **MongoDB + Mongoose**: Document-oriented NoSQL database. Ideal for storing flexible, per-event schemas such as customizable landing page sections (`landingPage.sections`), dynamic registration form fields (`registrationForm`), and arbitrary participant form responses (`responses`) without rigid migrations.
- **Express.js + Node.js**: Lightweight, clean REST API with middleware-based JWT authentication, server-side ownership checks, and Multer file uploads.
- **React (Vite) + Tailwind CSS**: Fast component-based frontend with responsive styling, React Router for navigation, and Axios for API calls.
- **Nodemailer**: Sends registration confirmation emails (automatically falls back to console logging when SMTP credentials are not configured).

---

## Project Structure

```
addon/
├── backend/
│   ├── server.js
│   ├── .env.example
│   └── src/
│       ├── config/db.js
│       ├── middleware/
│       │   ├── auth.js          # JWT verification & org loading
│       │   └── upload.js        # Multer local image upload
│       ├── models/
│       │   ├── Organization.js
│       │   ├── Event.js
│       │   └── Registration.js
│       ├── routes/
│       │   ├── auth.js          # Org register, login, /me
│       │   ├── upload.js        # Image upload endpoint
│       │   ├── events.js        # Org-scoped CRUD, dashboard, participants, CSV export
│       │   └── public.js        # Public event view & participant registration
│       └── utils/
│           ├── email.js         # Nodemailer confirmation email
│           └── slug.js          # Unique readable URL slug generator
└── frontend/
    ├── .env.example
    ├── vite.config.js
    └── src/
        ├── api/client.js
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── LandingPageRenderer.jsx
        │   ├── LandingBuilderTab.jsx
        │   ├── FormBuilderTab.jsx
        │   └── TicketsSettingsTab.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── DashboardPage.jsx
            ├── CreateEventPage.jsx
            ├── EventManagePage.jsx
            └── PublicEventPage.jsx
```

---

## Database Schema (ER Overview)

1. **Organization**: `_id`, `name`, `email` (unique), `phone`, `password` (bcrypt hashed), `logo`, `description`, `timestamps`
2. **Event**: `_id`, `organization` (ref `Organization`), `name`, `slug` (unique), `description`, `category`, `date`, `startTime`, `endTime`, `mode` (`online`/`offline`), `venue`, `organizerDetails`, `contactInfo`, `banner`, `logo`, `status` (`draft`/`published`/`closed`/`cancelled`), `maxCapacity`, `registrationStart`, `registrationEnd`, `landingPage` (`template`, `heading`, `subheading`, `highlights`, `bannerImage`, `galleryImages`, `theme`, `sections[]`), `registrationForm[]`, `ticketCategories[]`, `timestamps`
3. **Registration**: `_id`, `registrationId` (unique `REG-XXXXXXXX`), `event` (ref `Event`), `organization` (ref `Organization`), `ticketCategoryId`, `ticketCategoryName`, `participantName`, `participantEmail`, `participantPhone`, `responses` (Mixed), `timestamps`

---

## Setup Steps (Local)

### Prerequisites
- Node.js (v18+)
- MongoDB (local instance or MongoDB Atlas URI)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MONGODB_URI and JWT_SECRET (and optional SMTP_* values)
npm run dev
```
Backend runs on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Frontend runs on `http://localhost:5173` (Vite proxies `/api` and `/uploads` to `http://localhost:5000`).

---

## Features Completed (Core Modules 1–9 & 11)

- **Module 1 – Organization Registration & Auth**: Sign up (with logo upload), login, logout, bcrypt password hashing, JWT auth, and server-side ownership enforcement on all event/registration endpoints.
- **Module 2 – Organization Dashboard**: Total events, active events, total registrations, upcoming/past events, recent registrations, and quick create action.
- **Module 3 – Event Creation**: Basic details, online/offline mode, banner & logo uploads, capacity, and registration window.
- **Module 4 – Landing Page Builder**: Classic & Modern templates, heading/subheading/highlights, custom banner & gallery uploads, 7 configurable sections (About, Schedule, Speakers, Sponsors, Venue, FAQs, Contact) with up/down reordering, color/font customization, and live Preview mode.
- **Module 5 – Dynamic Registration Form Builder**: Add/remove fields, required/optional toggle, all 9 core field types (`short_text`, `long_text`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, `date`), custom options, and client/server validation.
- **Module 6 – Ticket Categories & Capacity**: Multiple free ticket categories, per-category quantity, max event capacity, registration start/end dates, remaining seat counts, and automatic cutoff when full or expired.
- **Module 7 – Publishing & Public Link**: Unique readable `/event/:slug` URLs, public viewing/registration without login, publish/unpublish/close/cancel actions.
- **Module 8 – Participant Registration**: Saves all dynamic responses, generates unique `REG-XXXXXXXX` ID, atomic seat increment, confirmation page, and Nodemailer confirmation email.
- **Module 9 – Event Management Dashboard**: Per-event stats, category breakdown, participant search (name/email/phone/Reg ID), filter by ticket category and date, full participant details modal, CSV export, and event actions.
- **Module 11 – UI/UX**: Responsive Tailwind UI, loading/error/empty states, client & server validation.

## Features Skipped (Optional Bonus)
- Admin panel (Module 10), QR code ticket PDFs, drag-and-drop section reordering (up/down buttons used instead), registrations-over-time chart, and file-upload form fields.

## Assumptions
- If SMTP environment variables (`SMTP_USER`, `SMTP_PASS`) are not set, confirmation emails are logged to the backend console instead of failing registration.
- Uploaded images are stored locally in `backend/uploads/` and served via `/uploads`.
