import secrets,string
from datetime import datetime,timezone
from fastapi import APIRouter,Depends,HTTPException
from ..database import db
from ..deps import current_user
from ..schemas import PartyIn
router=APIRouter(prefix="/watch-parties",tags=["Watch Parties"])
@router.post("")
async def create_party(data:PartyIn,user=Depends(current_user)):
    code=''.join(secrets.choice(string.ascii_uppercase+string.digits) for _ in range(6))
    doc={"code":code,"host_id":str(user["_id"]),"members":[str(user["_id"])],"movie_id":data.movie_id,"created_at":datetime.now(timezone.utc),"status":"waiting"}
    await db.parties.insert_one(doc)
    return {"code":code,"message":"Watch Party created. Share this code with friends."}
@router.post("/{code}/join")
async def join_party(code:str,user=Depends(current_user)):
    party=await db.parties.find_one({"code":code.upper(),"status":"waiting"})
    if not party:raise HTTPException(404,"Party code not found or room closed")
    await db.parties.update_one({"_id":party["_id"]},{"$addToSet":{"members":str(user["_id"])}})
    return {"message":"Joined Watch Party","code":code.upper(),"members":len(party["members"])+1}
