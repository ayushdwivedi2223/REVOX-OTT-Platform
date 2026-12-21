from fastapi import APIRouter,Depends
from ..database import db
from ..deps import admin_user
router=APIRouter(prefix="/admin",tags=["Admin"])
@router.get("/overview")
async def overview(user=Depends(admin_user)):
    return {"users":await db.users.count_documents({}),"movies":await db.movies.count_documents({"is_active":{"$ne":False}}),"watchlists":await db.watchlists.count_documents({}),"parties":await db.parties.count_documents({})}
@router.get("/users")
async def users(user=Depends(admin_user)):
    rows=await db.users.find({},{"password_hash":0}).to_list(500)
    for x in rows:x["_id"]=str(x["_id"])
    return rows
