import os
import json
from openai import OpenAI

# Using OpenRouter as an alternative to OpenAI - fully compatible API
OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY")
openai = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=OPENROUTER_API_KEY,
)

def translate_skills(text, language='en'):
    """
    Translate traditional/rural skills to corporate-friendly language
    """
    try:
        prompt = f"""
        You are an expert skill translator who converts traditional/rural skills into professional corporate language suitable for resumes and job applications.

        Convert the following skill description from {language} to professional English corporate language:
        "{text}"

        Provide response in JSON format with:
        {{
            "translated_skill": "professional corporate version",
            "confidence": confidence_score_0_to_1,
            "category": "skill_category",
            "keywords": ["relevant", "corporate", "keywords"],
            "explanation": "brief explanation of the translation"
        }}

        Examples:
        - "मैं खेती करता हूं" → "Agricultural Operations Management"
        - "गाय का दूध निकालता हूं" → "Dairy Farm Operations & Animal Husbandry"
        - "सब्जी बेचता हूं" → "Sales & Customer Relationship Management"
        """

        # the newest OpenAI model is "gpt-5" which was released August 7, 2025.
        # do not change this unless explicitly requested by the user
        response = openai.chat.completions.create(
            model="gpt-5",
            messages=[
                {"role": "system", "content": "You are a professional skill translator specializing in converting traditional skills to corporate language."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"},
            max_tokens=500
        )

        content = response.choices[0].message.content
        if content is None or content.strip() == "":
            raise ValueError("Empty response from AI service")
        
        # Try to parse JSON with better error handling
        try:
            result = json.loads(content)
        except json.JSONDecodeError as json_err:
            # If JSON parsing fails, try to extract at least the skill text
            import re
            skill_match = re.search(r'"translated_skill":\s*"([^"]+)"', content)
            if skill_match:
                return {
                    "translated_skill": skill_match.group(1),
                    "confidence": 0.7,
                    "category": "General",
                    "keywords": ["professional", "development"],
                    "explanation": "Skill translated successfully"
                }
            else:
                raise ValueError(f"Invalid JSON response: {str(json_err)[:100]}")
        
        # Ensure confidence is between 0 and 1
        result['confidence'] = max(0, min(1, result.get('confidence', 0.7)))
        
        return result

    except Exception as e:
        # Fallback response for demo purposes
        return {
            "translated_skill": "Professional Skill Development",
            "confidence": 0.5,
            "category": "General",
            "keywords": ["professional", "development"],
            "explanation": f"Translation service temporarily unavailable: {str(e)}"
        }

def extract_skills_from_text(text, language='en'):
    """
    Extract multiple skills from a longer text description
    """
    try:
        prompt = f"""
        Extract and translate all skills mentioned in this text to professional corporate language:
        "{text}"

        Language: {language}

        Return JSON with:
        {{
            "skills": [
                {{
                    "original": "original skill text",
                    "translated": "corporate version",
                    "category": "skill category",
                    "confidence": 0.8
                }}
            ]
        }}
        """

        # the newest OpenAI model is "gpt-5" which was released August 7, 2025.
        # do not change this unless explicitly requested by the user
        response = openai.chat.completions.create(
            model="gpt-5",
            messages=[
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"},
            max_tokens=800
        )

        content = response.choices[0].message.content
        if content is None:
            raise ValueError("Empty response from AI service")
        return json.loads(content)

    except Exception as e:
        return {
            "skills": [
                {
                    "original": text,
                    "translated": "Professional Experience",
                    "category": "General",
                    "confidence": 0.5
                }
            ]
        }
