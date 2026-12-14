import { useLanguage } from "@/lib/prefs";

const en = {
  newChat: "New chat",
  search: "Search chats",
  modes: "Modes",
  recent: "Recent Chats",
  viewAll: "View all",
  noChats: "No chats yet. Start one and it is saved here.",
  noMatch: "No chats match your search.",
  clearAll: "Clear all chats",
  settings: "Settings",
  hello: "Hello, I'm Vibe AI",
  help: "How can I help you?",
  footer: "Powered by Vibe AI · Vibe AI can make mistakes, so double-check important answers.",
  language: "Language",
  languageHint: "Used for the app's menus and for voice input.",
  theme: "Theme",
  light: "Light",
  dark: "Dark",
  history: "Chat history",
  historyHint: "Chats are saved only in this browser.",
  keys: "Keys and model",
  about: "About",
  aboutText: "Vibe AI - Version 1.0, Made by Vibe AI Team",
  powered: "Powered by Vibe AI",
};

const hi: typeof en = {
  newChat: "नई चैट",
  search: "चैट खोजें",
  modes: "मोड",
  recent: "हाल की चैट",
  viewAll: "सभी देखें",
  noChats: "अभी कोई चैट नहीं है। नई चैट शुरू करें, वह यहाँ सेव होगी।",
  noMatch: "आपकी खोज से कोई चैट नहीं मिली।",
  clearAll: "सारी चैट हटाएँ",
  settings: "सेटिंग्स",
  hello: "नमस्ते, मैं Vibe AI हूँ",
  help: "मैं आपकी क्या मदद कर सकता हूँ?",
  footer: "Powered by Vibe AI · Vibe AI से गलती हो सकती है, ज़रूरी जवाब दोबारा जाँच लें।",
  language: "भाषा",
  languageHint: "ऐप के मेन्यू और वॉइस इनपुट के लिए।",
  theme: "थीम",
  light: "लाइट",
  dark: "डार्क",
  history: "चैट हिस्ट्री",
  historyHint: "चैट सिर्फ़ इसी ब्राउज़र में सेव होती हैं।",
  keys: "Keys और मॉडल",
  about: "ऐप के बारे में",
  aboutText: "Vibe AI - Version 1.0, Made by Vibe AI Team",
  powered: "Powered by Vibe AI",
};

export type TextKey = keyof typeof en;

export function useT() {
  const language = useLanguage();
  return (key: TextKey) => (language === "hi" ? hi : en)[key];
}
