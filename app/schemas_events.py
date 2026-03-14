from typing import Optional
from pydantic import BaseModel

class EventsQueryRequest(BaseModel):
    filter_type: Optional[str] = "all"  # "all", "hackathon", "bizzathon", "ideathon"
    filter_difficulty: Optional[str] = "all"  # "all", "beginner", "intermediate", "advanced"