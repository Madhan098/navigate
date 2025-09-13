import os
import logging
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import DeclarativeBase
from werkzeug.middleware.proxy_fix import ProxyFix
from flask_cors import CORS

# Configure logging
logging.basicConfig(level=logging.DEBUG)

class Base(DeclarativeBase):
    pass

db = SQLAlchemy(model_class=Base)

# Create the app
app = Flask(__name__)

# Enforce strong session secret in production
if not os.environ.get("DEBUG", "false").lower() == "true":
    if not os.environ.get("SESSION_SECRET"):
        raise RuntimeError("SESSION_SECRET environment variable must be set in production mode")
    app.secret_key = os.environ["SESSION_SECRET"]
else:
    app.secret_key = os.environ.get("SESSION_SECRET", "dev-secret-key-for-development-only")
app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)

# Enable CORS with appropriate configuration
CORS(app, origins=["*"] if os.environ.get("DEBUG", "false").lower() == "true" else [])

# Configure the database
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("DATABASE_URL", "sqlite:///instance/skillbridge.db")
app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {
    "pool_recycle": 300,
    "pool_pre_ping": True,
}

# Initialize the app with the extension
db.init_app(app)

# Register blueprints
from routes.auth import auth_bp
from routes.skills import skills_bp
from routes.api import api_bp

app.register_blueprint(auth_bp, url_prefix='/auth')
app.register_blueprint(skills_bp, url_prefix='/skills')
app.register_blueprint(api_bp, url_prefix='/api')

with app.app_context():
    # Import models to ensure tables are created
    import models
    db.create_all()

# Main routes
from flask import render_template, session, redirect, url_for

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/onboarding')
def onboarding():
    return render_template('onboarding.html')

@app.route('/skills-input')
def skills_input():
    if 'user_id' not in session:
        return redirect(url_for('onboarding'))
    return render_template('skills-input.html')

@app.route('/dashboard')
def dashboard():
    if 'user_id' not in session:
        return redirect(url_for('onboarding'))
    return render_template('dashboard.html')

@app.route('/recommendations')
def recommendations():
    if 'user_id' not in session:
        return redirect(url_for('onboarding'))
    return render_template('recommendations.html')

@app.route('/debug')
def debug():
    return {
        'status': 'Flask is running correctly',
        'static_folder': app.static_folder,
        'template_folder': app.template_folder,
        'has_session': 'user_id' in session
    }

