
from app import db
from models import Internship
import json

def migrate_internship_categories():
    """
    Add categories to existing internships based on their titles and required skills
    """
    try:
        internships = Internship.query.all()
        
        for internship in internships:
            # Determine category based on title and skills
            title_lower = internship.title.lower()
            
            if any(word in title_lower for word in ['farm', 'agriculture', 'crop', 'dairy', 'livestock']):
                category = 'Agriculture'
            elif any(word in title_lower for word in ['handicraft', 'craft', 'art', 'design', 'traditional']):
                category = 'Handicrafts'
            elif any(word in title_lower for word in ['sales', 'marketing', 'business', 'market']):
                category = 'Sales'
            elif any(word in title_lower for word in ['construction', 'building', 'civil']):
                category = 'Construction'
            elif any(word in title_lower for word in ['technology', 'computer', 'software', 'digital']):
                category = 'Technology'
            else:
                category = 'General'
            
            # Update the internship with category
            internship.category = category
            print(f"Updated {internship.title} -> {category}")
        
        db.session.commit()
        print(f"Successfully updated {len(internships)} internships with categories")
        
    except Exception as e:
        db.session.rollback()
        print(f"Error during migration: {e}")

if __name__ == "__main__":
    migrate_internship_categories()
