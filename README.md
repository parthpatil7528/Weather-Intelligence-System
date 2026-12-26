# Weather Intelligence & Decision Support System

An enterprise-grade, high-reliability PWA (Progressive Web App) weather intelligence platform delivering real-time forecasts, AI-driven risk assistance, historical climate analytics, activity risk simulation, and interactive 3D geospatial mapping.

---

## 🌟 Key Features

1. **Interactive 3D Atmospheric Earth (`WeatherGlobe.jsx`)**:
   - Realistic solid sphere with deep ocean blue shading, procedural continent layouts (Americas, Europe, Asia, India peninsula, Africa, Australia), and atmospheric glow halo.
   - Clickable 3D city pins for Pune, Mumbai, Delhi, London, Tokyo, and New York.
   - Live glowing marker for currently selected/searched city with smooth rotation interpolation.
2. **Reliability-Aware Weather Engine**:
   - Evaluates forecast confidence, data freshness, completeness, and model disagreement across multiple meteorological sources (Open-Meteo).
3. **AI Risk Assistant & Chatbot**:
   - Contextual meteorological advisory assistant with offline fallback and safety guardrails.
4. **Activity Risk & Decision Simulator**:
   - Real-time calculations for outdoor aviation, agriculture, logistics, and emergency planning.
5. **Historical Analytics & Advanced Charts**:
   - Interactive Chart.js analytics and trends visualization.
6. **Robust Backend & Supabase Integration**:
   - Express.js backend with helmet security, rate-limiting, comprehensive CORS configuration, and Supabase persistent user profiles / saved alerts.

---

## 📁 Project Structure

```text
Weather-Intelligence-System/
├── client/                 # React + Vite + PWA + Three.js Frontend
│   ├── src/
│   │   ├── components/     # Globe, Charts, Layout, Chatbot, Three, etc.
│   │   ├── context/        # AuthContext, ThemeContext
│   │   ├── pages/          # Dashboard, Historical, Risk, Simulator, Alerts, Auth
│   │   ├── services/       # API client & Supabase client
│   │   ├── utils/          # Activity & Forecast reliability engines
│   │   └── tests/          # Vitest unit tests
├── server/                 # Express.js REST API Backend
│   ├── src/
│   │   ├── config/         # Environment & Supabase admin setup
│   │   ├── controllers/    # Weather data & health controllers
│   │   ├── middleware/     # Error handling & validation
│   │   ├── routes/         # Weather & health routes
│   │   └── tests/          # Backend unit tests
└── supabase/               # SQL schema and migration scripts
```

---

## 🚀 Local Development Setup

### Prerequisites
- Node.js (v18+ recommended)
- npm (v9+)

### 1. Clone & Install Dependencies
```bash
# Install root, server, and client dependencies
npm run install:all
```
*(Or install individually: `npm install`, `cd server && npm install`, `cd ../client && npm install`)*

### 2. Environment Configuration
- **Server Environment (`server/.env`)**:
  ```env
  PORT=5000
  NODE_ENV=development
  CLIENT_ORIGIN=http://localhost:5173
  SUPABASE_URL=your_supabase_url
  SUPABASE_ANON_KEY=your_supabase_anon_key
  SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
  ```
- **Client Environment (`client/.env`)**:
  ```env
  VITE_API_BASE_URL=http://localhost:5000/api
  VITE_SUPABASE_URL=your_supabase_url
  VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
  ```

### 3. Run Locally (Concurrent Dev Mode)
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
- Health Endpoint: `http://localhost:5000/api/health`

---

## 🧪 Testing

Run automated backend and frontend test suites:
```bash
npm test
```

Run client production build verification:
```bash
npm.cmd --prefix client run build
```

---

## 🌐 Deployment Instructions

### Backend Deployment (Render)
1. Create a new **Web Service** on [Render](https://render.com).
2. Connect your GitHub repository.
3. Configure settings:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Set Environment Variables on Render:
   - `NODE_ENV`: `production`
   - `PORT`: `5000`
   - `CLIENT_URL`: `https://your-frontend-app.vercel.app`
   - `SUPABASE_URL`: (Your Supabase project URL)
   - `SUPABASE_ANON_KEY`: (Your Supabase anon key)

### Frontend Deployment (Vercel)
1. Import your repository into [Vercel](https://vercel.com).
2. Configure settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Set Environment Variables on Vercel:
   - `VITE_API_BASE_URL`: `https://your-backend-service.onrender.com/api`
   - `VITE_SUPABASE_URL`: (Your Supabase project URL)
   - `VITE_SUPABASE_ANON_KEY`: (Your Supabase anon key)
4. Deploy!

---

## 📄 License
MIT License
