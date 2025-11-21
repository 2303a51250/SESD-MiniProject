# backend/config.py

import os
from datetime import timedelta
from dotenv import load_dotenv

# Load .env file
load_dotenv()

class Config:
    """Configuration"""
    
    # Flask
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key')
    DEBUG = os.getenv('DEBUG', 'True') == 'True'
    
    # JWT
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'jwt-secret-key')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
    
    # Email (with debugging)
    MAIL_SERVER = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
    MAIL_PORT = int(os.getenv('MAIL_PORT', 587))
    MAIL_USE_TLS = os.getenv('MAIL_USE_TLS', 'True') == 'True'
    MAIL_USE_SSL = False
    MAIL_USERNAME = os.getenv('MAIL_USERNAME')
    MAIL_PASSWORD = os.getenv('MAIL_PASSWORD')
    MAIL_DEFAULT_SENDER = os.getenv('MAIL_DEFAULT_SENDER', 'noreply@app.com')
    
    # Debug: Print loaded values
    @classmethod
    def debug_email_config(cls):
        print("\n🔍 DEBUG: Email Configuration Loaded")
        print("="*60)
        print(f"MAIL_SERVER: {cls.MAIL_SERVER}")
        print(f"MAIL_PORT: {cls.MAIL_PORT}")
        print(f"MAIL_USE_TLS: {cls.MAIL_USE_TLS}")
        print(f"MAIL_USERNAME: {cls.MAIL_USERNAME}")
        if cls.MAIL_PASSWORD:
            print(f"MAIL_PASSWORD: {cls.MAIL_PASSWORD[:4]}****{cls.MAIL_PASSWORD[-4:]}")
            print(f"Password Length: {len(cls.MAIL_PASSWORD)}")
        else:
            print("MAIL_PASSWORD: ❌ NOT LOADED!")
        print(f"MAIL_DEFAULT_SENDER: {cls.MAIL_DEFAULT_SENDER}")
        print("="*60 + "\n")
    
    # CORS
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:3000')
    
    # OTP Settings
    OTP_LENGTH = 6
    OTP_EXPIRY_MINUTES = 5
    MAX_OTP_ATTEMPTS = 3
    
    # File Storage
    DATA_FOLDER = 'data'
    USERS_FILE = os.path.join(DATA_FOLDER, 'users.json')

# Call debug on import
Config.debug_email_config()
