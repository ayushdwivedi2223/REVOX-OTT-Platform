from fastapi import Depends,HTTPException,status
from fastapi.security import OAuth2PasswordBearer
from bson import ObjectId
from .security import decode_token
from .database import db
oauth2=OAuth2PasswordBearer(tokenUrl="/api/auth/login")
async def current_user(token:str=Depends(oauth2)):
    payload=decode_token(token)
    if not payload or not payload.get("sub"):raise HTTPException(status_code=401,detail="Invalid or expired session")
    user=await db.users.find_one({"_id":ObjectId(payload["sub"])})
    if not user:raise HTTPException(status_code=401,detail="User no longer exists")
    return user
async def admin_user(user=Depends(current_user)):
    if user.get("role")!="admin":raise HTTPException(status_code=403,detail="Admin access required")
    return user
