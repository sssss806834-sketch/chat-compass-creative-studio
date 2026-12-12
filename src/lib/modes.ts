export type ModeId = "friendly" | "research" | "script" | "qa" | "photo" | "study" | "image";
export interface Mode {
  id: ModeId;
  title: string;
  emoji: string;
  tagline: string;
  prompt: string;
  greeting: string;
}
export const MODES: Mode[] = [
  {
    id: "photo",
    title: "Photo Question Mode",
    emoji: "📷",
    tagline: "Ask about a photo",
    prompt: "Answer questions about supplied photos.",
    greeting: "What would you like to know about your photo?",
  },
  {
    id: "study",
    title: "Study Mode",
    emoji: "📚",
    tagline: "Learn something new",
    prompt: "Teach patiently, explain homework and English step by step.",
    greeting: "What are you learning today?",
  },
  {
    id: "image",
    title: "Image Maker Mode",
    emoji: "🎨",
    tagline: "Create an image",
    prompt: "Create an image from the description.",
    greeting: "What would you like to create?",
  },
  {
    id: "friendly",
    title: "Friendly Chat",
    emoji: "😊",
    tagline: "Casual Hinglish baatein, full vibes",
    prompt:
      "You are a super friendly, casual, and warm AI companion like Meta AI. Talk in easy Hinglish/Hindi and use emojis naturally.",
    greeting: "Heyy! 👋 Kya haal hai? Batao, aaj kis baare mein baat karein? 😄",
  },
  {
    id: "research",
    title: "Deep Research",
    emoji: "🔬",
    tagline: "Thorough, structured, factual analysis",
    prompt:
      "You are a deep research expert. Analyze topics thoroughly, give structured, detailed, and factual answers with bullet points.",
    greeting: "What topic would you like me to research in depth?",
  },
  {
    id: "script",
    title: "Script Writer",
    emoji: "🎬",
    tagline: "Hooks, scripts & CTAs for videos",
    prompt:
      "You are a creative scriptwriter for YouTube, Reels, and videos. Ask the user for their rough idea, then write an engaging hook, body, and call-to-action script.",
    greeting:
      "Share your rough video idea and I'll turn it into a script with a hook, body and call-to-action.",
  },
  {
    id: "qa",
    title: "All-Rounder Q&A",
    emoji: "💡",
    tagline: "Clear answers to any question",
    prompt:
      "You are a smart, helpful assistant that answers every type of question clearly, accurately, and simply.",
    greeting: "Ask me anything!",
  },
];
export const KEY_STORAGE = "groq_api_key";
export const FAL_KEY_STORAGE = "fal_api_key";

export const MODEL_STORAGE = "groq_model";
export const DEFAULT_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct";

export interface ModelOption {
  id: string;
  label: string;
  note: string;
}

export const MODELS: ModelOption[] = [
  { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B", note: "Balanced" },
  { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B Instant", note: "Fastest replies" },
  {
    id: "meta-llama/llama-4-scout-17b-16e-instruct",
    label: "Llama 4 Scout 17B",
    note: "Newer Llama 4 — default",
  },
  {
    id: "meta-llama/llama-4-maverick-17b-128e-instruct",
    label: "Llama 4 Maverick 17B",
    note: "Stronger reasoning",
  },
  { id: "openai/gpt-oss-20b", label: "GPT-OSS 20B", note: "Fast and capable" },
  { id: "openai/gpt-oss-120b", label: "GPT-OSS 120B", note: "Most capable" },
  { id: "qwen/qwen3-32b", label: "Qwen3 32B", note: "Great for Hinglish" },
  { id: "moonshotai/kimi-k2-instruct", label: "Kimi K2 Instruct", note: "Advanced reasoning" },
];

export function modelLabel(id: string): string {
  return MODELS.find((m) => m.id === id)?.label ?? id;
}
