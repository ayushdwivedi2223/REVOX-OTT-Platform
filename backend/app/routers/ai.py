import httpx
from fastapi import APIRouter,Depends,HTTPException
from ..config import settings
from ..deps import current_user
from ..schemas import AIIn
from ..database import db
router=APIRouter(prefix="/ai",tags=["REVOX AI"])
@router.post("/recommend")
async def recommend(data:AIIn,user=Depends(current_user)):
    titles=await db.movies.find({"is_active":{"$ne":False}},{"title":1,"genre":1,"description":1}).to_list(100)
    catalogue="\n".join(f"- {m.get('title')} | {m.get('genre')} | {m.get('description','')}" for m in titles)
    if not settings.groq_api_key:
        return {"answer":"REVOX AI is running in fallback mode. Add GROQ_API_KEY to backend/.env to activate live recommendations.\n\nAvailable titles:\n"+catalogue}
    payload={"model":settings.groq_model,"messages":[{"role":"system","content":"You are REVOX AI, a concise entertainment discovery assistant. Recommend only titles from the provided catalogue. If none fit, say so."},{"role":"user","content":f"User mood/request: {data.prompt}\nCatalogue:\n{catalogue}"}],"temperature":0.7}
    async with httpx.AsyncClient(timeout=35) as client:
        r=await client.post("https://api.groq.com/openai/v1/chat/completions",headers={"Authorization":f"Bearer {settings.groq_api_key}"},json=payload)
    if r.status_code>=400:raise HTTPException(502,"AI provider request failed")
    return {"answer":r.json()["choices"][0]["message"]["content"]}
