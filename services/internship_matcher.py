import json
import difflib
from models import Internship, UserSkill

def calculate_compatibility(user_skills, internship_requirements):
    """
    Calculate compatibility score between user skills and internship requirements
    """
    if not user_skills or not internship_requirements:
        return 0.0
    
    user_skill_words = set()
    for skill in user_skills:
        # Add words from translated skills
        words = skill.translated_skill.lower().split()
        user_skill_words.update(words)
        
        # Add category words
        if skill.category:
            user_skill_words.update(skill.category.lower().split())
    
    # Parse internship requirements (assuming it's stored as JSON string)
    try:
        if isinstance(internship_requirements, str):
            req_data = json.loads(internship_requirements)
        else:
            req_data = internship_requirements
        
        req_words = set()
        if isinstance(req_data, list):
            for req in req_data:
                req_words.update(req.lower().split())
        elif isinstance(req_data, dict):
            for value in req_data.values():
                if isinstance(value, str):
                    req_words.update(value.lower().split())
        else:
            req_words.update(str(req_data).lower().split())
    except:
        # Fallback: treat as plain text
        req_words = set(str(internship_requirements).lower().split())
    
    # Calculate similarity
    common_words = user_skill_words.intersection(req_words)
    if not req_words:
        return 0.0
    
    base_score = len(common_words) / len(req_words)
    
    # Boost score based on skill confidence
    confidence_boost = sum(skill.confidence_score for skill in user_skills) / len(user_skills)
    
    final_score = min(1.0, base_score * 0.7 + confidence_boost * 0.3)
    return round(final_score * 100, 1)  # Return as percentage

def find_matches(user_skills, user_profile=None, limit=50, filters=None):
    """
    Find matching internships for user skills and profile with enhanced filtering
    """
    # Get all active internships
    query = Internship.query.filter_by(is_active=True)
    
    # Apply filters if provided
    if filters:
        if filters.get('location'):
            location_filter = filters['location']
            query = query.filter(Internship.location.ilike(f'%{location_filter}%'))
        
        if filters.get('category'):
            category_filter = filters['category']
            query = query.filter(Internship.category.ilike(f'%{category_filter}%'))
        
        if filters.get('min_compatibility'):
            # This will be handled later in the scoring process
            pass
    
    internships = query.all()
    
    # If no user skills provided, return basic internship list
    if not user_skills:
        matches = []
        for internship in internships[:limit]:
            matches.append({
                'internship_id': internship.id,
                'title': internship.title,
                'company': internship.company,
                'description': internship.description,
                'location': internship.location,
                'duration_months': internship.duration_months,
                'category': internship.category,
                'stipend': internship.stipend,
                'compatibility_score': 50.0,  # Default score when no skills
                'matched_skills': []
            })
        return matches
    
    matches = []
    
    # Filter internships based on user location preferences if profile exists
    if user_profile and user_profile.state and user_profile.preferred_internship_radius and not filters:
        filtered_internships = []
        user_state = user_profile.state.lower()
        radius = user_profile.preferred_internship_radius
        
        for internship in internships:
            internship_location = internship.location.lower() if internship.location else ""
            
            # Apply location filtering based on radius preference
            if radius == 'anywhere':
                filtered_internships.append(internship)
            elif radius == 'state' and user_state in internship_location:
                filtered_internships.append(internship)
            elif radius == 'district' and user_profile.district and user_profile.district.lower() in internship_location:
                filtered_internships.append(internship)
            elif radius == 'city' and user_profile.location and user_profile.location.lower() in internship_location:
                filtered_internships.append(internship)
            elif radius == 'nearby':
                # Include nearby states (simplified logic)
                nearby_states = get_nearby_states(user_state)
                if any(state in internship_location for state in nearby_states):
                    filtered_internships.append(internship)
                elif user_state in internship_location:
                    filtered_internships.append(internship)
            else:
                # Default: include if state matches or no specific location
                if user_state in internship_location or not internship_location:
                    filtered_internships.append(internship)
        
        internships = filtered_internships
    
    for internship in internships:
        compatibility_score = calculate_compatibility(user_skills, internship.required_skills)
        
        # Always include internships, but with varying compatibility scores
        # Find which skills matched
        matched_skills = []
        for skill in user_skills:
            skill_words = set(skill.translated_skill.lower().split())
            try:
                req_data = json.loads(internship.required_skills) if isinstance(internship.required_skills, str) else internship.required_skills
                req_words = set()
                if isinstance(req_data, list):
                    for req in req_data:
                        req_words.update(req.lower().split())
                elif isinstance(req_data, dict):
                    for value in req_data.values():
                        if isinstance(value, str):
                            req_words.update(value.lower().split())
                else:
                    req_words.update(str(req_data).lower().split())
            except:
                req_words = set(str(internship.required_skills).lower().split())
            
            if skill_words.intersection(req_words):
                matched_skills.append({
                    'skill_id': skill.id,
                    'translated_skill': skill.translated_skill,
                    'original_text': skill.original_text
                })
        
        # If no direct skill match, add some generic matched skills for better UX
        if not matched_skills and user_skills:
            # Add the first few user skills as potential matches
            for skill in user_skills[:2]:
                matched_skills.append({
                    'skill_id': skill.id,
                    'translated_skill': skill.translated_skill,
                    'original_text': skill.original_text
                })
        
        # Calculate location bonus if user profile exists
        location_bonus = 0
        if user_profile and user_profile.state and internship.location:
            user_state = user_profile.state.lower()
            internship_location = internship.location.lower()
            
            if user_state in internship_location:
                location_bonus = 10  # 10% bonus for same state
            elif user_profile.district and user_profile.district.lower() in internship_location:
                location_bonus = 15  # 15% bonus for same district
            elif user_profile.location and user_profile.location.lower() in internship_location:
                location_bonus = 20  # 20% bonus for same city
        
        # Apply location bonus to compatibility score
        final_compatibility = max(25, min(100, compatibility_score + location_bonus))
        
        # Apply minimum compatibility filter if specified
        if filters and filters.get('min_compatibility'):
            min_compat = float(filters['min_compatibility'])
            if final_compatibility < min_compat:
                continue
        
        matches.append({
            'internship_id': internship.id,
            'title': internship.title,
            'company': internship.company,
            'description': internship.description,
            'location': internship.location,
            'duration_months': internship.duration_months,
            'category': internship.category,
            'stipend': internship.stipend,
            'compatibility_score': final_compatibility,
            'matched_skills': matched_skills
        })
    
    # Sort by compatibility score (descending) and limit results
    matches.sort(key=lambda x: x['compatibility_score'], reverse=True)
    return matches[:limit]

