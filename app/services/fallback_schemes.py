# Fallback schemes data for Hyderabad students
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

def get_fallback_schemes(level: str) -> list[dict]:
    """Return fallback schemes when database/API fails."""
    return [scheme for scheme in FALLBACK_SCHEMES if level in scheme["audience_levels"]]