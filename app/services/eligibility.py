from fastapi import HTTPException


HYDERABAD_KEYWORDS = ["hyderabad", "hyderbad", "hyd"]
ALLOWED_LEVELS = {"class_11_12", "undergraduate", "graduate"}


def is_hyderabad_region(region: str) -> bool:
    normalized = region.strip().lower()
    return any(k in normalized for k in HYDERABAD_KEYWORDS)


def enforce_hyderabad_region(region: str) -> None:
    if not is_hyderabad_region(region):
        raise HTTPException(
            status_code=403,
            detail="This edition is exclusively for Hyderabad learners (10th-12th, Bachelors, Masters).",
        )


def enforce_supported_level(level: str) -> None:
    if level not in ALLOWED_LEVELS:
        raise HTTPException(
            status_code=403,
            detail="This edition supports only 10th-12th, Bachelors, and Masters tracks.",
        )