def get_nearby_states(state):
    """
    Get nearby states for location filtering
    """
    # Simplified mapping of nearby states
    nearby_map = {
        'andhra pradesh': ['telangana', 'karnataka', 'tamil nadu'],
        'telangana': ['andhra pradesh', 'karnataka', 'maharashtra'],
        'karnataka': ['andhra pradesh', 'telangana', 'tamil nadu', 'kerala', 'goa', 'maharashtra'],
        'tamil nadu': ['andhra pradesh', 'karnataka', 'kerala'],
        'kerala': ['tamil nadu', 'karnataka'],
        'maharashtra': ['gujarat', 'karnataka', 'telangana', 'madhya pradesh'],
        'gujarat': ['maharashtra', 'rajasthan', 'madhya pradesh'],
        'rajasthan': ['gujarat', 'haryana', 'punjab', 'madhya pradesh'],
        'punjab': ['haryana', 'rajasthan', 'himachal pradesh'],
        'haryana': ['punjab', 'rajasthan', 'uttar pradesh', 'delhi'],
        'uttar pradesh': ['haryana', 'madhya pradesh', 'bihar', 'delhi'],
        'bihar': ['uttar pradesh', 'jharkhand', 'west bengal'],
        'west bengal': ['bihar', 'jharkhand', 'odisha'],
        'odisha': ['west bengal', 'jharkhand', 'chhattisgarh', 'andhra pradesh'],
        'jharkhand': ['bihar', 'west bengal', 'odisha', 'chhattisgarh'],
        'chhattisgarh': ['madhya pradesh', 'odisha', 'jharkhand', 'maharashtra'],
        'madhya pradesh': ['maharashtra', 'gujarat', 'rajasthan', 'uttar pradesh', 'chhattisgarh'],
        'goa': ['karnataka', 'maharashtra'],
        'himachal pradesh': ['punjab', 'uttarakhand', 'jammu and kashmir'],
        'uttarakhand': ['himachal pradesh', 'uttar pradesh', 'haryana'],
        'delhi': ['haryana', 'uttar pradesh'],
        'assam': ['meghalaya', 'arunachal pradesh', 'nagaland', 'manipur'],
        'meghalaya': ['assam', 'tripura'],
        'tripura': ['meghalaya', 'mizoram'],
        'mizoram': ['tripura', 'manipur'],
        'manipur': ['mizoram', 'nagaland', 'assam'],
        'nagaland': ['manipur', 'assam', 'arunachal pradesh'],
        'arunachal pradesh': ['nagaland', 'assam'],
        'sikkim': ['west bengal']
    }
    
    return nearby_map.get(state.lower(), [])


def get_skill_categories(user_skills):
    """
    Get categorized skills for visualization
    """
    categories = {}
    
    for skill in user_skills:
        category = skill.category or 'General'
        if category not in categories:
            categories[category] = []
        
        categories[category].append({
            'original': skill.original_text,
            'translated': skill.translated_skill,
            'confidence': skill.confidence_score
        })
    
    return categories
