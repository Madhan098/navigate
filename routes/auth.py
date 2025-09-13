from flask import Blueprint, request, session, redirect, url_for, flash, render_template, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from models import User
from app import db
import json

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        language = request.form.get('language', 'en')
        
        user = User.query.filter_by(username=username).first()
        
        if user and check_password_hash(user.password_hash, password):
            session['user_id'] = user.id
            session['username'] = user.username
            session['language'] = language
            return redirect(url_for('skills_input'))
        else:
            flash('Invalid credentials', 'error')
    
    return render_template('onboarding.html')

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json() if request.is_json else request.form
        
        username = data.get('username')
        email = data.get('email')
        password = data.get('password')
        language = data.get('language', 'en')
        location = data.get('location', '')
        
        # Check if user exists
        if User.query.filter_by(username=username).first():
            if request.is_json:
                return jsonify({'success': False, 'message': 'Username already exists'})
            flash('Username already exists', 'error')
            return redirect(url_for('onboarding'))
        
        if User.query.filter_by(email=email).first():
            if request.is_json:
                return jsonify({'success': False, 'message': 'Email already exists'})
            flash('Email already exists', 'error')
            return redirect(url_for('onboarding'))
        
        # Create new user
        password_hash = generate_password_hash(password)
        new_user = User(
            username=username,
            email=email,
            password_hash=password_hash,
            preferred_language=language,
            location=location
        )
        
        db.session.add(new_user)
        db.session.commit()
        
        # Log in the user
        session['user_id'] = new_user.id
        session['username'] = new_user.username
        session['language'] = language
        
        if request.is_json:
            return jsonify({'success': True, 'redirect': url_for('skills_input')})
        
        return redirect(url_for('skills_input'))
        
    except Exception as e:
        db.session.rollback()
        if request.is_json:
            return jsonify({'success': False, 'message': str(e)})
        flash('Registration failed', 'error')
        return redirect(url_for('onboarding'))

@auth_bp.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('onboarding'))

@auth_bp.route('/set-language', methods=['POST'])
def set_language():
    language = request.json.get('language', 'en')
    session['language'] = language
    
    if 'user_id' in session:
        user = User.query.get(session['user_id'])
        if user:
            user.preferred_language = language
            db.session.commit()
    
    return jsonify({'success': True})
