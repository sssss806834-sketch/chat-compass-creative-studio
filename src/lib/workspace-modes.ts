import { MessageCircle, ImagePlus, Clapperboard, GraduationCap, WandSparkles } from "lucide-react";
export const WORKSPACE_MODES = [
  {
    id: "chat",
    title: "Chat Mode",
    short: "Chat",
    path: "/",
    icon: MessageCircle,
    heading: "Hello, how can I help you?",
    subtitle: "A little curiosity can lead to something great.",
    placeholder: "Ask Saqib.ai anything…",
    storageMode: "friendly",
  },
  {
    id: "photo",
    title: "Photo Question Mode",
    short: "Photo questions",
    path: "/photo",
    icon: ImagePlus,
    heading: "A picture. A thousand answers.",
    subtitle: "What would you like to know about your photo?",
    placeholder: "Ask about your photo…",
    storageMode: "photo",
  },
  {
    id: "anime",
    title: "Script to Anime Video Mode",
    short: "Anime video",
    path: "/anime",
    icon: Clapperboard,
    heading: "Bring your story to life.",
    subtitle: "Your next anime scene starts with an idea.",
    placeholder: "Describe your anime scene…",
    storageMode: "script",
  },
  {
    id: "study",
    title: "Study Mode",
    short: "Study",
    path: "/study",
    icon: GraduationCap,
    heading: "Let’s figure it out together.",
    subtitle: "Big questions. Small steps. A little more understanding.",
    placeholder: "What are you learning today?",
    storageMode: "study",
  },
  {
    id: "image",
    title: "Image Maker Mode",
    short: "Image maker",
    path: "/image",
    icon: WandSparkles,
    heading: "Imagine it. Make it.",
    subtitle: "Give your imagination a place to begin.",
    placeholder: "Describe the image you imagine…",
    storageMode: "image",
  },
] as const;
export type WorkspaceMode = (typeof WORKSPACE_MODES)[number]["id"];
export function workspaceMode(id: WorkspaceMode) {
  return WORKSPACE_MODES.find((m) => m.id === id) ?? WORKSPACE_MODES[0];
}
export function modeFromStorage(id: string): WorkspaceMode {
  return id === "photo" || id === "study" || id === "image" ? id : "chat";
}
export const STUDY_PROMPT =
  "You are a patient, friendly tutor. Help with homework, teach English, and explain questions step by step. Encourage understanding, give worked examples, and adapt to the learner. Reply in the language the user uses, including Hindi or Hinglish.";
export const CHAT_PROMPT =
  "You are Saqib.ai, a warm, helpful assistant. Answer accurately and clearly. Match the user's language, including English, Hindi, and Hinglish.";
