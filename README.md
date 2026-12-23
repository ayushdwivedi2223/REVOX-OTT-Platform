REVOX — Binge Beyond Limits. 🎬

<p align="center">
  <strong>A Premium Full-Stack OTT Entertainment Platform</strong>
  <br />
  Discover movies, explore entertainment, find memorable scenes with AI, and build your personal watchlist.
</p><p align="center">
  <a href="http://3.109.200.13"><strong>🌐 Live Demo</strong></a> •
  <a href="http://3.109.200.13/docs"><strong>📖 API Documentation</strong></a> •
  <a href="https://github.com/ayushdwivedi2223/REVOX-OTT-Platform"><strong>💻 GitHub Repository</strong></a>
</p>---

🚀 Live Preview

Experience REVOX:

"http://3.109.200.13" (http://3.109.200.13)

Deployment: AWS EC2
Frontend Server: Nginx
Backend: FastAPI + Docker
Database: MongoDB Atlas

«Note: The current live deployment uses HTTP. HTTPS and a custom domain are planned improvements.»

---

📌 About The Project

REVOX is a full-stack OTT entertainment platform developed to provide a modern movie discovery and personalized entertainment experience.

It combines a responsive React frontend with a FastAPI backend, MongoDB database, JWT-based authentication, and AI-powered discovery capabilities.

The platform includes movie browsing, user authentication, personal watchlists, AI recommendations, an intelligent Scene Finder, and Watch Party room creation.

REVOX is currently developed as an educational full-stack MVP with a foundation for future expansion.

Tagline: Binge Beyond Limits.

---

✨ Key Features

🎥 Movie Discovery

- Browse a curated movie catalogue.
- Explore movie details and descriptions.
- Discover trending and featured titles.
- Search and filter available movies.
- View movie posters and artwork.

🔐 Authentication & User Management

- User registration and login.
- JWT-based authentication.
- Secure password hashing using bcrypt.
- Protected user-specific features.

❤️ Personal Watchlist

- Add movies to your personal watchlist.
- View saved movies.
- Remove movies from your list.
- User-specific watchlist management.

🤖 REVOX AI

- AI-assisted movie discovery.
- Natural-language recommendation requests.
- Groq API integration.
- Personalized entertainment suggestions.

🔎 AI Scene Finder

Find movies using different types of clues:

- Describe a memorable movie scene in Hindi or English.
- Upload a screenshot to identify matching catalogue titles.
- Search using song titles, lyrics, singer clues, or descriptions.
- AI-assisted matching against the REVOX movie catalogue.

🎉 Watch Party

- Create a Watch Party room.
- Generate a room code.
- Join an existing room using its code.

🛠️ Admin Dashboard

- Admin authentication.
- View administrative statistics.
- Add and manage movie catalogue entries.

---

🧰 Tech Stack

Category| Technologies
Frontend| React.js, Vite
Styling| CSS3, Responsive Design
UI & Animation| Framer Motion, Lucide Icons
Backend| Python, FastAPI
Database| MongoDB Atlas
Database Driver| Motor
Authentication| JWT, bcrypt
AI Integration| Groq API
API Communication| REST API, HTTPX
Deployment| AWS EC2
Containerization| Docker
Web Server| Nginx
Version Control| Git, GitHub

---

🏗️ System Architecture

                 USER / BROWSER
                       |
                       v
              REVOX React Frontend
                   (Vite)
                       |
                       v
                  AWS EC2
                       |
                       v
                  NGINX SERVER
                       |
              +--------+--------+
              |                 |
              v                 v
        Static Frontend     /api Requests
                                  |
                                  v
                           Docker Container
                                  |
                                  v
                           FastAPI Backend
                                  |
                    +-------------+-------------+
                    |             |             |
                    v             v             v
                MongoDB        Groq API       OMDb API
                Atlas          AI Services    Metadata

---

📂 Project Structure

REVOX-OTT-Platform/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── routes/
│   │   ├── services/
│   │   └── ...
│   │
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── styles.css
│   │
│   ├── public/
│   ├── package.json
│   └── index.html
│
├── docs/
│
├── .gitignore
└── README.md

---

⚙️ Getting Started

Follow these instructions to run REVOX locally.

1. Prerequisites

Install the following:

- Node.js 18+
- Python 3.10+
- MongoDB Atlas account or local MongoDB
- Git
- Groq API key (optional, for AI functionality)

2. Clone the Repository

git clone https://github.com/ayushdwivedi2223/REVOX-OTT-Platform.git

cd REVOX-OTT-Platform

3. Backend Setup

Navigate to the backend directory:

cd backend

Create a virtual environment:

python -m venv .venv

Activate the environment:

Windows:

.venv\Scripts\activate

macOS / Linux:

source .venv/bin/activate

Install dependencies:

pip install -r requirements.txt

Create the environment file:

Windows PowerShell:

Copy-Item .env.example .env

macOS / Linux:

cp .env.example .env

Configure your environment variables in "backend/.env":

APP_NAME=REVOX API
ENVIRONMENT=development

MONGODB_URI=your_mongodb_connection_string
DATABASE_NAME=revox

JWT_SECRET=your_strong_random_secret
JWT_ALGORITHM=HS256

FRONTEND_ORIGINS=http://localhost:5173

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=your_supported_groq_model

OMDB_API_KEY=your_omdb_api_key

ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_strong_admin_password

Never commit your actual ".env" file or API keys.

Start the backend:

uvicorn app.main:app --reload --port 8000

Backend URL:

http://localhost:8000

4. Frontend Setup

Open a new terminal:

cd frontend

Install dependencies:

npm install

Start the development server:

npm run dev

Frontend URL:

http://localhost:5173

5. API Documentation

Once the backend is running, access the interactive Swagger documentation:

"http://localhost:8000/docs" (http://localhost:8000/docs)

---

🔗 API Endpoints

Method| Endpoint| Description
POST| "/api/auth/register"| Register a new user
POST| "/api/auth/login"| User login
GET| "/api/auth/me"| Get current user
GET| "/api/movies"| Fetch movie catalogue
POST| "/api/movies"| Add a movie (Admin)
PUT / DELETE| "/api/movies/{id}"| Update or archive a movie
GET / POST| "/api/watchlist"| Fetch or add watchlist entries
DELETE| "/api/watchlist/{movie_id}"| Remove a watchlist entry
POST| "/api/ai/recommend"| AI movie recommendations
POST| "/api/scene-finder/search"| AI Scene Finder
POST| "/api/watch-parties"| Create a Watch Party
POST| "/api/watch-parties/{code}/join"| Join a Watch Party
GET| "/api/admin/overview"| Admin dashboard statistics
GET| "/health"| Backend and database health

---

☁️ AWS Deployment

REVOX has been deployed on Amazon Web Services (AWS) using the following infrastructure:

Service| Purpose
AWS EC2| Cloud hosting
Ubuntu Server| Operating system
Docker| Backend containerization
FastAPI| Backend API service
Nginx| Frontend hosting and API reverse proxy
MongoDB Atlas| Cloud database

Deployment Highlights

- Hosted on an AWS EC2 instance in the Mumbai region.
- Backend packaged and executed using Docker.
- React frontend compiled into an optimized production build.
- Nginx configured to serve frontend assets.
- Nginx reverse proxy configured to forward API requests to FastAPI.
- Public access through the EC2 IPv4 address.

Live Website: http://3.109.200.13

---

🔮 Future Improvements

The following improvements are planned for future versions:

- [ ] Custom domain and HTTPS deployment.
- [ ] Premium Emerald Noir visual identity refinement.
- [ ] Responsive mobile navigation.
- [ ] Real-time synchronized Watch Party using WebSockets.
- [ ] Improved AI recommendation engine.
- [ ] Advanced movie discovery and filtering.
- [ ] Secure video streaming infrastructure.
- [ ] Licensed content integration.
- [ ] Email verification and password recovery.
- [ ] Rate limiting, monitoring, and automated backups.
- [ ] CI/CD pipeline for automated deployment.

---

⚠️ Project Limitations

REVOX is currently an educational MVP and not a production-ready commercial streaming service.

- The movie player is currently a placeholder, not a complete streaming pipeline.
- No licensed movie content or CDN-based video delivery system is included.
- Watch Party currently supports room creation and joining; synchronized playback is a future improvement.
- Scene Finder searches the existing REVOX catalogue rather than indexing every movie or frame available online.
- Production use requires additional security, monitoring, HTTPS, backups, and operational improvements.

Only content that you own or are licensed to distribute should be used for streaming.

---

👨‍💻 Developer

Ayush Dwivedi

B.Tech Computer Science & Engineering

- GitHub: "@ayushdwivedi2223" (https://github.com/ayushdwivedi2223)
- Project Repository: "REVOX-OTT-Platform" (https://github.com/ayushdwivedi2223/REVOX-OTT-Platform)
- Live Project: "REVOX — Binge Beyond Limits" (http://3.109.200.13)

---

⭐ Support

If you find REVOX interesting, consider giving this repository a ⭐ on GitHub.

Your support and feedback are appreciated!

---

<p align="center">
  <strong>REVOX — Binge Beyond Limits.</strong>
  <br />
  <sub>Discover. Explore. Experience.</sub>
</p>
