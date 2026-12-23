import httpx
from .config import settings


OMDB_URL = "https://www.omdbapi.com/"


async def fetch_movie_poster(title: str, year: int | str | None = None):
    """Fetch a movie poster automatically using its title."""

    api_key = settings.omdb_api_key

    if not api_key or not title:
        return None

    params = {
        "apikey": api_key,
        "t": title,
        "type": "movie"
    }

    if year:
        params["y"] = str(year)

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(OMDB_URL, params=params)
            response.raise_for_status()
            data = response.json()

        if data.get("Response") != "True":
            return None

        poster = data.get("Poster")

        if not poster or poster == "N/A":
            return None

        return poster

    except (httpx.HTTPError, ValueError):
        return None