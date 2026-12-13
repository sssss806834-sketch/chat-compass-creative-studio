import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowUp,
  Plus,
  Mic,
  MicOff,
  X,
  Sparkles,
  ImagePlus,
  Camera,
  Lightbulb,
  GraduationCap,
  PencilLine,
  Download,
  LoaderCircle,
  Copy,
  Check,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { WorkspaceShell } from "@/components/workspace/shell";
import {
  workspaceMode,
  CHAT_PROMPT,
  STUDY_PROMPT,
  type WorkspaceMode,
} from "@/lib/workspace-modes";
import {
  DEFAULT_MODEL,
  KEY_STORAGE,
  MODEL_STORAGE,
  MODES,
  modelLabel,
  type Mode,
} from "@/lib/modes";
import {
  createThread,
  updateThreadMessages,
  type ChatMessage,
  type ChatThread,
} from "@/lib/chat-storage";
import { answerPhoto, makeImage } from "@/lib/creative.functions";
import { generateAnime } from "@/lib/anime-generation";
import { useSpeechRecognition, type VoiceLanguage } from "@/hooks/use-speech-recognition";

const SUGGESTIONS: Record<
  WorkspaceMode,
  { text: string; prompt: string; icon: typeof Lightbulb }[]
> = {
  chat: [
    {
      text: "Find a spark of inspiration",
      prompt: "Give me three creative ideas for my day.",
      icon: Lightbulb,
    },
    {
      text: "Learn something new",
      prompt: "Explain something fascinating in a simple way.",
      icon: GraduationCap,
    },
    {
      text: "Write something wonderful",
      prompt: "Help me write a short, creative story.",
      icon: PencilLine,
    },
  ],
  photo: [
    { text: "What’s in this picture?", prompt: "Is photo me kya hai?", icon: ImagePlus },
    {
      text: "Help me with this question",
      prompt: "Explain the question in this photo step by step.",
      icon: GraduationCap,
    },
    { text: "Take a closer look", prompt: "Describe the details in this photo.", icon: Lightbulb },
  ],
  study: [
    {
      text: "Help with my homework",
      prompt: "Can you help me understand my homework?",
      icon: GraduationCap,
    },
    {
      text: "Practice my English",
      prompt: "Help me practice English with a simple conversation.",
      icon: PencilLine,
    },
    {
      text: "Explain it simply",
      prompt: "Explain photosynthesis in simple steps.",
      icon: Lightbulb,
    },
  ],
  anime: [
    {
      text: "A samurai at sunset",
      prompt: "A young samurai on a rooftop at sunset, cherry blossoms swirling in the breeze.",
      icon: PencilLine,
    },
    {
      text: "A magical forest",
      prompt: "A girl discovers glowing creatures in a magical forest, cinematic Japanese anime.",
      icon: Sparkles,
    },
    {
      text: "A city in the clouds",
      prompt: "A flying train travels through a city above the clouds, beautiful anime scenery.",
      icon: Lightbulb,
    },
  ],
  image: [
    {
      text: "Dream up a new world",
      prompt: "A beautiful floating city above a lush green forest, dreamy cinematic illustration.",
      icon: Sparkles,
    },
    {
      text: "Create a character",
      prompt: "A whimsical little robot caring for a garden, detailed 3D illustration.",
      icon: PencilLine,
    },
    {
      text: "Make something surreal",
      prompt: "A glass ocean with tiny sailboats inside a teacup, surreal editorial photography.",
      icon: Lightbulb,
    },
  ],
};

