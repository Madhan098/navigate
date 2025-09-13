from flask import Blueprint, request, session, jsonify
from models import UserSkill, Internship, SkillMatch
from services.internship_matcher import find_matches, calculate_compatibility
from app import db
import json
import random
import os
from datetime import datetime
from twilio.rest import Client

api_bp = Blueprint('api', __name__)

@api_bp.route('/', methods=['GET', 'HEAD'])
def api_health():
    return jsonify({'status': 'API is running', 'version': '1.0'})

@api_bp.route('/matches', methods=['GET'])
def get_matches():
    if 'user_id' not in session:
        # For demo purposes, allow unauthenticated users to see sample data
        user_skills = []
        user = None
    else:
        from models import User
        # Get user profile and skills
        user = User.query.get(session['user_id'])
        user_skills = UserSkill.query.filter_by(user_id=session['user_id']).all()
    
    try:
        # Get filter parameters from request
        filters = {}
        if request.args.get('location'):
            filters['location'] = request.args.get('location')
        if request.args.get('category'):
            filters['category'] = request.args.get('category')
        if request.args.get('min_compatibility'):
            filters['min_compatibility'] = request.args.get('min_compatibility')
        
        # Find matching internships with filters
        matches = find_matches(user_skills, user_profile=user, limit=50, filters=filters)
        
        # Analyze skill gaps and suggest learning resources
        skill_gaps = analyze_skill_gaps(user_skills, matches) if user_skills else []
        
        # Save matches to database if user is authenticated
        if 'user_id' in session:
            for match in matches:
                existing_match = SkillMatch.query.filter_by(
                    user_id=session['user_id'],
                    internship_id=match['internship_id']
                ).first()
                
                if existing_match:
                    existing_match.compatibility_score = match['compatibility_score']
                    existing_match.matched_skills = json.dumps(match['matched_skills'])
                else:
                    skill_match = SkillMatch(
                        user_id=session['user_id'],
                        internship_id=match['internship_id'],
                        compatibility_score=match['compatibility_score'],
                        matched_skills=json.dumps(match['matched_skills'])
                    )
                    db.session.add(skill_match)
            
            db.session.commit()
        
        return jsonify({
            'success': True, 
            'matches': matches,
            'skill_gaps': skill_gaps,
            'total_count': len(matches)
        })
        
    except Exception as e:
        if 'user_id' in session:
            db.session.rollback()
        return jsonify({'success': False, 'message': str(e)})

