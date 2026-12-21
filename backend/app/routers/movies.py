from fastapi import APIRouter,HTTPException,Depends
from bson import ObjectId
from ..database import db
from ..schemas import MovieIn
from ..deps import admin_user
from ..utils import serialize
router=APIRouter(prefix="/movies",tags=["Movies"])
@router.get("")
async def list_movies():
    docs=await db.movies.find({"is_active":{"$ne":False}}).sort("created_at",-1).to_list(300)
    return [serialize(x) for x in docs]
@router.get("/{movie_id}")
async def get_movie(movie_id:str):
    if not ObjectId.is_valid(movie_id):raise HTTPException(404,"Movie not found")
    doc=await db.movies.find_one({"_id":ObjectId(movie_id),"is_active":{"$ne":False}})
    if not doc:raise HTTPException(404,"Movie not found")
    return serialize(doc)
@router.post("",dependencies=[Depends(admin_user)])
async def create_movie(data:MovieIn):
    doc=data.model_dump();doc["is_active"]=True
    result=await db.movies.insert_one(doc);doc["_id"]=result.inserted_id
    return serialize(doc)
@router.put("/{movie_id}",dependencies=[Depends(admin_user)])
async def update_movie(movie_id:str,data:MovieIn):
    if not ObjectId.is_valid(movie_id):raise HTTPException(404,"Movie not found")
    await db.movies.update_one({"_id":ObjectId(movie_id)},{"$set":data.model_dump()})
    doc=await db.movies.find_one({"_id":ObjectId(movie_id)})
    if not doc:raise HTTPException(404,"Movie not found")
    return serialize(doc)
@router.delete("/{movie_id}",dependencies=[Depends(admin_user)])
async def delete_movie(movie_id:str):
    if not ObjectId.is_valid(movie_id):raise HTTPException(404,"Movie not found")
    await db.movies.update_one({"_id":ObjectId(movie_id)},{"$set":{"is_active":False}})
    return {"message":"Movie archived"}
