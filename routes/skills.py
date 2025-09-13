from flask import Blueprint, request, session, jsonify, render_template
from models import UserSkill, User
from services.ai_translator import translate_skills
from app import db
import json

skills_bp = Blueprint('skills', __name__)

@skills_bp.route('/record', methods=['POST'])
def record_skill():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Not authenticated'})
    
    try:
        data = request.get_json()
        original_text = data.get('text', '')
        language = data.get('language', session.get('language', 'en'))
        
        if not original_text.strip():
            return jsonify({'success': False, 'message': 'No text provided'})
        
        # Translate skills using AI service
        translation_result = translate_skills(original_text, language)
        
        # Save to database
        user_skill = UserSkill(
            user_id=session['user_id'],
            original_text=original_text,
            original_language=language,
            translated_skill=translation_result['translated_skill'],
            confidence_score=translation_result['confidence'],
            category=translation_result.get('category', 'General')
        )
        
        db.session.add(user_skill)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'translation': translation_result,
            'skill_id': user_skill.id
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)})

@skills_bp.route('/list', methods=['GET'])
def list_skills():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Not authenticated'})
    
    try:
        # Get language filter from query parameters or session
        language_filter = request.args.get('language', session.get('language', 'en'))
        show_all = request.args.get('show_all', 'false').lower() == 'true'
        
        # Build query based on language filter
        query = UserSkill.query.filter_by(user_id=session['user_id'])
        
        if not show_all and language_filter:
            query = query.filter_by(original_language=language_filter)
        
        skills = query.all()
        skills_data = []
        
        for skill in skills:
            skills_data.append({
                'id': skill.id,
                'original_text': skill.original_text,
                'original_language': skill.original_language,
                'translated_skill': skill.translated_skill,
                'confidence_score': skill.confidence_score,
                'category': skill.category,
                'created_at': skill.created_at.isoformat()
            })
        
        return jsonify({
            'success': True, 
            'skills': skills_data,
            'filtered_language': language_filter,
            'total_skills': len(skills_data)
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@skills_bp.route('/delete/<int:skill_id>', methods=['DELETE'])
def delete_skill(skill_id):
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Not authenticated'})
    
    try:
        skill = UserSkill.query.filter_by(
            id=skill_id, 
            user_id=session['user_id']
        ).first()
        
        if not skill:
            return jsonify({'success': False, 'message': 'Skill not found'})
        
        db.session.delete(skill)
        db.session.commit()
        
        return jsonify({'success': True})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)})
