from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import aiofiles

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create uploads directory
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Settings
JWT_SECRET = os.environ.get('JWT_SECRET', 'fc-region-secret-key-2024')
JWT_ALGORITHM = "HS256"

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Mount uploads directory
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# ==================== MODELS ====================

class PlayerBase(BaseModel):
    name: str
    number: int
    position: str
    bio: Optional[str] = ""
    photo_url: Optional[str] = ""
    goals: int = 0
    assists: int = 0
    matches_played: int = 0
    yellow_cards: int = 0
    red_cards: int = 0

class Player(PlayerBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class MatchBase(BaseModel):
    opponent: str
    date: str
    time: str
    venue: Optional[str] = ""
    status: str = "upcoming"  # upcoming, live, finished
    home_score: int = 0
    away_score: int = 0
    is_home: bool = True
    lineup: List[str] = []  # player IDs

class Match(MatchBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class LeagueTeamBase(BaseModel):
    name: str
    matches_played: int = 0
    wins: int = 0
    draws: int = 0
    losses: int = 0
    goals_for: int = 0
    goals_against: int = 0
    points: int = 0
    position: int = 1

class LeagueTeam(LeagueTeamBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))

class NewsBase(BaseModel):
    title: str
    content: str
    cover_image: Optional[str] = ""
    
class News(NewsBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class GalleryItemBase(BaseModel):
    type: str  # photo, video
    url: str
    title: Optional[str] = ""
    
class GalleryItem(GalleryItemBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ApplicationBase(BaseModel):
    full_name: str
    age: int
    position: str
    experience: str
    contact: str
    
class Application(ApplicationBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    status: str = "new"  # new, reviewed, accepted, rejected

class AdminLogin(BaseModel):
    username: str
    password: str

class MatchdaySettings(BaseModel):
    match_id: Optional[str] = None

# ==================== AUTH ====================

async def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def init_admin():
    admin = await db.admins.find_one({"username": "admin"})
    if not admin:
        hashed = bcrypt.hashpw("admin123".encode(), bcrypt.gensalt())
        await db.admins.insert_one({
            "username": "admin",
            "password": hashed.decode()
        })

# ==================== PUBLIC ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "FC Region API"}

@api_router.get("/players", response_model=List[Player])
async def get_players():
    players = await db.players.find({}, {"_id": 0}).to_list(100)
    return players

@api_router.get("/players/{player_id}", response_model=Player)
async def get_player(player_id: str):
    player = await db.players.find_one({"id": player_id}, {"_id": 0})
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    return player

@api_router.get("/matches", response_model=List[Match])
async def get_matches():
    matches = await db.matches.find({}, {"_id": 0}).to_list(100)
    return matches

@api_router.get("/matches/{match_id}", response_model=Match)
async def get_match(match_id: str):
    match = await db.matches.find_one({"id": match_id}, {"_id": 0})
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    return match

@api_router.get("/matchday")
async def get_matchday():
    settings = await db.settings.find_one({"key": "matchday"}, {"_id": 0})
    if settings and settings.get("match_id"):
        match = await db.matches.find_one({"id": settings["match_id"]}, {"_id": 0})
        return match
    # Return nearest upcoming match
    matches = await db.matches.find({"status": "upcoming"}, {"_id": 0}).sort("date", 1).to_list(1)
    return matches[0] if matches else None

@api_router.get("/league", response_model=List[LeagueTeam])
async def get_league():
    teams = await db.league.find({}, {"_id": 0}).sort("position", 1).to_list(50)
    return teams

@api_router.get("/news", response_model=List[News])
async def get_news():
    news = await db.news.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return news

@api_router.get("/news/{news_id}", response_model=News)
async def get_news_item(news_id: str):
    item = await db.news.find_one({"id": news_id}, {"_id": 0})
    if not item:
        raise HTTPException(status_code=404, detail="News not found")
    return item

@api_router.get("/gallery", response_model=List[GalleryItem])
async def get_gallery():
    items = await db.gallery.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return items

@api_router.get("/statistics")
async def get_statistics():
    matches = await db.matches.find({"status": "finished"}, {"_id": 0}).to_list(500)
    
    total_matches = len(matches)
    wins = sum(1 for m in matches if (m.get("is_home", True) and m.get("home_score", 0) > m.get("away_score", 0)) or 
               (not m.get("is_home", True) and m.get("away_score", 0) > m.get("home_score", 0)))
    draws = sum(1 for m in matches if m.get("home_score", 0) == m.get("away_score", 0))
    losses = total_matches - wins - draws
    
    goals_scored = sum(m.get("home_score", 0) if m.get("is_home", True) else m.get("away_score", 0) for m in matches)
    goals_conceded = sum(m.get("away_score", 0) if m.get("is_home", True) else m.get("home_score", 0) for m in matches)
    
    return {
        "matches_played": total_matches,
        "wins": wins,
        "draws": draws,
        "losses": losses,
        "goals_scored": goals_scored,
        "goals_conceded": goals_conceded,
        "avg_goals_per_match": round(goals_scored / max(total_matches, 1), 2)
    }

@api_router.post("/applications", response_model=Application)
async def create_application(app_data: ApplicationBase):
    application = Application(**app_data.model_dump())
    await db.applications.insert_one(application.model_dump())
    return application

# ==================== ADMIN AUTH ====================

@api_router.post("/admin/login")
async def admin_login(data: AdminLogin):
    admin = await db.admins.find_one({"username": data.username})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not bcrypt.checkpw(data.password.encode(), admin["password"].encode()):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = jwt.encode({
        "username": data.username,
        "exp": datetime.now(timezone.utc) + timedelta(hours=24)
    }, JWT_SECRET, algorithm=JWT_ALGORITHM)
    
    return {"token": token, "username": data.username}

# ==================== ADMIN ROUTES ====================

@api_router.post("/admin/players", response_model=Player)
async def create_player(player: PlayerBase, _: dict = Depends(verify_token)):
    new_player = Player(**player.model_dump())
    await db.players.insert_one(new_player.model_dump())
    return new_player

@api_router.put("/admin/players/{player_id}", response_model=Player)
async def update_player(player_id: str, player: PlayerBase, _: dict = Depends(verify_token)):
    result = await db.players.update_one(
        {"id": player_id},
        {"$set": player.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Player not found")
    updated = await db.players.find_one({"id": player_id}, {"_id": 0})
    return updated

@api_router.delete("/admin/players/{player_id}")
async def delete_player(player_id: str, _: dict = Depends(verify_token)):
    result = await db.players.delete_one({"id": player_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Player not found")
    return {"message": "Player deleted"}

@api_router.post("/admin/matches", response_model=Match)
async def create_match(match: MatchBase, _: dict = Depends(verify_token)):
    new_match = Match(**match.model_dump())
    await db.matches.insert_one(new_match.model_dump())
    return new_match

@api_router.put("/admin/matches/{match_id}", response_model=Match)
async def update_match(match_id: str, match: MatchBase, _: dict = Depends(verify_token)):
    result = await db.matches.update_one(
        {"id": match_id},
        {"$set": match.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Match not found")
    updated = await db.matches.find_one({"id": match_id}, {"_id": 0})
    return updated

@api_router.delete("/admin/matches/{match_id}")
async def delete_match(match_id: str, _: dict = Depends(verify_token)):
    result = await db.matches.delete_one({"id": match_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Match not found")
    return {"message": "Match deleted"}

@api_router.put("/admin/matchday")
async def set_matchday(settings: MatchdaySettings, _: dict = Depends(verify_token)):
    await db.settings.update_one(
        {"key": "matchday"},
        {"$set": {"key": "matchday", "match_id": settings.match_id}},
        upsert=True
    )
    return {"message": "Matchday updated"}

@api_router.post("/admin/league", response_model=LeagueTeam)
async def create_league_team(team: LeagueTeamBase, _: dict = Depends(verify_token)):
    new_team = LeagueTeam(**team.model_dump())
    await db.league.insert_one(new_team.model_dump())
    return new_team

@api_router.put("/admin/league/{team_id}", response_model=LeagueTeam)
async def update_league_team(team_id: str, team: LeagueTeamBase, _: dict = Depends(verify_token)):
    result = await db.league.update_one(
        {"id": team_id},
        {"$set": team.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Team not found")
    updated = await db.league.find_one({"id": team_id}, {"_id": 0})
    return updated

@api_router.delete("/admin/league/{team_id}")
async def delete_league_team(team_id: str, _: dict = Depends(verify_token)):
    result = await db.league.delete_one({"id": team_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Team not found")
    return {"message": "Team deleted"}

@api_router.post("/admin/news", response_model=News)
async def create_news(news: NewsBase, _: dict = Depends(verify_token)):
    new_news = News(**news.model_dump())
    await db.news.insert_one(new_news.model_dump())
    return new_news

@api_router.put("/admin/news/{news_id}", response_model=News)
async def update_news(news_id: str, news: NewsBase, _: dict = Depends(verify_token)):
    result = await db.news.update_one(
        {"id": news_id},
        {"$set": news.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="News not found")
    updated = await db.news.find_one({"id": news_id}, {"_id": 0})
    return updated

@api_router.delete("/admin/news/{news_id}")
async def delete_news(news_id: str, _: dict = Depends(verify_token)):
    result = await db.news.delete_one({"id": news_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="News not found")
    return {"message": "News deleted"}

@api_router.post("/admin/gallery", response_model=GalleryItem)
async def create_gallery_item(item: GalleryItemBase, _: dict = Depends(verify_token)):
    new_item = GalleryItem(**item.model_dump())
    await db.gallery.insert_one(new_item.model_dump())
    return new_item

@api_router.delete("/admin/gallery/{item_id}")
async def delete_gallery_item(item_id: str, _: dict = Depends(verify_token)):
    result = await db.gallery.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"message": "Item deleted"}

@api_router.post("/admin/upload")
async def upload_file(file: UploadFile = File(...), _: dict = Depends(verify_token)):
    file_ext = file.filename.split(".")[-1] if "." in file.filename else ""
    file_id = str(uuid.uuid4())
    filename = f"{file_id}.{file_ext}" if file_ext else file_id
    
    file_path = UPLOAD_DIR / filename
    async with aiofiles.open(file_path, "wb") as f:
        content = await file.read()
        await f.write(content)
    
    return {"url": f"/uploads/{filename}", "filename": filename}

@api_router.get("/admin/applications", response_model=List[Application])
async def get_applications(_: dict = Depends(verify_token)):
    apps = await db.applications.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return apps

@api_router.put("/admin/applications/{app_id}")
async def update_application_status(app_id: str, status: str, _: dict = Depends(verify_token)):
    result = await db.applications.update_one(
        {"id": app_id},
        {"$set": {"status": status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")
    return {"message": "Status updated"}

@api_router.delete("/admin/applications/{app_id}")
async def delete_application(app_id: str, _: dict = Depends(verify_token)):
    result = await db.applications.delete_one({"id": app_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")
    return {"message": "Application deleted"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup():
    await init_admin()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
