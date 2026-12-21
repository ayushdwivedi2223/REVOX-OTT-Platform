# REVOX Architecture
Browser (React/Vite) → FastAPI REST API → MongoDB Atlas.
FastAPI validates request schemas, verifies JWTs, enforces member/admin roles, and accesses MongoDB via Motor. REVOX AI calls Groq server-side so the API key never enters browser code.


## REVOX AI Scene Finder
The React Scene Finder posts multipart form data to `POST /api/scene-finder/search` with `mode`, `query`, and optional `image`. FastAPI validates image type and size, loads active catalogue metadata from MongoDB, and either calls the configured Groq chat/vision model or uses keyword matching for text-only requests. The response contains a short summary and catalogue-validated movie matches. Screenshot interpretation requires `GROQ_VISION_MODEL` to be set to a vision-capable model enabled for the account. Direct audio recognition is intentionally not represented as implemented; song-title/lyric clues are text-based.
