from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId

from ..database import db
from ..deps import current_user
from ..schemas import WatchlistIn

router = APIRouter(prefix="/watchlist", tags=["Watchlist"])


async def get_valid_profile(profile_id: str, user_id: str):
    if not ObjectId.is_valid(profile_id):
        raise HTTPException(400, "Invalid profile ID")

    profile = await db.profiles.find_one({
        "_id": ObjectId(profile_id),
        "user_id": user_id,
    })

    if not profile:
        raise HTTPException(404, "Profile not found")

    return profile


@router.get("")
async def list_watchlist(
    profile_id: str,
    user=Depends(current_user)
):
    user_id = str(user["_id"])
    await get_valid_profile(profile_id, user_id)

    rows = await db.watchlists.find({
        "user_id": user_id,
        "profile_id": profile_id
    }).to_list(500)

    ids = [
        ObjectId(x["movie_id"])
        for x in rows
        if ObjectId.is_valid(x["movie_id"])
    ]

    docs = await db.movies.find({
        "_id": {"$in": ids},
        "is_active": {"$ne": False}
    }).to_list(500)

    for d in docs:
        d["_id"] = str(d["_id"])

    return docs


@router.post("")
async def add(
    data: WatchlistIn,
    profile_id: str,
    user=Depends(current_user)
):
    user_id = str(user["_id"])
    await get_valid_profile(profile_id, user_id)

    if not ObjectId.is_valid(data.movie_id):
        raise HTTPException(400, "Invalid movie id")

    if not await db.movies.find_one({
        "_id": ObjectId(data.movie_id)
    }):
        raise HTTPException(404, "Movie not found")

    await db.watchlists.update_one(
        {
            "user_id": user_id,
            "profile_id": profile_id,
            "movie_id": data.movie_id
        },
        {
            "$setOnInsert": {
                "user_id": user_id,
                "profile_id": profile_id,
                "movie_id": data.movie_id
            }
        },
        upsert=True
    )

    return {"message": "Added to My List"}


@router.delete("/{movie_id}")
async def remove(
    movie_id: str,
    profile_id: str,
    user=Depends(current_user)
):
    user_id = str(user["_id"])
    await get_valid_profile(profile_id, user_id)

    await db.watchlists.delete_one({
        "user_id": user_id,
        "profile_id": profile_id,
        "movie_id": movie_id
    })

    return {"message": "Removed from My List"}