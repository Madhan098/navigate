# NAVIGATE.AI - AI-Based Rural Skill Translation Engine

## Overview

NAVIGATE.AI is a web application that converts traditional and local skills of rural youth into corporate-friendly language and matches them with relevant PM Internship Scheme recommendations. The platform uses AI-powered translation to bridge the gap between rural talent and corporate recommendations by transforming skills like "मैं खेती करता हूं" into "Agricultural Operations Management."

The application features multi-language support (English, Hindi, Telugu, Tamil), voice-to-text capabilities, and an intelligent matching system that connects users with internship recommendations based on their translated skills.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: Vanilla JavaScript with Bootstrap 5 for responsive design
- **Architecture Pattern**: Component-based structure with dedicated JavaScript classes
- **UI Design**: Mobile-first Progressive Web App (PWA) with neumorphic design elements
- **Language Support**: Multi-language interface with RTL support for applicable languages
- **Offline Capability**: Service Worker implementation for offline functionality

### Backend Architecture
- **Framework**: Flask with Blueprint-based modular structure
- **Database ORM**: SQLAlchemy with declarative base models
- **Authentication**: Session-based authentication with password hashing
- **API Design**: RESTful endpoints organized by feature modules (auth, skills, api)
- **Middleware**: CORS enabled, proxy fix for deployment environments

### Data Storage Solutions
- **Primary Database**: SQLite for development (configurable to other databases)
- **Schema Design**: Four main entities - User, UserSkill, Internship, and SkillMatch
- **Connection Management**: Pool recycling and pre-ping for connection health
- **Data Persistence**: Automatic table creation on application startup

### Authentication and Authorization
- **Method**: Session-based authentication using Flask sessions
- **Security**: Werkzeug password hashing for credential protection
- **Session Management**: Server-side session storage with configurable secret key
- **Multi-language Auth**: Language preference stored during authentication

### AI Translation Pipeline
- **Primary Service**: OpenAI GPT-5 API for skill translation
- **Translation Logic**: Converts traditional skills to corporate language with confidence scoring
- **Skill Categorization**: Automatic categorization of skills into predefined categories
- **Confidence Thresholds**: Quality control through confidence scoring (0-1 scale)

### Matching Algorithm
- **Compatibility Scoring**: Word-based similarity matching between user skills and internship requirements
- **Scoring Enhancement**: Confidence-weighted scoring for better accuracy
- **Real-time Processing**: Dynamic matching with database persistence
- **Result Storage**: SkillMatch table stores compatibility scores and matched skills

## External Dependencies

### AI and Translation Services
- **OpenAI API**: GPT-5 model for skill translation and enhancement
- **Speech Recognition**: Browser-based Web Speech API for voice input
- **Language Detection**: Built-in language mapping for multi-language support

### Frontend Libraries and CDNs
- **Bootstrap 5**: CSS framework for responsive design and components
- **Chart.js**: Data visualization for dashboard analytics
- **Font Awesome**: Icon library for UI elements

### Database and Storage
- **SQLite**: Default database (development environment)
- **PostgreSQL**: Production database option (configurable via DATABASE_URL)
- **Session Storage**: Browser-based storage for temporary data

### Development and Deployment
- **Flask Extensions**: SQLAlchemy, CORS, and security middleware
- **Environment Configuration**: Environment variable-based configuration
- **PWA Support**: Service Worker and manifest for app-like experience

### Third-party Integrations (Planned)
- **Google Speech-to-Text API**: Enhanced voice processing capabilities
- **Google Translate API**: Fallback translation service
- **WhatsApp Business API**: Rural accessibility through WhatsApp notifications
- **Geolocation API**: Location-based internship filtering

### Data Sources
- **Internship Database**: JSON-based sample data for PM Internship Scheme recommendations
- **Skill Categories**: Predefined skill mapping for multiple languages
- **Language Translations**: JSON-based translation files for UI localization