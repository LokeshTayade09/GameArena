# GameArena - Esports Tournament & Gaming Platform

GameArena is a modern, responsive esports tournament platform with a state-of-the-art OLED dark design, neon styling, and fluid transitions.

It empowers competitive players to create profiles, form squads, register for tournaments, view live brackets, and submit match scores. It also provides an admin control dashboard to manage users, verify scores, launch tournaments, and crown champions.

---

## 🚀 Key Features

### 🎮 Player Flow
- **Authentication**: JWT-based login, registration with gaming ID profiles and encrypted credentials.
- **Rosters & Teams**: Establish a 6-player squad, invite members by username, join/leave rosters, and track squad wins, losses, and points.
- **Tournament Feeds**: Search and filter tournaments by game and status. Register squads for active tournaments.
- **Interactive Matches**: Check match dates/times and review completed outcomes. Roster captains can submit match scores directly.
- **Standings & brackets**: Track League tables or view visual Knockout Brackets.

### 🛡️ Admin Flow
- **User Directory**: View all players and toggle roles between Admin and Player, or delete accounts.
- **Squad Control**: Review and remove teams.
- **Tournament Creator**: Define prize pools, deadlines, max teams, entry fees, and format rules.
- **Match Orchestrator**: Automatically generate brackets (with bye-handling) or League schedules. Update details, submit results, and verify scores.

---

## 🛠️ Technology Stack

- **Database**: **Supabase (PostgreSQL)** with Row Level Security (RLS) & MongoDB fallback
- **Backend API**: Node.js & Express.js with `@supabase/supabase-js`
- **Frontend UI**: React 19, React Router v7, Vite
- **Security**: JSON Web Tokens (JWT) & bcryptjs (password hashing)
- **Styling**: Vanilla CSS (OLED dark theme, glassmorphism, responsive grid layouts)

---

## 📂 Project Structure

```text
GameArena/
├── supabase/
│   ├── schema.sql           # Complete Supabase PostgreSQL table DDL & RLS policies
│   └── seed.sql             # SQL seed script with mock tournaments, teams & users
│
├── backend/
│   ├── config/
│   │   ├── supabase.js      # Supabase client initialization
│   │   └── db.js            # MongoDB connection (fallback)
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── teamController.js
│   │   ├── tournamentController.js
│   │   ├── matchController.js
│   │   └── leaderboardController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── adminMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Team.js
│   │   ├── Tournament.js
│   │   └── Match.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── teamRoutes.js
│   │   ├── tournamentRoutes.js
│   │   ├── matchRoutes.js
│   │   └── leaderboardRoutes.js
│   ├── utils/
│   │   ├── supabaseHelper.js  # Schema & JSON response transformer
│   │   ├── seedSupabase.js    # Programmatic Supabase database seeder
│   │   ├── generateToken.js
│   │   ├── leaderboard.js
│   │   └── seedData.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    └── src/
        ├── components/
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        ├── services/
        │   ├── api.js
        │   ├── supabase.js     # Supabase Browser client
        │   ├── authService.js
        │   ├── teamService.js
        │   ├── tournamentService.js
        │   └── matchService.js
        ├── styles/
        ├── App.jsx
        └── main.jsx
```

---

## ⚡ Supabase Setup Guide

### 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a free project.
2. Navigate to **Project Settings** -> **API**.
3. Copy the **Project URL**, **anon key**, and **service_role key**.

### 2. Run Database Migrations in Supabase
1. In your Supabase Dashboard, click on **SQL Editor** in the left sidebar.
2. Click **New Query**, copy the contents of [`supabase/schema.sql`](file:///c:/Users/Lokesh%20Tayade/OneDrive/Documents/Projects/GameArena/supabase/schema.sql) and click **Run**.
3. (Optional) Run [`supabase/seed.sql`](file:///c:/Users/Lokesh%20Tayade/OneDrive/Documents/Projects/GameArena/supabase/seed.sql) in SQL Editor to populate initial tournaments, captains, and teams.

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (v18+ recommended)

### 1. Backend Setup
1. Open a terminal and navigate to `backend`:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your `backend/.env` file:
   ```env
   PORT=5000
   NODE_ENV=development
   JWT_SECRET=gamearena_jwt_secret_key_2026_super_secure

   # Supabase Configuration
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   ```
4. (Optional) Seed your Supabase database via Node CLI:
   ```bash
   npm run seed:supabase
   ```
5. Start the backend developer server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup
1. Open a new terminal and navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your `frontend/.env` file:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   VITE_API_URL=http://localhost:5000/api
   ```
4. Start the Vite React developer server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:5173`.

---

## 🔑 Sample Credentials (Pre-Seeded)

Use these accounts to explore platform features (password for all: `password123`):

### System Administrator
- **Username**: `admin`
- **Password**: `password123`
- **Capability**: Create & edit tournaments, generate brackets, verify matches, manage users.

### Squad Captains (BGMI & Valorant)
1. **Lokesh Alpha** (BGMI, Team Alpha Captain)
   - **Username**: `alpha_captain`
   - **Password**: `password123`
2. **Rohan Titan** (BGMI, Team Titans Captain)
   - **Username**: `titan_captain`
   - **Password**: `password123`
3. **Aditya Warrior** (Valorant, Team Warriors Captain)
   - **Username**: `warrior_captain`
   - **Password**: `password123`
4. **Siddharth Phoenix** (Valorant, Team Phoenix Captain)
   - **Username**: `phoenix_captain`
   - **Password**: `password123`

---

## 📡 API Endpoints Summary

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Users**: `GET /api/users`, `GET /api/users/:id`, `PUT /api/users/:id`, `DELETE /api/users/:id`
- **Teams**: `GET /api/teams`, `POST /api/teams`, `GET /api/teams/:id`, `PUT /api/teams/:id`, `POST /api/teams/:id/members`, `POST /api/teams/:id/join`, `POST /api/teams/:id/leave`
- **Tournaments**: `GET /api/tournaments`, `POST /api/tournaments`, `GET /api/tournaments/:id`, `POST /api/tournaments/:id/register`, `POST /api/tournaments/:id/start`, `POST /api/tournaments/:id/complete`
- **Matches**: `GET /api/matches`, `GET /api/matches/:id`, `POST /api/matches/:id/result`, `POST /api/matches/:id/verify`
- **Leaderboards**: `GET /api/leaderboard/:tournamentId`
