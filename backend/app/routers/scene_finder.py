import base64
import json
import re
from typing import Optional

import httpx
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from ..config import settings
from ..database import db
from ..deps import current_user

router = APIRouter(prefix="/scene-finder", tags=["REVOX AI Scene Finder"])
MAX_IMAGE_BYTES = 8 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}


def _normalise(value: str) -> str:
    return re.sub(r"[^a-z0-9\s]", " ", value.lower()).strip()


def _fallback_matches(query: str, catalogue: list[dict], mode: str) -> list[dict]:
    terms = set(_normalise(query).split())
    scored = []
    for movie in catalogue:
        haystack = _normalise(" ".join(str(movie.get(k, "")) for k in ("title", "genre", "description", "year")))
        words = set(haystack.split())
        score = len(terms & words) / max(len(terms), 1)
        if score > 0:
            scored.append((score, movie))
    scored.sort(key=lambda item: item[0], reverse=True)
    return [
        {"movie_id": str(m.get("_id", "")), "title": m.get("title", "Unknown title"),
         "year": m.get("year"), "genre": m.get("genre", ""), "poster": m.get("image", ""),
         "confidence": round(score, 2), "reason": "Keyword overlap with the title catalogue."}
        for score, m in scored[:5]
    ]


async def _ask_groq(query: str, catalogue: list[dict], mode: str, image_data_url: Optional[str] = None) -> dict:
    compact = [
        {"id": str(m.get("_id", "")), "title": m.get("title", ""), "year": m.get("year"),
         "genre": m.get("genre", ""), "description": m.get("description", "")}
        for m in catalogue
    ]
    system = (
        "You are REVOX AI Scene Finder. Match the user's remembered movie scene, song title/lyrics, "
        "or screenshot to ONLY the supplied catalogue. Never invent a title. If evidence is weak, "
        "return no matches and ask for another clue. Return JSON with keys: summary (string), "
        "matches (array of objects with movie_id, confidence from 0 to 1, reason). Maximum 5 matches. "
        "Be careful: a song clue may refer to a soundtrack or a song used in a film; do not claim certainty."
    )
    content = [{"type": "text", "text": f"Search type: {mode}\nUser clue: {query or 'Identify this screenshot'}\nCatalogue: {json.dumps(compact, ensure_ascii=False)}"}]
    if image_data_url:
        content.append({"type": "image_url", "image_url": {"url": image_data_url}})
    model = settings.groq_vision_model if image_data_url else settings.groq_model
    payload = {"model": model, "messages": [{"role": "system", "content": system},
                {"role": "user", "content": content if image_data_url else content[0]["text"]}],
               "temperature": 0.1, "response_format": {"type": "json_object"}}
    async with httpx.AsyncClient(timeout=50) as client:
        response = await client.post("https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {settings.groq_api_key}"}, json=payload)
    if response.status_code >= 400:
        raise HTTPException(502, "The AI provider could not process this search. Check your configured model and API key.")
    raw = response.json()["choices"][0]["message"]["content"]
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        raise HTTPException(502, "The AI provider returned an unreadable result. Please try again.")


@router.post("/search")
async def search_scene_finder(
    mode: str = Form("scene"),
    query: str = Form(""),
    image: Optional[UploadFile] = File(None),
    user=Depends(current_user),
):
    if mode not in {"scene", "song"}:
        raise HTTPException(400, "Mode must be 'scene' or 'song'.")
    if not query.strip() and image is None:
        raise HTTPException(400, "Enter a scene/song clue or upload a screenshot.")
    image_data_url = None
    if image:
        if image.content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(415, "Upload a JPG, PNG, or WEBP screenshot.")
        data = await image.read(MAX_IMAGE_BYTES + 1)
        if len(data) > MAX_IMAGE_BYTES:
            raise HTTPException(413, "Screenshot must be 8 MB or smaller.")
        image_data_url = f"data:{image.content_type};base64,{base64.b64encode(data).decode('ascii')}"
    catalogue = await db.movies.find({"is_active": {"$ne": False}},
        {"title": 1, "year": 1, "genre": 1, "description": 1, "image": 1}).to_list(250)
    if not catalogue:
        return {"summary": "The REVOX catalogue is empty. Add titles in Admin first.", "matches": [], "source": "catalogue"}
    if image_data_url and (not settings.groq_api_key or not settings.groq_vision_model):
        raise HTTPException(503, "Screenshot recognition needs GROQ_API_KEY and a vision-capable GROQ_VISION_MODEL in backend/.env. Text search is available without it.")
    if settings.groq_api_key:
        result = await _ask_groq(query.strip(), catalogue, mode, image_data_url)
        by_id = {str(m.get("_id")): m for m in catalogue}
        matches = []
        for item in result.get("matches", [])[:5]:
            movie = by_id.get(str(item.get("movie_id", "")))
            if not movie:
                continue
            matches.append({"movie_id": str(movie["_id"]), "title": movie.get("title", "Unknown title"),
                "year": movie.get("year"), "genre": movie.get("genre", ""), "poster": movie.get("image", ""),
                "confidence": max(0, min(1, float(item.get("confidence", 0)))),
                "reason": str(item.get("reason", "Possible catalogue match."))[:300]})
        return {"summary": str(result.get("summary", "Here are the closest catalogue matches.")),
                "matches": matches, "source": "groq"}
    if image_data_url:
        raise HTTPException(503, "Screenshot recognition needs a configured vision model.")
    matches = _fallback_matches(query.strip(), catalogue, mode)
    return {"summary": "Showing keyword-based matches. Add GROQ_API_KEY to enable semantic scene and song clue matching.",
            "matches": matches, "source": "keyword"}
