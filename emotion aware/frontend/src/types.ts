export type EmotionLabel =
  | "Depressed"
  | "Stressed"
  | "Happy"
  | "Sad"
  | "Surprised"
  | "Recovering";

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface EmotionPrediction {
  facial_emotion: EmotionLabel;
  vocal_emotion: EmotionLabel;
  final_emotion: EmotionLabel;
  confidence: number;
  recommendation: string;
  history_boost: number;
}

export interface EmotionHistoryItem {
  user_id: string;
  final_emotion: EmotionLabel;
  facial_emotion: EmotionLabel;
  vocal_emotion: EmotionLabel;
  confidence: number;
  source: string;
  created_at: string;
}
