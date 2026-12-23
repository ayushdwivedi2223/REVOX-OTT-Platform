"""Seed REVOX demo catalogue and generate local original poster artwork.
Run from backend: python -m app.seed_movies
"""
import asyncio, hashlib, html
from datetime import datetime, timezone
from pathlib import Path
from app.database import db, client
from app.poster_service import fetch_movie_poster
POSTER_DIR = (Path(__file__).resolve().parents[1] / ".." / "frontend" / "public" / "posters").resolve()

MOVIES = [
    ('Dune: Part Two', 'Sci-Fi · Adventure', 2024, '8.8', '2h 46m', '1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg', 'xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg', 'Paul Atreides unites with Chani and the Fremen while seeking revenge.', 'Hollywood', 'English'),
    ('The Batman', 'Action · Crime', 2022, '7.8', '2h 56m', '74xTEgt7R36Fpooo50r9T25onhq.jpg', '5P8SmMzSNYikXpxil6BYzJLEMk.jpg', 'Batman investigates corruption and riddles in Gotham City.', 'Hollywood', 'English'),
    ('Oppenheimer', 'Drama · History', 2023, '8.3', '3h 00m', 'ptpr0kGAckfQkJeJ8ZPnVKo1ysl.jpg', 'fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg', 'The story of J. Robert Oppenheimer and the atomic bomb.', 'Hollywood', 'English'),
    ('Interstellar', 'Sci-Fi · Drama', 2014, '8.7', '2h 49m', 'gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', 'rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg', 'Explorers travel beyond this galaxy to find humanity a future.', 'Hollywood', 'English'),
    ('Inception', 'Sci-Fi · Thriller', 2010, '8.8', '2h 28m', '', '', 'A skilled thief enters dreams to steal and plant ideas.', 'Hollywood', 'English'),
    ('The Dark Knight', 'Action · Crime', 2008, '9.0', '2h 32m', '', '', 'Batman faces a criminal mastermind who plunges Gotham into chaos.', 'Hollywood', 'English'),
    ('Spider-Man: No Way Home', 'Action · Adventure', 2021, '8.2', '2h 28m', '', '', 'Peter Parker faces the consequences of his identity being revealed.', 'Hollywood', 'English'),
    ('Top Gun: Maverick', 'Action · Drama', 2022, '8.2', '2h 10m', '', '', 'Maverick trains a new generation of pilots for a dangerous mission.', 'Hollywood', 'English'),
    ('The Matrix', 'Sci-Fi · Action', 1999, '8.7', '2h 16m', '', '', 'A hacker discovers the truth about the world around him.', 'Hollywood', 'English'),
    ('Joker', 'Drama · Thriller', 2019, '8.4', '2h 02m', '', '', 'A struggling comedian descends into a life of crime.', 'Hollywood', 'English'),
    ('Dangal', 'Drama · Sport', 2016, '8.3', '2h 41m', '', '', 'A former wrestler trains his daughters to become champions.', 'Bollywood', 'Hindi'),
    ('3 Idiots', 'Comedy · Drama', 2009, '8.4', '2h 50m', '', '', 'Three engineering students challenge the pressure of education.', 'Bollywood', 'Hindi'),
    ('Zindagi Na Milegi Dobara', 'Adventure · Comedy', 2011, '8.2', '2h 35m', '', '', 'Three friends take a life-changing road trip across Spain.', 'Bollywood', 'Hindi'),
    ('Gully Boy', 'Drama · Music', 2019, '7.9', '2h 34m', '', '', 'An aspiring street rapper fights to make his voice heard.', 'Bollywood', 'Hindi'),
    ('Pathaan', 'Action · Thriller', 2023, '5.8', '2h 26m', '', '', 'An exiled agent returns to stop a major national threat.', 'Bollywood', 'Hindi'),
    ('Jawan', 'Action · Thriller', 2023, '7.0', '2h 49m', '', '', 'A man driven by a personal mission takes on corruption.', 'Bollywood', 'Hindi'),
    ('12th Fail', 'Drama', 2023, '8.8', '2h 27m', '', '', 'A young man from a modest background pursues his civil-service dream.', 'Bollywood', 'Hindi'),
    ('Brahmastra: Part One – Shiva', 'Fantasy · Adventure', 2022, '5.6', '2h 47m', '', '', 'A young man discovers a connection to an ancient power.', 'Bollywood', 'Hindi'),
    ('RRR', 'Action · Drama', 2022, '7.8', '3h 07m', '', '', 'Two revolutionaries form an extraordinary friendship.', 'South Indian', 'Telugu'),
    ('K.G.F: Chapter 2', 'Action · Crime', 2022, '8.2', '2h 48m', '', '', 'Rocky strengthens his hold over the Kolar Gold Fields.', 'South Indian', 'Kannada'),
    ('Kantara', 'Thriller · Drama', 2022, '8.2', '2h 28m', '', '', 'A village legend collides with modern power.', 'South Indian', 'Kannada'),
    ('Vikram', 'Action · Thriller', 2022, '8.3', '2h 54m', '', '', 'A covert operation uncovers a network of masked vigilantes.', 'South Indian', 'Tamil'),
    ('Jailer', 'Action · Comedy', 2023, '7.1', '2h 48m', '', '', 'A retired jailer sets out to find his missing son.', 'South Indian', 'Tamil'),
    ('Pushpa: The Rise', 'Action · Crime', 2021, '7.6', '2h 59m', '', '', 'A labourer rises through a red sandalwood smuggling syndicate.', 'South Indian', 'Telugu'),
    ('Mahaan', 'Action · Drama', 2022, '7.6', '2h 43m', '', '', 'A man breaks away from his family ideals and faces consequences.', 'South Indian', 'Tamil'),
    ('Drishyam 2', 'Mystery · Thriller', 2021, '8.4', '2h 33m', '', '', 'A family protects a secret as an investigation reopens.', 'South Indian', 'Malayalam'),
    ('Leo', 'Action · Thriller', 2023, '7.2', '2h 44m', '', '', 'A café owner with a hidden past is drawn into violence.', 'South Indian', 'Tamil'),
    ('Manjummel Boys', 'Thriller · Drama', 2024, '8.2', '2h 15m', '', '', 'A group of friends faces a dangerous rescue challenge.', 'South Indian', 'Malayalam'),
    ('Premalu', 'Romance · Comedy', 2024, '7.9', '2h 36m', '', '', 'A young man navigates love and adulthood in Hyderabad.', 'South Indian', 'Malayalam'),
    ('Salaar: Part 1 – Ceasefire', 'Action · Thriller', 2023, '6.5', '2h 55m', '', '', 'Two friends are pulled into a violent power struggle.', 'South Indian', 'Telugu'),
]

