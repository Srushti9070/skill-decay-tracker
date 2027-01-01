# Skill Decay Tracker

A full-stack MERN application that shows developers which core JavaScript skills fade when they stop practising without AI autocomplete.

## Stack

- **Frontend:** React 19 (Vite), React Router, **Monaco Editor**, **Recharts**, Lucide Icons, custom CSS design system (light & dark modes)
- **Backend:** Node.js, Express 5, **Mongoose / MongoDB**, JWT auth (`httpOnly` cookies + Bearer fallback), `bcryptjs`, `zod`, `helmet`, `express-rate-limit`

## Core Features

1. **Accounts & Skill Selection** — Sign up, log in, and choose from **12 skills across 3 categories** (inspired by LeetCode & HackerRank for students in any field):
   - **JavaScript Core (4):** `loops`, `arrays`, `objects`, `async`
   - **DSA & Algorithms (6):** `strings`, `recursion`, `hashmaps`, `sorting_search`, `trees_graphs`, `dp_greedy`
   - **SQL & Complexity (2):** `sql` (with SQL syntax highlighting in Monaco Editor), `complexity`
2. **Timed Challenges** — Mixed multiple-choice and *predict the output* questions with syntax-highlighted **Monaco Editor** snippets, per-question countdowns, auto-advance on timeout, and **pasting blocked** on output inputs.
3. **Score & History Chart** — Each question scores 0 (incorrect/timed out) or `70 + up to 30 speed bonus` points. Scores are plotted over time with Recharts.
4. **Decay Score** — Transparent formula computed from personal best, latest result, practice count, and days since last practice.
5. **In-App Reminders** — Notification bell, unread count, reminder drawer, and dashboard banner for neglected skills, with persistent snooze (2 days) and dismiss (24 hours).

## Standout Features

1. **Skill Garden Home Screen** — Each of the 12 skills has a distinct botanical SVG specimen (Spiral Fern, Indexed Bamboo, Branching Bonsai, Tide Lotus, Ribbon Vine, Fractal Moss, Lattice Clover, Compass Pine, Canopy Oak, Stepping Succulent, Strata Reed, Sundial Aloe) that blooms when thriving and visibly wilts/fades when neglected.
2. **Forgetting Forecast (Estimate)** — Projects retention health over the next 30 days using an exponential curve and estimates when a skill may dip below 50%. Clearly labelled as an estimate.
3. **Confidence vs Reality** — Rate your confidence (1–5) before each challenge, then compare against your server-graded score after each session and across skills.

## Security Rules Implemented

- Passwords hashed with `bcryptjs` (cost 10); `passwordHash` is excluded by default (`select: false`).
- All inputs validated server-side with `zod` and client-side with accessible inline errors.
- Secrets (`JWT_SECRET`, `MONGODB_URI`, `PORT`) stored in `server/.env` (never committed). See `server/.env.example`.
- Challenge answers are graded **exclusively on the server**—correct answers are never returned before submission.
- **No user code is ever executed on the server** (no `eval`, `vm`, or shell execution). Predicted outputs use safe normalized string comparison.

## Decay & Forecast Formula

```text
masteryBase     = 0.55 * personalBest + 0.45 * latestScore
stabilityDays   = 4 + min(practiceCount, 12) * 0.9 + (personalBest / 100) * 6
retentionFactor = exp(-daysSinceLastPractice / stabilityDays)
healthScore     = round(clamp(masteryBase * retentionFactor, 0, 100))
decayScore      = 100 - healthScore
```

**Forgetting Forecast (Estimate):**
```text
projectedHealth(t) = round(clamp(masteryBase * exp(-(daysIdle + t) / stabilityDays), 0, 100))
```

## Project Structure

```text
skill-decay-tracker/
├── package.json              # Convenience root scripts
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js          # MongoDB connection & server entry
│       ├── app.js            # Express middleware & API routes
│       ├── config.js         # Env validation
│       ├── constants.js      # Skill metadata & decay config
│       ├── seed.js           # Idempotent seed script (28 curated JS questions)
│       ├── models/           # User, Question, ChallengeSession, PracticeAttempt
│       ├── middleware/       # JWT auth, Zod validator, central error handler
│       ├── routes/           # auth, skills, challenges, reminders, analytics
│       └── utils/            # decay.js, scoring.js, tokens.js, utils.test.js
└── client/
    ├── index.html
    ├── vite.config.js        # Proxies /api -> http://localhost:5000
    └── src/
        ├── api/client.js
        ├── context/          # AuthContext, ThemeContext
        ├── components/       # Navbar, PlantIllustration, CodeBlock, ReminderDrawer, Toast
        └── pages/            # Landing, Auth, Onboarding, GardenHome, SkillDetail, Challenge, Analytics, Settings
```

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Configure environment variables

Copy `server/.env.example` to `server/.env` and set a strong `JWT_SECRET` (at least 32 characters):

```bash
cp server/.env.example server/.env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Seed challenge questions

```bash
npm run seed
```

Seeds **76 curated questions** across all 12 skills (mixing multiple-choice and *predict the output*, including SQL syntax-highlighted questions). Safe to re-run anytime (idempotent upsert).

### 4. Run development servers

In two terminals:

```bash
# Terminal 1 — API server (http://localhost:5000)
npm run dev:server

# Terminal 2 — Vite frontend (http://localhost:5173)
npm run dev:client
```

### 5. Run unit tests & production build

```bash
npm run test:unit --prefix server
npm run build
```

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create account (hashed password, JWT cookie) |
| `POST` | `/api/auth/login` | Log in |
| `POST` | `/api/auth/logout` | Clear auth cookie |
| `GET` | `/api/auth/me` | Current user profile |
| `PATCH` | `/api/auth/skills` | Save selected JavaScript skills |
| `PATCH` | `/api/auth/preferences` | Update name and reminder settings |
| `GET` | `/api/skills/catalog` | Public catalog of the 4 skills |
| `GET` | `/api/skills/overview` | Garden metrics, decay scores & statuses |
| `GET` | `/api/skills/:skill/detail` | Score history, formula breakdown & forecast |
| `POST` | `/api/challenges/start` | Start timed session with confidence rating |
| `GET` | `/api/challenges/:sessionId` | Load active or completed session |
| `POST` | `/api/challenges/:sessionId/submit` | Grade answers on server & save attempt |
| `GET` | `/api/reminders` | Active neglected-skill reminders |
| `POST` | `/api/reminders/:skill/dismiss` | Dismiss reminder for 24h |
| `POST` | `/api/reminders/:skill/snooze` | Snooze reminder for 1–14 days |
| `GET` | `/api/analytics/forecast` | 30-day forgetting forecast timeline (estimate) |
| `GET` | `/api/analytics/confidence-vs-reality` | Calibration gap summary & per-skill chart data |