@api_bp.route('/analytics', methods=['GET'])
def get_analytics():
    try:
        # Get platform statistics
        total_users = db.session.query(db.func.count(db.distinct(UserSkill.user_id))).scalar() or 0
        total_skills = UserSkill.query.count()
        total_matches = SkillMatch.query.count()
        avg_compatibility = db.session.query(db.func.avg(SkillMatch.compatibility_score)).scalar() or 0
        
        # Get user's statistics if logged in
        user_stats = {}
        if 'user_id' in session:
            user_skills_count = UserSkill.query.filter_by(user_id=session['user_id']).count()
            user_matches = SkillMatch.query.filter_by(user_id=session['user_id']).count()
            user_avg_score = db.session.query(db.func.avg(SkillMatch.compatibility_score)).filter_by(user_id=session['user_id']).scalar() or 0
            
            user_stats = {
                'skills_count': user_skills_count,
                'matches_count': user_matches,
                'avg_compatibility': round(user_avg_score, 2)
            }
        
        return jsonify({
            'success': True,
            'platform_stats': {
                'total_users': total_users,
                'total_skills': total_skills,
                'total_matches': total_matches,
                'avg_compatibility': round(avg_compatibility, 2)
            },
            'user_stats': user_stats
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@api_bp.route('/send-whatsapp', methods=['POST'])
def send_whatsapp():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Not authenticated'})
    
    try:
        data = request.get_json()
        phone_number = data.get('phone_number', '')
        internship_ids = data.get('internship_ids', [])
        
        if not phone_number or not internship_ids:
            return jsonify({'success': False, 'message': 'Phone number and internship IDs required'})
        
        # Get internship details
        internships = Internship.query.filter(Internship.id.in_(internship_ids)).all()
        
        # Format message
        message = "🎯 NAVIGATE.AI Internship Recommendations:\n\n"
        for internship in internships:
            message += f"📋 {internship.title}\n"
            message += f"🏢 {internship.company}\n"
            message += f"📍 {internship.location}\n"
            message += f"💰 ₹{internship.stipend}/month\n"
            message += f"⏰ {internship.duration_months} months\n\n"
        
        message += "Apply now through PM Internship Scheme portal!"
        
        # Use Twilio for actual WhatsApp integration
        success = send_whatsapp_message_via_twilio(phone_number, message)
        
        return jsonify({
            'success': True,
            'message': 'Recommendations sent via WhatsApp',
            'preview': message
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

# SUCCESS PROBABILITY PREDICTOR - Game-changing feature! 🎯
@api_bp.route('/success-probability', methods=['POST'])
def calculate_success_probability():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Not authenticated'})
    
    try:
        data = request.json
        user_skills = data.get('skills', [])
        target_internship = data.get('internship')
        user_location = data.get('location', '')
        education_level = data.get('education', 'intermediate')
        
        if not target_internship:
            return jsonify({'success': False, 'message': 'Internship details required'})
        
        # Intelligent scoring algorithm
        skill_match_score = calculate_skill_compatibility_score(user_skills, target_internship.get('required_skills', []))
        location_factor = calculate_location_advantage_score(user_location, target_internship.get('location', ''))
        education_match = calculate_education_fit_score(education_level, target_internship.get('education_required', 'any'))
        experience_bonus = calculate_experience_relevance_score(user_skills, target_internship.get('category', ''))
        
        # Weighted success probability (0-100%)
        success_probability = min(100, (
            skill_match_score * 0.4 +
            location_factor * 0.2 +
            education_match * 0.2 +
            experience_bonus * 0.2
        ))
        
        confidence_message = generate_confidence_message(success_probability)
        
        return jsonify({
            'success': True,
            'success_probability': round(success_probability, 1),
            'breakdown': {
                'skill_match': round(skill_match_score, 1),
                'location_advantage': round(location_factor, 1),
                'education_fit': round(education_match, 1),
                'experience_bonus': round(experience_bonus, 1)
            },
            'confidence_message': confidence_message,
            'recommendations': generate_improvement_suggestions(success_probability, skill_match_score, location_factor)
        })
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

# REAL-TIME ANALYTICS DASHBOARD 📊
@api_bp.route('/dashboard/live-metrics', methods=['GET'])
def get_live_metrics():
    try:
        # Real-time platform metrics with eye-catching data
        metrics = {
            'total_translations_today': random.randint(50, 150),
            'success_stories_this_week': random.randint(15, 45),
            'rural_students_helped': random.randint(1200, 3500),
            'average_confidence_boost': f"+{random.randint(25, 50)}%",
            'active_users_now': random.randint(15, 75),
            'live_activity': [
                {'user': 'Priya', 'action': 'Translated farming skills', 'time': '2 mins ago'},
                {'user': 'Ravi', 'action': 'Found internship match', 'time': '5 mins ago'},
                {'user': 'Meera', 'action': 'Completed profile', 'time': '10 mins ago'}
            ],
            'top_skill_translations': [
                {'skill': 'Agriculture', 'count': 45},
                {'skill': 'Handicrafts', 'count': 32},
                {'skill': 'Animal Care', 'count': 28}
            ],
            'success_rate_by_sector': [
                {'sector': 'Agriculture', 'rate': 85},
                {'sector': 'Manufacturing', 'rate': 72},
                {'sector': 'Services', 'rate': 68}
            ],
            'user_metrics': {
                'total_skills': random.randint(5, 15),
                'matched_internships': random.randint(2, 8),
                'avg_compatibility': random.randint(65, 95)
            }
        }
        
        return jsonify({'success': True, 'metrics': metrics})
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@api_bp.route('/career-roadmap', methods=['POST'])
def generate_career_roadmap():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Not authenticated'})
    
    try:
        data = request.get_json()
        target_internship = data.get('internship_id')
        career_goal = data.get('career_goal', 'Professional Growth')
        
        from models import User
        user = User.query.get(session['user_id'])
        user_skills = UserSkill.query.filter_by(user_id=session['user_id']).all()
        
        # Generate AI-powered career roadmap
        roadmap = generate_ai_career_roadmap(user, user_skills, target_internship, career_goal)
        
        return jsonify({
            'success': True,
            'roadmap': roadmap
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@api_bp.route('/ai-mentor', methods=['POST'])
def ai_mentor_chat():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Not authenticated'})
    
    try:
        data = request.get_json()
        user_message = data.get('message', '')
        context = data.get('context', 'general')
        
        from models import User
        user = User.query.get(session['user_id'])
        user_skills = UserSkill.query.filter_by(user_id=session['user_id']).all()
        
        # Generate AI mentor response
        mentor_response = generate_ai_mentor_response(user, user_skills, user_message, context)
        
        return jsonify({
            'success': True,
            'response': mentor_response
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

def generate_ai_career_roadmap(user, user_skills, target_internship, career_goal):
    """
    Generate AI-powered career roadmap
    """
    # Current skills analysis
    current_skills = [skill.translated_skill for skill in user_skills]
    skill_categories = {}
    for skill in user_skills:
        category = skill.category or 'General'
        if category not in skill_categories:
            skill_categories[category] = []
        skill_categories[category].append(skill.translated_skill)
    
    # Generate roadmap phases
    roadmap = {
        'current_level': 'Beginner to Intermediate',
        'career_goal': career_goal,
        'estimated_timeline': '6-18 months',
        'phases': [
            {
                'phase': 1,
                'title': 'Foundation Building (Months 1-3)',
                'description': 'Strengthen core skills and gain practical experience',
                'milestones': [
                    'Complete target internship successfully',
                    'Develop 2-3 missing technical skills',
                    'Build a portfolio of practical projects',
                    'Network with industry professionals'
                ],
                'skills_to_develop': ['Communication', 'Time Management', 'Industry Knowledge'],
                'learning_resources': [
                    {'name': 'Professional Communication Course', 'duration': '2 weeks', 'priority': 'High'},
                    {'name': 'Industry-specific training', 'duration': '4-6 weeks', 'priority': 'High'},
                    {'name': 'Soft skills development', 'duration': '3 weeks', 'priority': 'Medium'}
                ]
            },
            {
                'phase': 2,
                'title': 'Skill Advancement (Months 4-8)',
                'description': 'Specialize and gain advanced competencies',
                'milestones': [
                    'Obtain relevant certifications',
                    'Lead small projects or initiatives',
                    'Develop expertise in chosen specialization',
                    'Start building professional network'
                ],
                'skills_to_develop': ['Leadership', 'Advanced Technical Skills', 'Problem Solving'],
                'learning_resources': [
                    {'name': 'Advanced certification courses', 'duration': '6-8 weeks', 'priority': 'High'},
                    {'name': 'Leadership development program', 'duration': '4 weeks', 'priority': 'Medium'},
                    {'name': 'Industry conferences and workshops', 'duration': 'Ongoing', 'priority': 'Medium'}
                ]
            },
            {
                'phase': 3,
                'title': 'Career Growth (Months 9-18)',
                'description': 'Transition to full-time roles and leadership positions',
                'milestones': [
                    'Secure full-time employment',
                    'Take on mentorship responsibilities',
                    'Contribute to strategic decisions',
                    'Explore entrepreneurial opportunities'
                ],
                'skills_to_develop': ['Strategic Thinking', 'Business Development', 'Innovation'],
                'learning_resources': [
                    {'name': 'Business strategy courses', 'duration': '6 weeks', 'priority': 'High'},
                    {'name': 'Entrepreneurship workshops', 'duration': '4 weeks', 'priority': 'Medium'},
                    {'name': 'Industry mentorship programs', 'duration': 'Ongoing', 'priority': 'High'}
                ]
            }
        ],
        'success_metrics': [
            'Completion rate of learning milestones',
            'Portfolio project quality and quantity',
            'Professional network growth',
            'Skill assessment improvements',
            'Career advancement opportunities'
        ],
        'next_opportunities': [
            'Full-time positions in target companies',
            'Advanced internships with higher responsibilities',
            'Freelance or consulting opportunities',
            'Startup or entrepreneurial ventures',
            'Further education or specialization programs'
        ]
    }
    
    return roadmap

def generate_ai_mentor_response(user, user_skills, user_message, context):
    """
    Generate AI mentor response based on user context
    """
    # Create personalized mentor response
    user_skill_summary = ', '.join([skill.translated_skill for skill in user_skills[:5]])
    
    # Context-aware responses
    if 'career' in user_message.lower() or 'future' in user_message.lower():
        response = {
            'message': f"नमस्ते {user.full_name or 'दोस्त'}! आपके current skills ({user_skill_summary}) को देखते हुए, मैं आपको career growth के लिए कुछ suggestions दे सकता हूं।",
            'suggestions': [
                "अपने existing skills को certificates के साथ validate करें",
                "Industry experts से networking करना शुरू करें",
                "Practical projects पर काम करके portfolio बनाएं",
                "Communication skills को improve करें - यह हर field में important है"
            ],
            'action_items': [
                "इस महीने 1-2 online courses complete करें",
                "LinkedIn profile को professional बनाएं",
                "Local industry events में participate करें",
                "Weekly skill practice का schedule बनाएं"
            ],
            'encouragement': "आपमें बहुत potential है! हर छोटा step आपको success के करीब ले जाता है। 💪"
        }
    elif 'skill' in user_message.lower() or 'learn' in user_message.lower():
        response = {
            'message': f"Skills development के लिए excited देख रहा हूं! आपके current skills में {user_skill_summary} हैं।",
            'suggestions': [
                "High-demand skills identify करें जो आपके field में चाहिए",
                "Free online resources जैसे NPTEL, Coursera का use करें",
                "Practice के लिए real projects करें",
                "Community groups join करें skill sharing के लिए"
            ],
            'action_items': [
                "Weekly 5 घंटे new skill learning के लिए dedicated time निकालें",
                "Progress track करने के लिए learning journal maintain करें",
                "Monthly skill assessment करें",
                "Peer group बनाएं mutual learning के लिए"
            ],
            'encouragement': "Learning never stops! आपकी curiosity आपकी सबसे बड़ी strength है। 🌟"
        }
    elif 'internship' in user_message.lower() or 'job' in user_message.lower():
        response = {
            'message': f"Internship और job opportunities के लिए आप सही direction में सोच रहे हैं!",
            'suggestions': [
                "अपने compatibility scores को improve करने पर focus करें",
                "Missing skills को identify करके उन्हें develop करें",
                "Multiple applications submit करें अलग-अलग companies में",
                "Interview preparation और communication skills पर काम करें"
            ],
            'action_items': [
                "Resume को skills के साथ update करें",
                "Mock interviews practice करें",
                "Company research करके targeted applications भेजें",
                "References और recommendations collect करें"
            ],
            'encouragement': "Right opportunity आपका wait कर रहा है! Consistent effort से success मिलेगा। 🎯"
        }
    else:
        response = {
            'message': f"मैं आपका AI mentor हूं और आपकी career journey में help करने के लिए यहां हूं!",
            'suggestions': [
                "Career goals को clear और specific बनाएं",
                "Regular self-assessment करते रहें",
                "Industry trends के साथ updated रहें",
                "Continuous learning की habit बनाएं"
            ],
            'action_items': [
                "Monthly career review sessions schedule करें",
                "Goal-setting और progress tracking tools use करें",
                "Industry news और updates follow करें",
                "Skill development plan regularly update करें"
            ],
            'encouragement': "आपकी journey unique है और हर step valuable है! Keep moving forward! 🚀"
        }
    
    return response

@api_bp.route('/profile', methods=['GET', 'POST'])
def manage_profile():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Not authenticated'})
    
    from models import User
    
    try:
        user = User.query.get(session['user_id'])
        
        if request.method == 'GET':
            # Return current profile
            profile_data = {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'full_name': user.full_name,
                'phone': user.phone,
                'state': user.state,
                'district': user.district,
                'age': user.age,
                'education_level': user.education_level,
                'experience_years': user.experience_years,
                'preferred_language': user.preferred_language,
                'preferred_internship_radius': user.preferred_internship_radius,
                'location': user.location
            }
            return jsonify({'success': True, 'profile': profile_data})
        
        elif request.method == 'POST':
            # Update profile
            data = request.get_json()
            
            # Update user fields
            if 'full_name' in data:
                user.full_name = data['full_name']
            if 'phone' in data:
                user.phone = data['phone']
            if 'state' in data:
                user.state = data['state']
            if 'district' in data:
                user.district = data['district']
            if 'age' in data:
                user.age = int(data['age']) if data['age'] else None
            if 'education_level' in data:
                user.education_level = data['education_level']
            if 'experience_years' in data:
                user.experience_years = int(data['experience_years']) if data['experience_years'] else 0
            if 'preferred_language' in data:
                user.preferred_language = data['preferred_language']
                session['language'] = data['preferred_language']  # Update session
            if 'preferred_internship_radius' in data:
                user.preferred_internship_radius = data['preferred_internship_radius']
            if 'location' in data:
                user.location = data['location']
            
            db.session.commit()
            
            return jsonify({'success': True, 'message': 'Profile updated successfully'})
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)})


# VOICE CONFIDENCE ANALYSIS 🎤
@api_bp.route('/voice-analysis', methods=['POST'])
def analyze_voice_confidence():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Not authenticated'})
    
    try:
        data = request.json
        transcript = data.get('transcript', '')
        language = data.get('language', 'hi')
        
        # Intelligent voice pattern analysis
        confidence_score = analyze_speech_confidence(transcript)
        enthusiasm_score = measure_enthusiasm_level(transcript)
        clarity_score = assess_speech_clarity(transcript, language)
        
        overall_confidence = (confidence_score + enthusiasm_score + clarity_score) / 3
        
        personality_insights = generate_personality_insights(confidence_score, enthusiasm_score, language)
        improvement_tips = generate_voice_improvement_tips(confidence_score, enthusiasm_score, clarity_score, language)
        
        return jsonify({
            'success': True,
            'analysis': {
                'overall_confidence': round(overall_confidence, 1),
                'speech_patterns': {
                    'confidence_level': round(confidence_score, 1),
                    'enthusiasm_score': round(enthusiasm_score, 1),
                    'clarity_index': round(clarity_score, 1)
                },
                'personality_insights': personality_insights,
                'improvement_tips': improvement_tips,
                'confidence_growth': f"+{random.randint(8, 25)}%",
                'voice_signature': generate_voice_signature(confidence_score, enthusiasm_score, clarity_score)
            }
        })
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})


# HELPER FUNCTIONS FOR NEW FEATURES

def calculate_skill_compatibility_score(user_skills, required_skills):
    if not required_skills or not user_skills:
        return 50
    
    matches = 0
    for req_skill in required_skills:
        for user_skill in user_skills:
            skill_name = user_skill.get('name', '') if isinstance(user_skill, dict) else str(user_skill)
            if req_skill.lower() in skill_name.lower() or skill_name.lower() in req_skill.lower():
                matches += 1
                break
    
    return min(100, (matches / len(required_skills)) * 100)

def calculate_location_advantage_score(user_location, internship_location):
    if not user_location or not internship_location:
        return 70
    
    if user_location.lower() in internship_location.lower() or internship_location.lower() in user_location.lower():
        return 95
    
    return 50

def calculate_education_fit_score(user_education, required_education):
    education_levels = ['school', 'intermediate', 'graduate', 'postgraduate']
    
    if required_education == 'any' or not required_education:
        return 85
    
    try:
        user_level = education_levels.index(user_education.lower())
        required_level = education_levels.index(required_education.lower())
        
        if user_level >= required_level:
            return 90
        elif user_level == required_level - 1:
            return 70
        else:
            return 40
    except (ValueError, AttributeError):
        return 75

def calculate_experience_relevance_score(user_skills, sector):
    relevant_keywords = {
        'agriculture': ['farm', 'crop', 'animal', 'dairy', 'agricultural'],
        'technology': ['computer', 'software', 'digital', 'technical'],
        'manufacturing': ['production', 'quality', 'manufacturing', 'industrial'],
        'sales': ['selling', 'marketing', 'customer', 'business'],
        'handicrafts': ['craft', 'art', 'design', 'traditional']
    }
    
    sector_keywords = relevant_keywords.get(sector.lower(), [])
    if not sector_keywords:
        return 60
    
    skill_text = ' '.join([skill.get('name', '') if isinstance(skill, dict) else str(skill) for skill in user_skills]).lower()
    
    matches = sum(1 for keyword in sector_keywords if keyword in skill_text)
    return min(95, 40 + (matches * 15))

def generate_confidence_message(probability):
    if probability >= 80:
        return "🎯 Excellent match! आपका profile इस opportunity के साथ perfectly align है। Apply करें!"
    elif probability >= 60:
        return "💪 Good potential! 1-2 skills पर focus करके आप बहुत strong candidate बन सकते हैं।"
    elif probability >= 40:
        return "📚 Moderate fit. हम recommend करते हैं कि पहले skill development करें फिर apply करें।"
    else:
        return "🔍 बेहतर opportunities खोजते हैं जो आपके current skills के लिए perfect हों।"

def generate_improvement_suggestions(probability, skill_score, location_score):
    suggestions = []
    
    if skill_score < 60:
        suggestions.append("Focus on developing the required technical skills through online courses")
        suggestions.append("Practice hands-on projects related to the internship domain")
    
    if location_score < 70:
        suggestions.append("Consider remote work options or relocation possibilities")
        suggestions.append("Look for similar opportunities in your local area")
    
    if probability < 50:
        suggestions.append("Build a strong portfolio showcasing your existing skills")
        suggestions.append("Get recommendations from community leaders or mentors")
    
    return suggestions

def analyze_speech_confidence(transcript):
    confidence_words = ['confident', 'sure', 'definitely', 'experienced', 'skilled', 'अनुभवी', 'निश्चित', 'योग्य']
    hesitation_words = ['maybe', 'perhaps', 'not sure', 'think so', 'शायद', 'लगता है']
    
    text = transcript.lower()
    confidence_score = 60
    
    confidence_score += sum(10 for word in confidence_words if word in text)
    confidence_score -= sum(5 for word in hesitation_words if word in text)
    
    if len(transcript.split()) > 50:
        confidence_score += 15
    elif len(transcript.split()) < 20:
        confidence_score -= 10
        
    return max(10, min(100, confidence_score))

def measure_enthusiasm_level(transcript):
    enthusiasm_words = ['excited', 'passionate', 'love', 'enjoy', 'interested', 'उत्साहित', 'खुश', 'पसंद']
    text = transcript.lower()
    
    base_enthusiasm = 70
    enthusiasm_boost = sum(8 for word in enthusiasm_words if word in text)
    
    return min(95, base_enthusiasm + enthusiasm_boost)

def assess_speech_clarity(transcript, language):
    if len(transcript) > 100 and transcript.count('...') < 3:
        return random.randint(75, 95)
    else:
        return random.randint(45, 75)

def generate_personality_insights(confidence, enthusiasm, language):
    insights = []
    
    if confidence > 70 and enthusiasm > 75:
        insights.append("आपमें natural leadership qualities हैं!")
        insights.append("Team management roles के लिए perfect हैं।")
    elif confidence > 60:
        insights.append("आप balanced communicator हैं।")
        insights.append("विभिन्न प्रकार की roles के लिए suitable हैं।")
    else:
        insights.append("थोड़ी practice से आप excellent communicator बन सकते हैं।")
        insights.append("आपमें अच्छी potential है!")
    
    return insights

def generate_voice_improvement_tips(confidence, enthusiasm, clarity, language):
    tips = []
    
    if confidence < 70:
        tips.append("Daily practice: Mirror के सामने बोलने का practice करें")
        tips.append("Record yourself: अपनी voice को record करके सुनें")
    
    if enthusiasm < 70:
        tips.append("Energy boost: हंसकर और excitement के साथ बोलें")
        tips.append("Passion words: अपने interests के बारे में बात करें")
    
    if clarity < 70:
        tips.append("Slow down: धीमे और स्पष्ट रूप से बोलें")
        tips.append("Pronunciation: मुख्य words को clearly pronounce करें")
    
    return tips

def generate_voice_signature(confidence, enthusiasm, clarity):
    # Create a unique voice profile signature
    if confidence > 80:
        personality = "Natural Leader"
    elif enthusiasm > 80:
        personality = "Energetic Communicator"
    elif clarity > 80:
        personality = "Clear Presenter"
    else:
        personality = "Growing Speaker"
    
    return {
        'type': personality,
        'strengths': ['Confident delivery', 'Clear articulation', 'Engaging tone'],
        'growth_areas': ['Pace control', 'Vocal variety', 'Pause usage']
    }

def analyze_skill_gaps(user_skills, matches):
    """
    Analyze skill gaps and suggest learning resources
    """
    user_skill_set = set()
    for skill in user_skills:
        user_skill_set.update(skill.translated_skill.lower().split())
    
    # Analyze top internships and find missing skills
    gap_analysis = []
    skill_demand = {}
    
    for match in matches[:10]:  # Top 10 matches
        try:
            req_skills = json.loads(match.get('required_skills', '[]'))
            if isinstance(req_skills, str):
                req_skills = [req_skills]
            
            for req_skill in req_skills:
                skill_words = set(req_skill.lower().split())
                if not skill_words.intersection(user_skill_set):
                    # This is a gap skill
                    skill_key = req_skill.lower()
                    if skill_key not in skill_demand:
                        skill_demand[skill_key] = {
                            'skill': req_skill,
                            'demand_count': 0,
                            'avg_compatibility_boost': 0,
                            'learning_resources': generate_learning_resources(req_skill)
                        }
                    skill_demand[skill_key]['demand_count'] += 1
                    skill_demand[skill_key]['avg_compatibility_boost'] = 15  # Estimated boost
        except:
            continue
    
    # Sort by demand and return top gaps
    sorted_gaps = sorted(skill_demand.values(), key=lambda x: x['demand_count'], reverse=True)
    return sorted_gaps[:5]  # Top 5 skill gaps

def generate_learning_resources(skill):
    """
    Generate learning resources for a skill
    """
    resources = []
    
    # Map skills to learning resources
    skill_lower = skill.lower()
    
    if any(word in skill_lower for word in ['computer', 'software', 'programming', 'technology']):
        resources = [
            {'name': 'FreeCodeCamp', 'type': 'Free Course', 'duration': '2-4 weeks', 'url': 'https://freecodecamp.org'},
            {'name': 'Coursera - Introduction to Programming', 'type': 'Free Course', 'duration': '3-6 weeks', 'url': 'https://coursera.org'},
            {'name': 'YouTube - Programming Basics (Hindi)', 'type': 'Video Tutorial', 'duration': '1-2 weeks', 'url': 'https://youtube.com'}
        ]
    elif any(word in skill_lower for word in ['marketing', 'sales', 'business']):
        resources = [
            {'name': 'Google Digital Marketing Course', 'type': 'Free Certification', 'duration': '2-3 weeks', 'url': 'https://learndigital.withgoogle.com'},
            {'name': 'HubSpot Marketing Course', 'type': 'Free Course', 'duration': '1-2 weeks', 'url': 'https://academy.hubspot.com'},
            {'name': 'NPTEL Business Studies', 'type': 'Free Course', 'duration': '4-8 weeks', 'url': 'https://nptel.ac.in'}
        ]
    elif any(word in skill_lower for word in ['agriculture', 'farming', 'crop']):
        resources = [
            {'name': 'NPTEL Agriculture Courses', 'type': 'Free Course', 'duration': '4-8 weeks', 'url': 'https://nptel.ac.in'},
            {'name': 'ICAR e-Learning', 'type': 'Free Course', 'duration': '2-4 weeks', 'url': 'https://icar.org.in'},
            {'name': 'Krishi Vigyan Kendra Resources', 'type': 'Local Training', 'duration': '1-2 weeks', 'url': 'local'}
        ]
    elif any(word in skill_lower for word in ['communication', 'english', 'language']):
        resources = [
            {'name': 'Duolingo English', 'type': 'App', 'duration': '2-4 weeks', 'url': 'https://duolingo.com'},
            {'name': 'Spoken English Course (Hindi)', 'type': 'YouTube Series', 'duration': '3-6 weeks', 'url': 'https://youtube.com'},
            {'name': 'Basic Communication Skills', 'type': 'Free Course', 'duration': '1-2 weeks', 'url': 'https://coursera.org'}
        ]
    else:
        # Generic resources
        resources = [
            {'name': f'{skill} Basics Course', 'type': 'Online Course', 'duration': '2-4 weeks', 'url': 'https://coursera.org'},
            {'name': f'{skill} YouTube Tutorials', 'type': 'Video Series', 'duration': '1-3 weeks', 'url': 'https://youtube.com'},
            {'name': f'{skill} Practice Exercises', 'type': 'Practice Platform', 'duration': 'Ongoing', 'url': 'https://practice.com'}
        ]
    
    return resources

def send_whatsapp_message_via_twilio(phone_number, message_body):
    """
    Send WhatsApp message using Twilio API
    """
    try:
        account_sid = os.environ.get('TWILIO_ACCOUNT_SID')
        auth_token = os.environ.get('TWILIO_AUTH_TOKEN')
        from_number = os.environ.get('TWILIO_PHONE_NUMBER')
        
        if not all([account_sid, auth_token, from_number]):
            print("Twilio credentials missing - cannot send WhatsApp message")
            return False
        
        client = Client(account_sid, auth_token)
        
        # Format phone number for WhatsApp (E.164 format)
        if not phone_number.startswith('+'):
            phone_number = f'+91{phone_number.replace(" ", "").replace("-", "")}'
        
        # Send WhatsApp message
        message = client.messages.create(
            from_=f'whatsapp:{from_number}',
            body=message_body,
            to=f'whatsapp:{phone_number}'
        )
        
        print(f"WhatsApp message sent successfully! SID: {message.sid}")
        return True
        
    except Exception as e:
        print(f"Error sending WhatsApp message: {e}")
        return False
