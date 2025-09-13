from app import db
from sqlalchemy import Column, Integer, String, Text, DateTime, Float, Boolean
from datetime import datetime

class User(db.Model):
    id = Column(Integer, primary_key=True)
    username = Column(String(64), unique=True, nullable=False)
    email = Column(String(120), unique=True, nullable=False)
    password_hash = Column(String(256))
    preferred_language = Column(String(10), default='en')
    location = Column(String(100))
    # Additional profile fields
    full_name = Column(String(120))
    phone = Column(String(20))
    state = Column(String(50))
    district = Column(String(50))
    age = Column(Integer)
    education_level = Column(String(30))
    experience_years = Column(Integer, default=0)
    preferred_internship_radius = Column(String(20), default='state')  # city, district, state, nearby, anywhere
    created_at = Column(DateTime, default=datetime.utcnow)

class UserSkill(db.Model):
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, db.ForeignKey('user.id'), nullable=False)
    original_text = Column(Text, nullable=False)
    original_language = Column(String(10), nullable=False)
    translated_skill = Column(Text, nullable=False)
    confidence_score = Column(Float, default=0.0)
    category = Column(String(50))
    created_at = Column(DateTime, default=datetime.utcnow)

class Internship(db.Model):
    id = Column(Integer, primary_key=True)
    title = Column(String(200), nullable=False)
    company = Column(String(100), nullable=False)
    description = Column(Text)
    required_skills = Column(Text)  # JSON string
    location = Column(String(100))
    duration_months = Column(Integer)
    stipend = Column(Float)
    category = Column(String(50))  # Added category field
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class SkillMatch(db.Model):
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, db.ForeignKey('user.id'), nullable=False)
    internship_id = Column(Integer, db.ForeignKey('internship.id'), nullable=False)
    compatibility_score = Column(Float, nullable=False)
    matched_skills = Column(Text)  # JSON string
    created_at = Column(DateTime, default=datetime.utcnow)