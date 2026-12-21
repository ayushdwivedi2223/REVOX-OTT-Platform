# REVOX — Full-Stack Entertainment Platform MVP
**Binge Beyond Limits.**

This repository contains a connected React + FastAPI + MongoDB full-stack MVP.

## Stack
- Frontend: React, Vite, Framer Motion, Lucide
- Backend: FastAPI, Python, Motor (async MongoDB)
- Database: MongoDB Atlas or local MongoDB
- Auth: JWT bearer tokens + bcrypt password hashing
- AI: Groq chat completions integration + REVOX AI Scene Finder
- API docs: Swagger at `/docs`

## Run locally

### 1) Requirements
- Node.js 18+
- Python 3.10+
- MongoDB local or MongoDB Atlas URI
- Optional Groq API key for live REVOX AI and semantic Scene Finder searches

### 2) Start backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
# macOS/Linux: cp .env.example .env
```
Edit `backend/.env`: set `MONGODB_URI`, `JWT_SECRET`, and change the admin password.
```bash
uvicorn app.main:app --reload --port 8000
```
Backend docs: http://localhost:8000/docs

### 3) Start frontend (new terminal)
```bash
cd frontend
npm install
# copy .env.example .env and edit VITE_API_URL if needed
npm run dev
```
Open http://localhost:5173

## Seeded admin
The backend creates an admin account on first startup using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env`.
Defaults in `.env.example` are for local development only. Change them before any deployment.
Sign in with that email/password; an Admin link appears in the footer. Admin can add titles.

## API overview
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Login / JWT | No |
| GET | `/api/auth/me` | Current user | Yes |
| GET | `/api/movies` | Browse titles | No |
| POST | `/api/movies` | Create title | Admin |
| PUT/DELETE | `/api/movies/{id}` | Update/archive title | Admin |
| GET/POST | `/api/watchlist` | Read/add watchlist | Yes |
| DELETE | `/api/watchlist/{movie_id}` | Remove title | Yes |
| POST | `/api/ai/recommend` | Groq-powered discovery | Yes |
| POST | `/api/scene-finder/search` | Scene description, screenshot, song/lyrics search against the REVOX catalogue | Yes |
| POST | `/api/watch-parties` | Create room code | Yes |
| POST | `/api/watch-parties/{code}/join` | Join room | Yes |
| GET | `/api/admin/overview` | Admin stats | Admin |
| GET | `/health` | Backend + DB health | No |


## REVOX AI Scene Finder
The Scene Finder is available from the top navigation after signing in. It supports:
- Natural-language scene descriptions (Hindi or English clues can be entered; matching quality depends on the configured AI model and catalogue metadata).
- Screenshot uploads in JPG, PNG, or WEBP format (maximum 8 MB).
- Song titles, lyrics, singer clues, and song descriptions (text search only).

Set `GROQ_API_KEY` to enable semantic matching. For screenshot recognition, also set `GROQ_VISION_MODEL` to a vision-capable model available to your Groq account. Keep both values on the backend; never put provider keys in Vite/frontend environment variables. Without a Groq key, text clues use a basic keyword-matching fallback.

**Current limitations:** results can only match titles already present in the REVOX MongoDB catalogue. Screenshot matching asks the configured vision model to interpret the image and compare it with catalogue metadata; it does not search every movie frame on the internet. Song lyrics/descriptions are supported, but direct audio-clip recognition/fingerprinting is not implemented and requires a separate licensed audio-recognition provider. Add licensed metadata and reference material to improve recall.

## Important production notes
- This is an educational MVP foundation, not a production OTT service.
- It does not include licensed films or a media delivery/CDN pipeline. The player is a placeholder; add only content you own or are licensed to distribute.
- Watch Party currently creates and joins rooms, but synchronized playback/WebSockets are a future milestone.
- Add email verification, password reset, rate limiting, refresh-token rotation, audit logging, secure secret management, backups, and monitoring before production.
- Restrict CORS to your real frontend domain and use HTTPS in deployment.
- Never commit `.env` or API keys.
