import axios from "axios";
import type { AuthResponse, EmotionHistoryItem, EmotionPrediction } from "../types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export const api = axios.create({
  baseURL: API_URL
});

export const setAuthToken = (token: string | null) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

export async function signup(name: string, email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/signup", { name, email, password });
  return data;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/login", { email, password });
  return data;
}

export async function getHistory(): Promise<EmotionHistoryItem[]> {
  const { data } = await api.get<EmotionHistoryItem[]>("/get-history");
  return data;
}

export async function uploadMedia(video?: File | Blob, audio?: File | Blob): Promise<void> {
  if (video) {
    const formData = new FormData();
    formData.append("video", video);
    await api.post("/upload-video", formData);
  }
  if (audio) {
    const formData = new FormData();
    formData.append("audio", audio);
    await api.post("/upload-audio", formData);
  }
}

export async function predictEmotion(video?: File | Blob, audio?: File | Blob): Promise<EmotionPrediction> {
  const formData = new FormData();
  if (video) formData.append("video", video);
  if (audio) formData.append("audio", audio);
  const { data } = await api.post<EmotionPrediction>("/predict-emotion", formData);
  return data;
}
