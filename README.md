REVOX – Binge Beyond Limits.

<p align="center">
  <strong>A Premium OTT Streaming Platform Experience</strong>
</p><p align="center">
  A modern, cinematic and AI-powered OTT platform built to deliver an immersive movie discovery and streaming experience.
</p><p align="center">
  <img src="https://img.shields.io/badge/Project-REVOX-080808?style=for-the-badge" alt="REVOX"/>
  <img src="https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI"/>
  <img src="https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB"/>
</p>---

🎬 About REVOX

REVOX is a premium OTT platform project designed to bring a modern entertainment experience to users through an elegant interface, movie discovery features and AI-powered functionality.

Built with a cinematic design philosophy, REVOX combines a responsive frontend, a Python-based backend and database integration to create a foundation for a scalable streaming platform.

Our vision: To build an entertainment platform that goes beyond traditional movie browsing.

✨ Key Features

- Premium Cinematic UI – Modern dark-themed interface with an immersive movie browsing experience.
- Movie Catalogue – Explore a curated collection of movies with details and poster artwork.
- Featured Movie Section – Discover highlighted movies directly from the homepage.
- Movie Search – Find movies from the available catalogue.
- My List – Save movies to a personal watchlist.
- Movie Player Interface – Dedicated playback experience interface.
- AI Scene Finder – AI-powered movie scene discovery functionality.
- Responsive Design – Designed for a smooth experience across different screen sizes.
- Database Integration – Movie catalogue managed through MongoDB.

🛠️ Tech Stack

Technology        |        Purpose
React.js          | Frontend development
Vite              | Frontend build tool
CSS3              | Styling and responsive UI
Python            | Backend development
FastAPI           | REST API framework
MongoDB Atlas     | Cloud database
Groq API          | AI-powered functionality
OMDb API          | Movie information and poster retrieval
Git & GitHub      | Version control

🏗️ Project Architecture

REVOX/
│
├── frontend/
│   ├── public/
│   │   ├── images/
│   │   └── posters/
│   │
│   ├── src/
│   │   ├── App.jsx
│   │   └── styles.css
│   │
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── seed_movies.py
│   │   └── poster_service.py
│   │
│   └── requirements.txt
│
└── README.md

Note: The structure above represents the main project components; additional files may exist.

⚙️ Getting Started

Follow these instructions to run REVOX locally.

1. Clone the Repository

git clone https://github.com/ayushdwivedi2223/REVOX-OTT-Platform.git

2. Navigate to the Project

cd REVOX-OTT-Platform

3. Backend Setup

cd backend

Create and activate a virtual environment:

python -m venv venv

Windows:

venv\Scripts\activate

Install dependencies:

pip install -r requirements.txt

Create a ".env" file inside the backend folder and configure the required environment variables:

MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
OMDB_API_KEY=your_omdb_api_key

Start the backend:

uvicorn app.main:app --reload --port 8000

Backend API:

http://localhost:8000

4. Frontend Setup

Open another terminal:

cd frontend

Install dependencies:

npm install

Start the development server:

npm run dev

Frontend:

http://localhost:5173

🔐 Environment Variables

REVOX uses environment variables to manage sensitive configuration.

Variable| Description
"MONGODB_URI"| MongoDB database connection
"GROQ_API_KEY"| Groq API authentication
"OMDB_API_KEY"| OMDb API authentication

Security Notice: Never commit ".env" files, API keys, passwords or database credentials to GitHub.

🚀 Future Roadmap

REVOX is currently being developed as a college project MVP, with a vision to evolve into a full-fledged OTT platform.

Planned improvements:

- [ ] AWS cloud deployment.
- [ ] Light Green and Black premium theme.
- [ ] User authentication and profiles.
- [ ] Secure video streaming integration.
- [ ] Subscription and payment system.
- [ ] Advanced movie recommendations.
- [ ] Improved AI Scene Finder.
- [ ] Admin dashboard for catalogue management.
- [ ] Watch history and continue watching.
- [ ] Performance and security improvements.

☁️ Deployment

The project is planned for AWS cloud deployment.

Proposed infrastructure:

- Frontend: AWS S3 + CloudFront.
- Backend: AWS App Runner or EC2.
- Database: MongoDB Atlas.
- AI Services: Groq API.

Deployment configuration and infrastructure may evolve during development.

👨‍💻 Developer

Ayush Dwivedi

B.Tech – Computer Science & Engineering

- GitHub: "@ayushdwivedi2223" (https://github.com/ayushdwivedi2223)

📌 Project Status

Currently in Development

REVOX is an evolving project. New features, improvements and deployment updates will be added progressively.

📄 License

This project is developed for educational and portfolio purposes. A formal open-source license has not yet been specified.

---

<p align="center">
  <strong>REVOX</strong>
  <br/>
  Binge Beyond Limits.
  <br/><br/>
  Made with ❤️ and code.
</p>