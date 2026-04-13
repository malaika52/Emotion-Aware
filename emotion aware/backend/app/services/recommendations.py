from app.models.emotion import EmotionLabel


RECOMMENDATIONS: dict[EmotionLabel, str] = {
    "Depressed": "Reach out to a trusted person, reduce overwhelm, and consider professional support if this persists.",
    "Stressed": "Try a 5-minute breathing exercise, reduce task switching, and take a short screen break.",
    "Happy": "Capture what is going well today and keep momentum with one meaningful activity.",
    "Sad": "Play uplifting music, step outside briefly, and talk to someone supportive.",
    "Surprised": "Pause and reflect before reacting; a short journal note can help process the shift.",
    "Recovering": "Keep the routine light and steady, and celebrate the progress you have made.",
}


def get_recommendation(emotion: EmotionLabel) -> str:
    return RECOMMENDATIONS[emotion]
