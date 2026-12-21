from fastapi import APIRouter,HTTPException,Depends
from ..database import db
from ..schemas import RegisterIn,LoginIn
from ..security import hash_password,verify_password,create_token
from ..deps import current_user
from ..utils import serialize
router=APIRouter(prefix="/auth",tags=["Authentication"])
@router.post("/register")
async def register(data:RegisterIn):
    email=data.email.lower()
    if await db.users.find_one({"email":email}):raise HTTPException(409,"Email is already registered")
    doc={"name":data.name.strip(),"email":email,"password_hash":hash_password(data.password),"role":"member"}
    result=await db.users.insert_one(doc);doc["_id"]=result.inserted_id
    return {"access_token":create_token(str(result.inserted_id),"member"),"token_type":"bearer","user":{k:v for k,v in serialize(doc).items() if k!="password_hash"}}
@router.post("/login")
async def login(data:LoginIn):
    user=await db.users.find_one({"email":data.email.lower()})
    if not user or not verify_password(data.password,user["password_hash"]):raise HTTPException(401,"Incorrect email or password")
    return {"access_token":create_token(str(user["_id"]),user.get("role","member")),"token_type":"bearer","user":{k:v for k,v in serialize(user).items() if k!="password_hash"}}
@router.get("/me")
async def me(user=Depends(current_user)):
    return {k:v for k,v in serialize(user).items() if k!="password_hash"}
