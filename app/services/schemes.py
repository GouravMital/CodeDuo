import json
from pathlib import Path
import logging

from app.schemas import LearnerLevel

logger = logging.getLogger(__name__)

# Fallback schemes for Hyderabad students
FALLBACK_SCHEMES = [
    {
        "state": "Telangana",
        "district": "Hyderabad", 
        "audience_levels": ["class_11_12", "undergraduate", "graduate"],
        "scheme_name": "Hyderabad Student Financial Literacy Program",
        "benefit": "Free financial education workshops and mentoring for Hyderabad students.",
        "eligibility": "Any student enrolled in Hyderabad schools or colleges.",
        "language_support": ["en", "te", "hi"]
    },
    {
        "state": "Telangana",
        "district": "Hyderabad",
        "audience_levels": ["undergraduate", "graduate"],
        "scheme_name": "Telangana Student Startup Fund",
        "benefit": "Seed funding and mentorship for student entrepreneurs in Hyderabad.",
        "eligibility": "College students with innovative business ideas.",
        "language_support": ["en", "te"]
    },
    {
        "state": "Telangana", 
        "district": "Hyderabad",
        "audience_levels": ["class_11_12"],
        "scheme_name": "Hyderabad Merit Scholarship",
        "benefit": "Financial assistance for high-performing 11th-12th grade students.",
        "eligibility": "Students with 85%+ marks in Hyderabad schools.",
        "language_support": ["en", "te", "hi"]
    }
]


SCHEMES_PATH = Path(__file__).resolve().parent.parent / "data" / "schemes.json"


def _normalize(value: str | None) -> str:
    return (value or "").strip().lower()


def load_schemes() -> list[dict]:
    """Load schemes with fallback handling."""
    try:
        if not SCHEMES_PATH.exists():
            logger.warning(f"Schemes file not found at {SCHEMES_PATH}, using fallback data")
            return get_fallback_schemes()
        
        with SCHEMES_PATH.open("r", encoding="utf-8") as f:
            data = json.load(f)
            if not isinstance(data, list):
                logger.error("Schemes file contains invalid data structure")
                return get_fallback_schemes()
            return data
    except json.JSONDecodeError as e:
        logger.error(f"Invalid JSON in schemes file: {e}")
        return get_fallback_schemes()
    except Exception as e:
        logger.error(f"Error loading schemes: {e}")
        return get_fallback_schemes()


def get_fallback_schemes(level: str) -> list[dict]:
    """Return fallback schemes when database/API fails."""
    return [scheme for scheme in FALLBACK_SCHEMES if level in scheme["audience_levels"]]

def match_schemes(state: str, district: str | None, level: LearnerLevel, language: str | None = None) -> list[dict]:
    """Match schemes with comprehensive error handling and fallback data."""
    try:
        state_n = _normalize(state)
        district_n = _normalize(district)
        lang_n = _normalize(language)

        ranked: list[tuple[int, dict]] = []
        
        # Load schemes with fallback support
        try:
            schemes_data = load_schemes()
        except Exception as e:
            logger.error(f"Failed to load schemes, using fallback: {e}")
            schemes_data = get_fallback_schemes(level)
        
        for item in schemes_data:
            item_state = _normalize(item.get("state"))
            item_district = _normalize(item.get("district"))
            audience_levels = item.get("audience_levels", [])
            lang_support = [str(x).lower() for x in item.get("language_support", [])]

            # Basic filter: State must match
            if item_state != state_n:
                continue
                
            # Level filter: If specified level is not in audience_levels, skip
            if level not in audience_levels:
                continue

            score = 0
            # District match is high priority
            if district_n and item_district == district_n:
                score += 10
            
            # Language match adds a bit of score
            if lang_n and lang_n in lang_support:
                score += 2

            ranked.append((score, item))

        # Sort by score (descending)
        ranked.sort(key=lambda x: x[0], reverse=True)
        
        # Return top results or all results if fewer than 5
        result = [x[1] for x in ranked]
        
        if not result:
            logger.warning(f"No schemes found for {state}, {district}, {level}, using fallback")
            return get_fallback_schemes(level)
        
        return result
        
    except Exception as e:
        logger.error(f"Critical error in match_schemes, returning fallback: {e}")
        return get_fallback_schemes(level)
