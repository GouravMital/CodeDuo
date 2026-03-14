from typing import List, Dict, Any, Optional
import logging
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

# Mock events data for Hyderabad students
MOCK_EVENTS = [
    {
        "id": "1",
        "title": "Hyderabad Student FinTech Hackathon",
        "type": "hackathon",
        "description": "Build innovative financial solutions for students. Perfect for learning fintech while solving real student problems.",
        "date": (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d"),
        "location": "Hyderabad, India",
        "mode": "hybrid",
        "prize_pool": "₹2,00,000",
        "team_size": "2-4 members",
        "registration_deadline": (datetime.now() + timedelta(days=25)).strftime("%Y-%m-%d"),
        "website": "https://fintechhackathon.example.com",
        "tags": ["fintech", "student", "blockchain", "mobile"],
        "difficulty": "intermediate",
        "is_featured": True
    },
    {
        "id": "2",
        "title": "Student Startup Bizzathon",
        "type": "bizzathon",
        "description": "Transform your business ideas into viable startups. Get mentorship from successful entrepreneurs.",
        "date": (datetime.now() + timedelta(days=35)).strftime("%Y-%m-%d"),
        "location": "Virtual",
        "mode": "online",
        "prize_pool": "₹1,50,000 + Incubation",
        "team_size": "3-5 members",
        "registration_deadline": (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d"),
        "website": "https://studentstartup.example.com",
        "tags": ["startup", "business", "entrepreneurship", "mentorship"],
        "difficulty": "beginner",
        "is_featured": True
    },
    {
        "id": "3",
        "title": "Green Innovation Ideathon",
        "type": "ideathon",
        "description": "Pitch sustainable solutions for campus and community challenges. No coding required - just great ideas!",
        "date": (datetime.now() + timedelta(days=40)).strftime("%Y-%m-%d"),
        "location": "Hyderabad Campus",
        "mode": "offline",
        "prize_pool": "₹75,000",
        "team_size": "1-3 members",
        "registration_deadline": (datetime.now() + timedelta(days=35)).strftime("%Y-%m-%d"),
        "website": "https://greeninnovation.example.com",
        "tags": ["sustainability", "environment", "innovation", "social-impact"],
        "difficulty": "beginner",
        "is_featured": False
    },
    {
        "id": "4",
        "title": "AI/ML Student Challenge",
        "type": "hackathon",
        "description": "Build AI-powered solutions for education, healthcare, or social good. Beginner-friendly workshops included.",
        "date": (datetime.now() + timedelta(days=45)).strftime("%Y-%m-%d"),
        "location": "Online",
        "mode": "online",
        "prize_pool": "₹3,00,000",
        "team_size": "2-4 members",
        "registration_deadline": (datetime.now() + timedelta(days=38)).strftime("%Y-%m-%d"),
        "website": "https://aimlchallenge.example.com",
        "tags": ["ai", "machine-learning", "python", "data-science"],
        "difficulty": "intermediate",
        "is_featured": False
    },
    {
        "id": "5",
        "title": "Campus Innovation Bizzathon",
        "type": "bizzathon",
        "description": "Solve real campus problems with business solutions. Perfect for first-time entrepreneurs.",
        "date": (datetime.now() + timedelta(days=50)).strftime("%Y-%m-%d"),
        "location": "Your College",
        "mode": "offline",
        "prize_pool": "₹1,00,000",
        "team_size": "2-5 members",
        "registration_deadline": (datetime.now() + timedelta(days=42)).strftime("%Y-%m-%d"),
        "website": "https://campusinnovation.example.com",
        "tags": ["campus-problems", "innovation", "student-life", "business"],
        "difficulty": "beginner",
        "is_featured": False
    }
]

def get_events(filter_type: Optional[str] = None, filter_difficulty: Optional[str] = None) -> List[Dict[str, Any]]:
    """Get events with optional filtering."""
    try:
        events = MOCK_EVENTS.copy()
        
        # Apply filters
        if filter_type and filter_type != "all":
            events = [e for e in events if e["type"] == filter_type]
        
        if filter_difficulty and filter_difficulty != "all":
            events = [e for e in events if e["difficulty"] == filter_difficulty]
        
        # Sort by date (closest first)
        events.sort(key=lambda x: x["date"])
        
        return events
    except Exception as e:
        logger.error(f"Error getting events: {e}")
        return MOCK_EVENTS  # Return all events on error

def get_featured_events() -> List[Dict[str, Any]]:
    """Get featured events."""
    try:
        return [e for e in MOCK_EVENTS if e.get("is_featured", False)]
    except Exception as e:
        logger.error(f"Error getting featured events: {e}")
        return []