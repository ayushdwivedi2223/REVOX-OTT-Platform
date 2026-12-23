from pydantic_settings import BaseSettings, SettingsConfigDict
class Settings(BaseSettings):
    app_name:str="REVOX API"
    environment:str="development"
    mongodb_uri:str="mongodb://localhost:27017"
    database_name:str="revox"
    jwt_secret:str="change-me"
    jwt_algorithm:str="HS256"
    access_token_minutes:int=10080
    frontend_origins:str="http://localhost:5173"
    groq_api_key:str=""
    omdb_api_key:str=""
    groq_model:str="llama-3.3-70b-versatile"
    groq_vision_model:str=""
    admin_email:str="admin@revox.local"
    admin_password:str="ChangeMe123!"
    model_config=SettingsConfigDict(env_file=".env",extra="ignore")
settings=Settings()
