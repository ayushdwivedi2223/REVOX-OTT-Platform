from datetime import datetime,timedelta,timezone
from jose import jwt,JWTError
from passlib.context import CryptContext
from .config import settings
pwd=CryptContext(schemes=["bcrypt"],deprecated="auto")
def hash_password(password:str)->str:return pwd.hash(password)
def verify_password(password:str,hashed:str)->bool:return pwd.verify(password,hashed)
def create_token(user_id:str,role:str)->str:
    exp=datetime.now(timezone.utc)+timedelta(minutes=settings.access_token_minutes)
    return jwt.encode({"sub":user_id,"role":role,"exp":exp},settings.jwt_secret,algorithm=settings.jwt_algorithm)
def decode_token(token:str):
    try:return jwt.decode(token,settings.jwt_secret,algorithms=[settings.jwt_algorithm])
    except JWTError:return None
