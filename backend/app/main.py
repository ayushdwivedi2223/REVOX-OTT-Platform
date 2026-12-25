from contextlib import asynccontextmanager
from datetime import datetime,timezone
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .database import db,client
from .security import hash_password
from .routers import auth,movies,watchlist,ai,parties,admin,scene_finder,profiles
@asynccontextmanager
async def lifespan(app:FastAPI):
    await db.users.create_index("email",unique=True)
    await db.watchlists.create_index([("user_id",1),("movie_id",1)],unique=True)
    if not await db.movies.count_documents({}):
        seed=[
          {"title":"Dune: Part Two","genre":"Sci-Fi · Adventure","year":2024,"rating":"8.8","duration":"2h 46m","image":"https://image.tmdb.org/t/p/w780/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg","backdrop":"https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg","description":"The saga continues. Destiny awaits beyond the known universe.","is_active":True},
          {"title":"The Batman","genre":"Action · Crime","year":2022,"rating":"7.8","duration":"2h 56m","image":"https://image.tmdb.org/t/p/w780/74xTEgt7R36Fpooo50r9T25onhq.jpg","description":"A masked vigilante investigates corruption in Gotham City.","is_active":True},
          {"title":"Oppenheimer","genre":"Drama · History","year":2023,"rating":"8.6","duration":"3h 00m","image":"https://image.tmdb.org/t/p/w780/ptpr0kGAckfQkJeJ8ZPnVKo1ysl.jpg","description":"The story of J. Robert Oppenheimer.","is_active":True},
          {"title":"Interstellar","genre":"Sci-Fi · Drama","year":2014,"rating":"8.7","duration":"2h 49m","image":"https://image.tmdb.org/t/p/w780/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg","description":"Explorers travel beyond this galaxy to find humanity a future.","is_active":True}
        ]
        await db.movies.insert_many(seed)
    if not await db.users.find_one({"email":settings.admin_email.lower()}):
        await db.users.insert_one({"name":"REVOX Admin","email":settings.admin_email.lower(),"password_hash":hash_password(settings.admin_password),"role":"admin","created_at":datetime.now(timezone.utc)})
    yield
    client.close()
app=FastAPI(title=settings.app_name,version="1.0.0",lifespan=lifespan)
origins=[x.strip() for x in settings.frontend_origins.split(",") if x.strip()]
app.add_middleware(CORSMiddleware,allow_origins=origins,allow_credentials=True,allow_methods=["*"],allow_headers=["*"])
@app.get("/")
async def root():return {"name":"REVOX API","status":"online","docs":"/docs"}
@app.get("/health")
async def health():
    try:await db.command("ping");return {"status":"ok","database":"connected"}
    except Exception:return {"status":"degraded","database":"disconnected"}
app.include_router(auth.router,prefix="/api")
app.include_router(movies.router,prefix="/api")
app.include_router(watchlist.router,prefix="/api")
app.include_router(ai.router,prefix="/api")
app.include_router(scene_finder.router,prefix="/api")
app.include_router(parties.router,prefix="/api")
app.include_router(admin.router,prefix="/api")
app.include_router(profiles.router,prefix="/api")
