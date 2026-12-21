from fastapi import APIRouter,Depends,HTTPException
from bson import ObjectId
from ..database import db
from ..deps import current_user
from ..schemas import WatchlistIn
router=APIRouter(prefix="/watchlist",tags=["Watchlist"])
@router.get("")
async def list_watchlist(user=Depends(current_user)):
    rows=await db.watchlists.find({"user_id":str(user["_id"])}).to_list(500)
    ids=[ObjectId(x["movie_id"]) for x in rows if ObjectId.is_valid(x["movie_id"])]
    docs=await db.movies.find({"_id":{"$in":ids},"is_active":{"$ne":False}}).to_list(500)
    for d in docs:d["_id"]=str(d["_id"])
    return docs
@router.post("")
async def add(data:WatchlistIn,user=Depends(current_user)):
    if not ObjectId.is_valid(data.movie_id):raise HTTPException(400,"Invalid movie id")
    if not await db.movies.find_one({"_id":ObjectId(data.movie_id)}):raise HTTPException(404,"Movie not found")
    await db.watchlists.update_one({"user_id":str(user["_id"]),"movie_id":data.movie_id},{"$setOnInsert":{"user_id":str(user["_id"]),"movie_id":data.movie_id}},upsert=True)
    return {"message":"Added to My List"}
@router.delete("/{movie_id}")
async def remove(movie_id:str,user=Depends(current_user)):
    await db.watchlists.delete_one({"user_id":str(user["_id"]),"movie_id":movie_id})
    return {"message":"Removed from My List"}
