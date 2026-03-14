from app.schemas import LearnerProfile


LEVEL_MODULES = {
    "class_8_10": [
        "Class 10 readiness: smart pocket-money budgeting",
        "UPI safety in Hyderabad daily life",
        "Savings challenges for school learners",
    ],
    "class_11_12": [
        "10th-12th goal-based savings for coaching and college",
        "Beginner investing in plain language",
        "Digital fraud and scam defense for students",
    ],
    "undergraduate": [
        "Bachelors finance bootcamp: rent, commute, and food budgeting",
        "SIP, index funds, and diversification for Hyderabad students",
        "First-time tax filing and internship income basics",
    ],
    "graduate": [
        "Masters track: stipend and part-time income planning",
        "Portfolio allocation with risk controls",
        "Credit score and tax optimization for early professionals",
    ],
}


LANGUAGE_TIPS = {
    "en": "In Hyderabad, plan weekly transport, food, and study expenses before investing.",
    "hi": "Hyderabad mein pehle weekly travel, khana aur study budget plan kijiye.",
    "te": "Hyderabad lo mundu travel, food, study weekly budget plan cheyyandi.",
    "ta": "Hyderabad-il mudhalil payanam, unavu, padippu selavugalai plan pannungal.",
    "kn": "Hyderabad nalli modalu travel, oota, study weekly budget plan madi.",
    "bn": "Hyderabad-e agey weekly jatajat, khabar aar porashonar budget korun.",
}


def modules_for_learner(profile: LearnerProfile) -> list[str]:
    return LEVEL_MODULES.get(profile.level, LEVEL_MODULES["undergraduate"])


def localized_tip(language: str) -> str:
    return LANGUAGE_TIPS.get(language, LANGUAGE_TIPS["en"])
