# SalesVerse 🚀

> AI-powered CRM built with React, Node.js, Express, and MongoDB

## ✨ Features
- **Lead Management** — AI scoring, status tracking, bulk search & filter
- **Sales Pipeline** — Kanban board with 6 stages
- **Customer 360** — Lifecycle tracking, full timeline
- **Activities** — Log calls, emails, meetings, tasks
- **Analytics** — Revenue charts, lead sources, funnel
- **AI Suite** — Email generator, meeting summarizer, 6-month forecast, CRM chatbot
- **Settings** — Profile, org, password, theme (light/dark/system)
- **Landing Page** — Professional homepage before login
- **Demo Data** — Pre-loaded with 50 leads, 30 customers, 25 deals, 100 activities

## 🔑 Demo Login
```
Email:    demo@salesverse.ai
Password: Demo@1234
```
Run `npm run seed` in backend first to load demo data.

## 🚀 Quick Start

### 1. Extract and install
```bash
# Backend
cd SalesVerse/backend
npm install

# Frontend (new terminal)
cd SalesVerse/frontend
npm install
```

### 2. Configure environment
```bash
# Backend
cp .env.example .env
# Edit .env — fill in MONGODB_URI and JWT secrets (see .env.example)

# Frontend
echo "VITE_API_URL=http://localhost:5000/api/v1" > .env
```

### 3. Seed demo data (optional but recommended)
```bash
cd SalesVerse/backend
npm run seed
```

### 4. Start both servers
```bash
# Terminal 1 — Backend
cd SalesVerse/backend
npm run dev
# → Server running on http://localhost:5000

# Terminal 2 — Frontend
cd SalesVerse/frontend
npm run dev
# → App running on http://localhost:5173
```

### 5. Open the app
Visit `http://localhost:5173` → Click **Login with Demo** → use demo credentials above.

## 🗺 Project Structure
```
SalesVerse/
├── backend/
│   ├── src/
│   │   ├── config/         # Database connection
│   │   ├── models/         # Mongoose schemas (User, Lead, Customer, Deal, Activity, Org)
│   │   ├── controllers/    # HTTP handlers
│   │   ├── services/       # Business logic
│   │   ├── routes/         # Express routes
│   │   ├── middlewares/    # Auth, error handler
│   │   ├── ai/             # AI service (email, forecast, assistant)
│   │   ├── analytics/      # Aggregation pipelines
│   │   ├── utils/          # AppError
│   │   └── seed/           # Demo data seeder
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── app/            # Router, AppLayout, ProtectedRoute
    │   ├── components/     # UI components, Sidebar, Topbar
    │   ├── context/        # ThemeContext
    │   ├── features/       # landing, auth, dashboard, leads, customers,
    │   │                   # pipeline, activities, analytics, ai, settings
    │   ├── hooks/          # useDebounce, useAuth, useLocalStorage
    │   ├── services/api/   # Axios instance + all API functions
    │   ├── store/          # Redux store, authSlice, uiSlice
    │   └── styles/         # globals.css (design system)
    └── package.json
```

## 🔧 Environment Variables

### Backend (`backend/.env`)
| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default: 5000) |
| `MONGODB_URI` | **Yes** | MongoDB Atlas connection string |
| `JWT_SECRET` | **Yes** | 48+ char random string |
| `JWT_REFRESH_SECRET` | **Yes** | Different 48+ char random string |
| `FRONTEND_URL` | **Yes** | Frontend origin for CORS |
| `OPENAI_API_KEY` | No | Enable real AI (demo mode without it) |

**AI features (DeepSeek):**
| Variable | Required | Description |
|---|---|---|
| `AI_BASE_URL` | No | OpenAI-compatible endpoint. Default: DeepSeek (`https://api.deepseek.com`) |
| `AI_MODEL` | No | Default: `deepseek-v4-flash` (fast/non-thinking). Use `deepseek-v4-pro` for reasoning-heavy tasks. |
| `AI_API_KEY` | No | Your DeepSeek API key, from [platform.deepseek.com/api_keys](https://platform.deepseek.com/api_keys). Falls back to `OPENAI_API_KEY` if unset. Without a key, AI features run in rule-based demo mode. |

> **Note:** DeepSeek's older model names `deepseek-chat`/`deepseek-reasoner` are deprecated 2026-07-24 — this project uses the current `deepseek-v4-flash`/`deepseek-v4-pro` names. To use a different provider entirely (OpenAI, Groq, Together AI, etc), just point `AI_BASE_URL`/`AI_MODEL` at it — any OpenAI-compatible chat completions endpoint works.

### Frontend (`frontend/.env`)
| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | **Yes** | Backend API base URL |

## 📦 NPM Scripts
| Command | Directory | Action |
|---|---|---|
| `npm run dev` | backend | Start backend with hot-reload |
| `npm start` | backend | Start backend (production) |
| `npm run seed` | backend | Load demo data into MongoDB |
| `npm run dev` | frontend | Start Vite dev server |
| `npm run build` | frontend | Build for production |

## 🚢 Deployment
- **Frontend** → Vercel (set `VITE_API_URL` env var to backend URL)
- **Backend** → Render (set all `.env` variables in dashboard)
- **Database** → MongoDB Atlas (free M0 tier)

## 🐛 Common Issues
| Error | Fix |
|---|---|
| `ECONNREFUSED` on frontend | Backend is not running — start it first |
| `Authentication failed` (MongoDB) | Wrong password in `MONGODB_URI` — check for special chars like `@`, encode as `%40` |
| `Port 5000 in use` (macOS) | Change to `PORT=5001` in backend `.env` and update frontend `.env` |
| `Cannot find package` | Run `npm install` in both `backend/` and `frontend/` |
