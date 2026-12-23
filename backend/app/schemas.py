from pydantic import BaseModel,EmailStr,Field
from typing import Optional
class RegisterIn(BaseModel):
    name:str=Field(min_length=2,max_length=80)
    email:EmailStr
    password:str=Field(min_length=8,max_length=72)
class LoginIn(BaseModel):
    email:EmailStr
    password:str
class MovieIn(BaseModel):
    title:str
    genre:str="Uncategorized"
    year:int=2026
    rating:str=""
    duration:str=""
    image:str=""
    backdrop:str=""
    description:str=""
    video_url:str=""
    industry:str="International"
    language:str="English"
class WatchlistIn(BaseModel): movie_id:str
class AIIn(BaseModel): prompt:str=Field(min_length=3,max_length=1500)
class PartyIn(BaseModel): movie_id:Optional[str]=None