def slugify(value):
    return "".join(ch.lower() if ch.isalnum() else "-" for ch in value).strip("-")

def make_poster(title, year, genre, industry, language):
    POSTER_DIR.mkdir(parents=True, exist_ok=True)
    slug = slugify(title)
    digest = hashlib.sha256(title.encode("utf-8")).hexdigest()
    palettes = [("#180b16", "#8d1735", "#f2a36b"), ("#071827", "#155b72", "#9ad9df"), ("#17120a", "#80551e", "#f4d18a"), ("#100e24", "#463b91", "#c4b5fd"), ("#101a12", "#28634a", "#a7e0b8"), ("#210d0d", "#9c2b25", "#f7b2a4")]
    a, b, accent = palettes[int(digest[:2], 16) % len(palettes)]
    title_e, genre_e = html.escape(title), html.escape(genre.replace("·", " / "))
    initials = "".join(word[0] for word in title.split()[:3]).upper()
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="500" height="750" viewBox="0 0 500 750">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="{a}"/><stop offset=".55" stop-color="{b}"/><stop offset="1" stop-color="#050505"/></linearGradient><radialGradient id="glow"><stop stop-color="{accent}" stop-opacity=".55"/><stop offset="1" stop-color="{accent}" stop-opacity="0"/></radialGradient><pattern id="grid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="#fff" stroke-opacity=".07"/></pattern></defs>
<rect width="500" height="750" fill="url(#bg)"/><circle cx="360" cy="270" r="245" fill="url(#glow)"/><rect width="500" height="750" fill="url(#grid)"/><path d="M-30 580L530 130M-30 650L530 200" stroke="{accent}" stroke-opacity=".22" stroke-width="2"/>
<text x="38" y="62" fill="#fff" font-family="Arial" font-size="22" font-weight="800" letter-spacing="5">REVO<tspan fill="#D71936">X</tspan></text><text x="250" y="365" text-anchor="middle" fill="{accent}" fill-opacity=".2" font-family="Arial" font-size="190" font-weight="900">{html.escape(initials)}</text>
<text x="38" y="570" fill="#fff" font-family="Arial" font-size="15" letter-spacing="3">{html.escape(industry.upper())} / {html.escape(language.upper())}</text><text x="38" y="625" fill="#fff" font-family="Arial" font-size="34" font-weight="900">{title_e}</text><text x="38" y="662" fill="#fff" fill-opacity=".72" font-family="Arial" font-size="15">{genre_e} / {year}</text><rect x="38" y="696" width="424" height="3" fill="{accent}"/><text x="38" y="728" fill="#fff" fill-opacity=".6" font-family="Arial" font-size="11" letter-spacing="3">BINGE BEYOND LIMITS.</text></svg>"""
    (POSTER_DIR / f"{slug}.svg").write_text(svg, encoding="utf-8")
    return f"/posters/{slug}.svg"

async def main():
    now = datetime.now(timezone.utc)

    for title, genre, year, rating, duration, _poster, _backdrop, description, industry, language in MOVIES:
        local_image = make_poster(title, year, genre, industry, language)

        omdb_image = await fetch_movie_poster(title, year)
        image = omdb_image or local_image

        await db.movies.update_one(
            {"title": title, "year": year},
            {
                "$set": {
                    "title": title,
                    "genre": genre,
                    "year": year,
                    "rating": rating,
                    "duration": duration,
                    "image": image,
                    "backdrop": local_image,
                    "description": description,
                    "industry": industry,
                    "language": language,
                    "is_active": True,
                    "created_at": now
                }
            },
            upsert=True
        )

    for title, *_ in MOVIES:
        docs = await db.movies.find(
            {"title": title, "is_active": {"$ne": False}}
        ).sort("created_at", -1).to_list(50)

        for duplicate in docs[1:]:
            await db.movies.update_one(
                {"_id": duplicate["_id"]},
                {"$set": {"is_active": False}}
            )

    count = await db.movies.count_documents(
        {"is_active": {"$ne": False}}
    )

    print(f"REVOX poster repair complete. Active movies in database: {count}")
    print(f"Generated {len(MOVIES)} local poster assets in: {POSTER_DIR}")

    client.close()

if __name__ == "__main__":
    asyncio.run(main())
