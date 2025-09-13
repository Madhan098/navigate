
from app import app, db
from models import Internship
import json

def seed_comprehensive_internships():
    """
    Seed the database with comprehensive internships for all states and categories
    """
    
    # Indian states and UTs
    states = [
        'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 
        'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 
        'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 
        'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 
        'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir', 
        'Ladakh', 'Chandigarh', 'Dadra and Nagar Haveli', 'Daman and Diu', 'Lakshadweep', 
        'Puducherry', 'Andaman and Nicobar Islands'
    ]
    
    # Categories with internship templates
    internship_templates = {
        'Agriculture': [
            {
                'title': 'Farm Management Trainee',
                'company': 'AgriCorp India',
                'description': 'Learn modern farming techniques, crop management, and sustainable agriculture practices. Work with experienced farmers and agricultural experts.',
                'required_skills': '["farming", "crop management", "animal care", "irrigation", "soil testing"]',
                'duration_months': 6,
                'stipend': 8000
            },
            {
                'title': 'Dairy Operations Intern',
                'company': 'Milk Producers Cooperative',
                'description': 'Hands-on experience in dairy farming, milk processing, quality control, and livestock management.',
                'required_skills': '["dairy farming", "animal husbandry", "milk processing", "quality control"]',
                'duration_months': 4,
                'stipend': 7000
            },
            {
                'title': 'Organic Farming Assistant',
                'company': 'EcoFarms Ltd',
                'description': 'Experience in organic farming methods, composting, natural pest control, and sustainable practices.',
                'required_skills': '["organic farming", "composting", "pest control", "sustainable agriculture"]',
                'duration_months': 5,
                'stipend': 9000
            },
            {
                'title': 'Agricultural Technology Specialist',
                'company': 'AgroTech Solutions',
                'description': 'Work with modern agricultural technologies, drones, IoT sensors, and precision farming techniques.',
                'required_skills': '["technology", "precision farming", "IoT", "data analysis"]',
                'duration_months': 6,
                'stipend': 12000
            }
        ],
        'Technology': [
            {
                'title': 'Software Development Intern',
                'company': 'TechnoSoft India',
                'description': 'Develop web and mobile applications using modern technologies. Work on real projects with experienced developers.',
                'required_skills': '["programming", "web development", "mobile apps", "software design"]',
                'duration_months': 6,
                'stipend': 15000
            },
            {
                'title': 'Data Analyst Trainee',
                'company': 'DataInsights Corp',
                'description': 'Learn data analysis, visualization, and machine learning techniques to solve business problems.',
                'required_skills': '["data analysis", "statistics", "computer skills", "problem solving"]',
                'duration_months': 4,
                'stipend': 13000
            },
            {
                'title': 'Digital Marketing Assistant',
                'company': 'DigitalReach Agency',
                'description': 'Experience in social media marketing, content creation, SEO, and online advertising campaigns.',
                'required_skills': '["digital marketing", "social media", "content creation", "communication"]',
                'duration_months': 3,
                'stipend': 10000
            },
            {
                'title': 'IT Support Specialist',
                'company': 'TechSupport Solutions',
                'description': 'Provide technical support, troubleshoot hardware and software issues, and maintain computer systems.',
                'required_skills': '["computer hardware", "software troubleshooting", "technical support"]',
                'duration_months': 4,
                'stipend': 11000
            }
        ],
        'Sales': [
            {
                'title': 'Sales Representative Trainee',
                'company': 'MarketLeaders Inc',
                'description': 'Learn sales techniques, customer relationship management, and business development strategies.',
                'required_skills': '["communication", "sales", "customer service", "persuasion"]',
                'duration_months': 3,
                'stipend': 9000
            },
            {
                'title': 'Business Development Associate',
                'company': 'Growth Ventures',
                'description': 'Identify new business opportunities, develop client relationships, and support marketing initiatives.',
                'required_skills': '["business development", "networking", "market research", "communication"]',
                'duration_months': 6,
                'stipend': 12000
            },
            {
                'title': 'Retail Management Intern',
                'company': 'RetailChain Stores',
                'description': 'Experience in retail operations, inventory management, customer service, and store administration.',
                'required_skills': '["retail experience", "customer service", "inventory management", "teamwork"]',
                'duration_months': 4,
                'stipend': 8500
            },
            {
                'title': 'E-commerce Specialist',
                'company': 'OnlineMarket Hub',
                'description': 'Manage online sales platforms, product listings, customer inquiries, and order fulfillment.',
                'required_skills': '["e-commerce", "online sales", "customer service", "computer skills"]',
                'duration_months': 5,
                'stipend': 11000
            }
        ],
        'Construction': [
            {
                'title': 'Construction Site Assistant',
                'company': 'BuildRight Contractors',
                'description': 'Learn construction techniques, site management, safety protocols, and building materials knowledge.',
                'required_skills': '["construction", "building", "safety protocols", "teamwork"]',
                'duration_months': 6,
                'stipend': 10000
            },
            {
                'title': 'Civil Engineering Trainee',
                'company': 'Infrastructure Developers',
                'description': 'Assist in project planning, surveying, quality control, and construction supervision.',
                'required_skills': '["civil engineering", "surveying", "project management", "technical drawing"]',
                'duration_months': 6,
                'stipend': 14000
            },
            {
                'title': 'Building Materials Quality Controller',
                'company': 'QualityBuild Materials',
                'description': 'Test and inspect construction materials, ensure quality standards, and maintain records.',
                'required_skills': '["quality control", "materials testing", "attention to detail", "documentation"]',
                'duration_months': 4,
                'stipend': 9500
            },
            {
                'title': 'Interior Design Assistant',
                'company': 'DesignSpaces Studio',
                'description': 'Support interior design projects, space planning, material selection, and client coordination.',
                'required_skills': '["design", "creativity", "space planning", "client communication"]',
                'duration_months': 5,
                'stipend': 11500
            }
        ],
        'Handicrafts': [
            {
                'title': 'Traditional Crafts Artisan',
                'company': 'Heritage Crafts Collective',
                'description': 'Learn and practice traditional handicrafts, develop artistic skills, and preserve cultural heritage.',
                'required_skills': '["handicrafts", "artistic skills", "creativity", "attention to detail"]',
                'duration_months': 4,
                'stipend': 7500
            },
            {
                'title': 'Textile Design Intern',
                'company': 'Fabric Creations Ltd',
                'description': 'Work on textile designs, fabric printing, pattern creation, and quality assessment.',
                'required_skills': '["textile work", "design", "pattern making", "creativity"]',
                'duration_months': 5,
                'stipend': 8500
            },
            {
                'title': 'Jewelry Making Apprentice',
                'company': 'Golden Ornaments Workshop',
                'description': 'Learn jewelry making techniques, metal working, gem setting, and quality finishing.',
                'required_skills': '["jewelry making", "metalwork", "craftsmanship", "precision work"]',
                'duration_months': 6,
                'stipend': 9500
            },
            {
                'title': 'Pottery and Ceramics Assistant',
                'company': 'ClayWorks Studio',
                'description': 'Experience in pottery making, ceramic glazing, kiln operations, and artistic design.',
                'required_skills': '["pottery", "ceramics", "artistic design", "handicrafts"]',
                'duration_months': 4,
                'stipend': 7000
            }
        ]
    }
    
    try:
        with app.app_context():
            # Clear existing internships
            Internship.query.delete()
            
            internship_count = 0
            
            # Create internships for each state and category
            for state in states:
                for category, templates in internship_templates.items():
                    for template in templates:
                        # Create 1-2 internships per template per state
                        for i in range(2):
                            internship = Internship(
                                title=template['title'] + (f" - {i+1}" if i > 0 else ""),
                                company=template['company'] + f" ({state})",
                                description=template['description'],
                                required_skills=template['required_skills'],
                                location=state,
                                duration_months=template['duration_months'],
                                stipend=template['stipend'] + (i * 500),  # Slight variation in stipend
                                category=category,
                                is_active=True
                            )
                            db.session.add(internship)
                            internship_count += 1
            
            # Add some general internships without specific location
            general_templates = [
                {
                    'title': 'Remote Digital Skills Trainee',
                    'company': 'SkillUp Online',
                    'description': 'Learn digital skills through online training programs and virtual mentorship.',
                    'required_skills': '["computer basics", "internet", "communication", "learning ability"]',
                    'location': 'Remote - Any Location',
                    'duration_months': 3,
                    'stipend': 6000,
                    'category': 'Technology'
                },
                {
                    'title': 'Rural Entrepreneurship Intern',
                    'company': 'StartupIndia Initiative',
                    'description': 'Support rural entrepreneurs in business planning, market analysis, and startup development.',
                    'required_skills': '["entrepreneurship", "business planning", "communication", "market research"]',
                    'location': 'Multiple Locations',
                    'duration_months': 4,
                    'stipend': 8000,
                    'category': 'Sales'
                },
                {
                    'title': 'Community Development Associate',
                    'company': 'Rural Development Corp',
                    'description': 'Work on community development projects, social programs, and skill development initiatives.',
                    'required_skills': '["community work", "social skills", "project coordination", "communication"]',
                    'location': 'Rural Areas - Multiple States',
                    'duration_months': 6,
                    'stipend': 9000,
                    'category': 'General'
                }
            ]
            
            for template in general_templates:
                internship = Internship(
                    title=template['title'],
                    company=template['company'],
                    description=template['description'],
                    required_skills=template['required_skills'],
                    location=template['location'],
                    duration_months=template['duration_months'],
                    stipend=template['stipend'],
                    category=template['category'],
                    is_active=True
                )
                db.session.add(internship)
                internship_count += 1
            
            db.session.commit()
            print(f"Successfully seeded {internship_count} internships across all states and categories!")
            
            # Print summary
            print("\nSummary by Category:")
            for category in internship_templates.keys():
                count = Internship.query.filter_by(category=category).count()
                print(f"  {category}: {count} internships")
            
            print(f"\nTotal active internships: {Internship.query.filter_by(is_active=True).count()}")
            
    except Exception as e:
        db.session.rollback()
        print(f"Error seeding internships: {e}")
        raise e

if __name__ == "__main__":
    seed_comprehensive_internships()
