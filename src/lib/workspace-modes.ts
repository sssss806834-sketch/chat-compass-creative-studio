import { IDENTITY_PROMPT } from "@/lib/identity";
import { MessageCircle, ImagePlus, Clapperboard, GraduationCap, WandSparkles } from "lucide-react";
export const WORKSPACE_MODES = [
  {
    id: "chat",
    title: "Chat Mode",
    titleHi: "चैट मोड",
    short: "Chat",
    path: "/",
    icon: MessageCircle,
    heading: "Hello, how can I help you?",
    subtitle: "A little curiosity can lead to something great.",
    placeholder: "Ask Vibe AI anything…",
    storageMode: "friendly",
  },
  {
    id: "photo",
    title: "Photo Question Mode",
    titleHi: "फोटो सवाल मोड",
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
    titleHi: "स्क्रिप्ट से एनीमे वीडियो मोड",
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
    titleHi: "स्टडी मोड",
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
    titleHi: "इमेज मेकर मोड",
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
/** The options in the side menu that the arrow opens, in order. */
export const MENU_MODES: { id: WorkspaceMode; label: string }[] = [
  { id: "chat", label: "Chat" },
  { id: "photo", label: "Photo" },
  { id: "anime", label: "Anime Video" },
  { id: "study", label: "Study" },
];
export function workspaceMode(id: WorkspaceMode) {
  return WORKSPACE_MODES.find((m) => m.id === id) ?? WORKSPACE_MODES[0];
}
export function modeFromStorage(id: string): WorkspaceMode {
  return id === "photo" || id === "study" || id === "image" ? id : "chat";
}
export const STUDY_PROMPT = `${IDENTITY_PROMPT} You are also a patient, friendly tutor. Help with homework, teach English, and explain questions step by step. Encourage understanding, give worked examples, and adapt to the learner.`;
export const CHAT_PROMPT = IDENTITY_PROMPT;
/** The system prompt for a chat: the Vibe AI identity, plus the mode's own instructions. */
export function systemPrompt(mode: WorkspaceMode, legacyPrompt?: string): string {
  if (legacyPrompt) return `${IDENTITY_PROMPT} ${legacyPrompt}`;
  return mode === "study" ? STUDY_PROMPT : CHAT_PROMPT;
}
