import { useEffect, useState } from "react";
import { readThreads, THREADS_EVENT, type ChatThread } from "@/lib/chat-storage";

/** Saved chats, kept in step with every change made in this or another tab. */
export function useThreads(): ChatThread[] | null {
  const [threads, setThreads] = useState<ChatThread[] | null>(null);
  useEffect(() => {
    const load = () => setThreads(readThreads());
    load();
    window.addEventListener(THREADS_EVENT, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(THREADS_EVENT, load);
      window.removeEventListener("storage", load);
    };
  }, []);
  return threads;
}
