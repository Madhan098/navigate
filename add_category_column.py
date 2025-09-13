
from app import db
from models import Internship
import json

def add_category_column():
    """
    Add category column to internship table and populate with appropriate categories
    """
    try:
        # Add the category column if it doesn't exist
        with db.engine.connect() as conn:
            # Check if column exists
            result = conn.execute("""
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_name='internship' AND column_name='category'
            """)
            
            if not result.fetchone():
                # Add the column
                conn.execute("ALTER TABLE internship ADD COLUMN category VARCHAR(50)")
                conn.commit()
                print("Added category column to internship table")
            else:
                print("Category column already exists")
        
        # Now populate categories for existing internships
        internships = Internship.query.all()
        
        for internship in internships:
            if not internship.category:  # Only update if category is not set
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
        print(f"Error adding category column: {e}")
        raise e

if __name__ == "__main__":
    add_category_column()
