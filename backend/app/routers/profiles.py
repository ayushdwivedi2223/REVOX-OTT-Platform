from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..database import db
from ..deps import current_user
from ..utils import serialize

router = APIRouter(prefix="/profiles", tags=["Profiles"])


class ProfileCreate(BaseModel):
    name: str = Field(min_length=2, max_length=20)
    avatar: str = "R"


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=20)
    avatar: str = "R"


@router.get("/")
async def get_profiles(user=Depends(current_user)):
    user_id = str(user["_id"])

    profiles = await db.profiles.find(
        {"user_id": user_id}
    ).to_list(50)

    # Create a default profile for existing accounts
    if not profiles:
        profile = {
            "user_id": user_id,
            "name": user.get("name", "My Profile"),
            "avatar": "R",
            "is_default": True,
            "created_at": datetime.now(timezone.utc),
        }

        result = await db.profiles.insert_one(profile)
        profile["_id"] = result.inserted_id
        profiles = [profile]

    # Preserve old watchlist entries by assigning them
    # to the default profile only when they have no profile_id.
    default_profile = next(
        (p for p in profiles if p.get("is_default")),
        profiles[0]
    )

    await db.watchlists.update_many(
        {
            "user_id": user_id,
            "profile_id": {"$exists": False}
        },
        {
            "$set": {
                "profile_id": str(default_profile["_id"])
            }
        }
    )

    return [serialize(profile) for profile in profiles]


@router.post("/")
async def create_profile(data: ProfileCreate, user=Depends(current_user)):
    user_id = str(user["_id"])

    count = await db.profiles.count_documents({"user_id": user_id})
    if count >= 5:
        raise HTTPException(400, "Maximum 5 profiles allowed")

    profile = {
        "user_id": user_id,
        "name": data.name.strip(),
        "avatar": data.avatar[:2].upper(),
        "is_default": False,
        "created_at": datetime.now(timezone.utc),
    }

    result = await db.profiles.insert_one(profile)
    profile["_id"] = result.inserted_id

    return serialize(profile)


@router.put("/{profile_id}")
async def update_profile(
    profile_id: str,
    data: ProfileUpdate,
    user=Depends(current_user),
):
    if not ObjectId.is_valid(profile_id):
        raise HTTPException(400, "Invalid profile ID")

    result = await db.profiles.update_one(
        {
            "_id": ObjectId(profile_id),
            "user_id": str(user["_id"]),
        },
        {
            "$set": {
                "name": data.name.strip(),
                "avatar": data.avatar[:2].upper(),
            }
        },
    )

    if result.matched_count == 0:
        raise HTTPException(404, "Profile not found")

    profile = await db.profiles.find_one({"_id": ObjectId(profile_id)})
    return serialize(profile)


@router.delete("/{profile_id}")
async def delete_profile(profile_id: str, user=Depends(current_user)):
    if not ObjectId.is_valid(profile_id):
        raise HTTPException(400, "Invalid profile ID")

    user_id = str(user["_id"])

    profile = await db.profiles.find_one({
        "_id": ObjectId(profile_id),
        "user_id": user_id,
    })

    if not profile:
        raise HTTPException(404, "Profile not found")

    if profile.get("is_default"):
        raise HTTPException(400, "Default profile cannot be deleted")

    count = await db.profiles.count_documents({"user_id": user_id})
    if count <= 1:
        raise HTTPException(400, "At least one profile is required")

    await db.profiles.delete_one({"_id": ObjectId(profile_id)})

    return {"message": "Profile deleted successfully"}