export function ChatWorkspace({
  mode = "chat",
  thread,
  legacyMode,
}: {
  mode?: WorkspaceMode;
  thread?: ChatThread;
  legacyMode?: Mode;
}) {
  const active = workspaceMode(mode);
  const [messages, setMessages] = useState<ChatMessage[]>(thread?.messages ?? []);
  const [threadId, setThreadId] = useState(thread?.id ?? "");
  const [text, setText] = useState("");
  const [attachment, setAttachment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [video, setVideo] = useState("");
  const [language, setLanguage] = useState<VoiceLanguage>("hi-IN");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [copied, setCopied] = useState(-1);
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const photoFn = useServerFn(answerPhoto);
  const imageFn = useServerFn(makeImage);
  const speech = useSpeechRecognition(setText);
  useEffect(() => {
    if (threadId) updateThreadMessages(threadId, messages);
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight });
  }, [messages, threadId]);

  const reset = () => {
    if (busy) return;
    speech.stop();
    setMessages([]);
    setThreadId("");
    setText("");
    setAttachment("");
    setError("");
    setVideo("");
  };
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    setUploadOpen(false);
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP photo.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Choose a photo smaller than 4 MB.");
      return;
    }
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === "string"
            ? resolve(reader.result)
            : reject(new Error("Could not open this photo."));
        reader.onerror = () => reject(new Error("Could not open this photo."));
        reader.readAsDataURL(file);
      });
      setAttachment(data);
      setError("");
      textareaRef.current?.focus();
    } catch {
      setError("Could not open this photo. Please choose it again.");
    }
  };
  const send = async () => {
    const question = text.trim();
    if (busy || !question) return;
    if (mode === "photo" && !attachment && !messages.some((m) => m.image)) {
      setError("Add a photo before asking your question.");
      return;
    }
    const vision =
      !!attachment || mode === "photo" || messages.some((m) => m.image && m.role === "user");
    const key = localStorage.getItem(KEY_STORAGE);
    if (!vision && (mode === "chat" || mode === "study") && !key) {
      setError("Add your Groq API key in Settings to start chatting.");
      return;
    }
    const user: ChatMessage = {
      role: "user",
      content: question,
      ...(attachment ? { image: attachment } : {}),
    };
    const history = [...messages, user];
    let id = threadId;
    if (!id && mode !== "anime") {
      const selected = legacyMode ?? MODES.find((m) => m.id === active.storageMode);
      if (selected) {
        id = createThread(selected).id;
        setThreadId(id);
      }
    }
    speech.stop();
    setBusy(true);
    setError("");
    setStatus(
      mode === "image"
        ? "Creating your image…"
        : mode === "anime"
          ? "Sending your script…"
          : "Thinking…",
    );
    setMessages(history);
    setText("");
    setAttachment("");
    try {
      if (mode === "anime") {
        const result = await generateAnime(question, setStatus);
        setVideo(result);
        setMessages([...history, { role: "assistant", content: "Your anime video is ready." }]);
      } else if (mode === "image") {
        const result = await imageFn({ data: { prompt: question } });
        if (result.error) throw new Error(result.error);
        setMessages([...history, { role: "assistant", content: "", image: result.image }]);
      } else if (vision) {
        const result = await photoFn({ data: { messages: history.slice(-40) } });
        if (result.text) setMessages([...history, { role: "assistant", content: result.text }]);
        if (result.error) throw new Error(result.error);
      } else {
        const selectedModel = localStorage.getItem(MODEL_STORAGE) || DEFAULT_MODEL;
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
          body: JSON.stringify({
            model: selectedModel,
            stream: true,
            messages: [
              {
                role: "system",
                content: legacyMode?.prompt ?? (mode === "study" ? STUDY_PROMPT : CHAT_PROMPT),
              },
              ...history,
            ],
          }),
        });
        if (!response.ok || !response.body)
          throw new Error(
            response.status === 401
              ? "Your Groq key was rejected. Check it in Settings."
              : response.status === 429
                ? "Groq is busy. Please wait a moment before trying again."
                : response.status === 400 || response.status === 404
                  ? `${modelLabel(selectedModel)} is unavailable for your key. Choose another model in Settings.`
                  : "The answer could not finish. Please try again later.",
          );
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let answer = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            const raw = line.slice(5).trim();
            if (raw === "[DONE]") continue;
            try {
              const chunk: {
                choices?: { delta?: { content?: string } }[];
                error?: { message?: string };
              } = JSON.parse(raw);
              if (chunk.error) throw new Error("The answer was interrupted.");
              const delta = chunk.choices?.[0]?.delta?.content;
              if (delta) {
                answer += delta;
                setMessages([...history, { role: "assistant", content: answer }]);
              }
            } catch (caught) {
              if (caught instanceof SyntaxError) continue;
              throw caught;
            }
          }
        }
        if (!answer) throw new Error("No answer came back. Please try again later.");
      }
    } catch (caught) {
      setError(
        caught instanceof Error && caught.message !== "Failed to fetch"
          ? caught.message
          : "Could not connect. Please check your internet and try again.",
      );
      setText(question);
      if (user.image) setAttachment(user.image);
    } finally {
      setBusy(false);
      setStatus("");
    }
  };
  return (
    <WorkspaceShell mode={mode} onNew={reset}>
      <main className="workspace-body">
        {messages.length === 0 ? (
          <section className="welcome">
            <img src="/vibe-logo.png" alt="Vibe AI logo" width={56} height={56} className="welcome-spark brand-logo" />
            <h1 className="brand-gradient">{active.heading}</h1>
            <p>{active.subtitle}</p>
            <div className="suggestions">
              {SUGGESTIONS[mode].map((s) => (
                <Button
                  key={s.text}
                  variant="ghost"
                  className="suggestion"
                  onClick={() => {
                    setText(s.prompt);
                    if (mode === "photo" && !attachment) galleryRef.current?.click();
                    textareaRef.current?.focus();
                  }}
                >
                  <span>{s.text}</span>
                  <s.icon />
                </Button>
              ))}
            </div>
          </section>
        ) : (
          <div className="workspace-messages" ref={messagesRef} aria-live="polite">
            {messages.map((m, index) => (
              <article
                key={index}
                className={`workspace-message is-${m.role}`}
                aria-label={m.role === "user" ? "Your message" : "Vibe AI answer"}
              >
                {m.role === "assistant" && (
                  <Sparkles className="size-6 shrink-0 text-primary mt-1" />
                )}
                <div className="workspace-message-content">
                  {m.image && (
                    <img
                      src={m.image}
                      alt={m.role === "user" ? "Uploaded photo" : "Generated image"}
                      className="message-image"
                    />
                  )}
                  <div className="prose-chat">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                  {m.role === "assistant" && (
                    <div className="mt-2 flex gap-2">
                      {m.image ? (
                        <Button asChild variant="ghost" size="icon" title="Download image">
                          <a href={m.image} download="vibe-ai-image.png" aria-label="Download image">
                            <Download />
                          </a>
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          title="Copy answer"
                          aria-label="Copy answer"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(m.content);
                              setCopied(index);
                            } catch {
                              setError("Could not copy this answer.");
                            }
                          }}
                        >
                          {copied === index ? <Check /> : <Copy />}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
            {busy && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <LoaderCircle className="size-4 animate-spin" />
                <span>{status}</span>
              </div>
            )}
            {video && (
              <div>
                <video src={video} controls playsInline className="max-h-96 w-full rounded-lg" />
                <Button asChild variant="link">
                  <a href={video} target="_blank" rel="noreferrer">
                    <Download />
                    Open / download video
                  </a>
                </Button>
              </div>
            )}
          </div>
        )}
        <div className="composer-wrap">
          {(error || speech.error) && (
            <p role="alert" className="mb-3 text-xs text-destructive">
              {error || speech.error}
            </p>
          )}
          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            {attachment && (
              <div className="attachment-preview">
                <img src={attachment} alt="Photo ready to send" />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remove photo"
                  title="Remove photo"
                  onClick={() => setAttachment("")}
                >
                  <X />
                </Button>
              </div>
            )}
            <textarea
              ref={textareaRef}
              aria-label={mode === "anime" ? "Script" : "Message"}
              placeholder={active.placeholder}
              value={text}
              rows={2}
              maxLength={mode === "image" ? 4000 : 20000}
              disabled={busy}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void send();
                }
              }}
            />
            <div className="composer-tools">
              <div className="composer-tools-left">
                {mode !== "anime" && mode !== "image" && (
                  <Popover open={uploadOpen} onOpenChange={setUploadOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="composer-tool"
                        aria-label="Add photo"
                        title="Add photo"
                        disabled={busy}
                      >
                        <Plus className="size-5" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-48 p-1">
                      <Button
                        variant="ghost"
                        className="w-full justify-start"
                        onClick={() => galleryRef.current?.click()}
                      >
                        <ImagePlus />
                        Upload from gallery
                      </Button>
                      <Button
                        variant="ghost"
                        className="w-full justify-start"
                        onClick={() => cameraRef.current?.click()}
                      >
                        <Camera />
                        Take a photo
                      </Button>
                    </PopoverContent>
                  </Popover>
                )}
                <span className="composer-hint">
                  {mode === "image"
                    ? "Image creation"
                    : mode === "anime"
                      ? "5-second anime · fal.ai"
                      : mode === "photo" || attachment
                        ? "Gemini Vision"
                        : "Ask anything"}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <select
                  aria-label="Voice language"
                  className="max-w-16 bg-transparent text-[10px] text-muted-foreground outline-none"
                  value={language}
                  disabled={busy || speech.listening}
                  onChange={(e) => setLanguage(e.target.value === "en-IN" ? "en-IN" : "hi-IN")}
                >
                  <option value="hi-IN">हिन्दी</option>
                  <option value="en-IN">English</option>
                </select>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="composer-tool"
                  title={
                    speech.supported ? "Voice input" : "Voice input is unavailable in this browser"
                  }
                  aria-label={speech.listening ? "Stop voice input" : "Start voice input"}
                  aria-pressed={speech.listening}
                  disabled={busy || !speech.supported}
                  onClick={() => (speech.listening ? speech.stop() : speech.start(text, language))}
                >
                  {speech.listening ? <MicOff className="text-destructive" /> : <Mic />}
                </Button>
                <Button
                  type="submit"
                  size="icon"
                  className="send-button"
                  disabled={busy || !text.trim()}
                  title={
                    mode === "anime"
                      ? "Generate video"
                      : mode === "image"
                        ? "Generate image"
                        : "Send message"
                  }
                  aria-label={
                    mode === "anime"
                      ? "Generate video"
                      : mode === "image"
                        ? "Generate image"
                        : "Send message"
                  }
                >
                  {busy ? <LoaderCircle className="animate-spin" /> : <ArrowUp />}
                </Button>
              </div>
            </div>
          </form>
          <input
            ref={galleryRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Upload photo from gallery"
            className="hidden"
            onChange={upload}
          />
          <input
            ref={cameraRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            aria-label="Take photo with camera"
            className="hidden"
            onChange={upload}
          />
        </div>
      </main>
    </WorkspaceShell>
  );
}
