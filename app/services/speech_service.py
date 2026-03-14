from app.schemas import LanguageCode


LANG_VOICE = {
    "en": "en-IN",
    "hi": "hi-IN",
    "te": "te-IN",
    "ta": "ta-IN",
    "kn": "kn-IN",
    "bn": "bn-IN",
}


def tts_hint(text: str, language: LanguageCode) -> dict:
    # Browser-based speech synthesis is used on frontend; backend returns voice metadata.
    return {
        "text": text,
        "language": language,
        "voice_code": LANG_VOICE.get(language, "en-IN"),
    }


def normalize_transcript(transcript: str) -> str:
    return " ".join(transcript.strip().split())
