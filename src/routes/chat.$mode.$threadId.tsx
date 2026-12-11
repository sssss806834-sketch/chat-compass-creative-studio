import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, History, Mic, MicOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputButton,
  PromptInputFooter,
  PromptInputProvider,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputController,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import {
  getThread,
  updateThreadMessages,
  type ChatMessage,
  type ChatThread,
} from "@/lib/chat-storage";
import {
  DEFAULT_MODEL,
  KEY_STORAGE,
  MODEL_STORAGE,
  MODES,
  modelLabel,
  type Mode,
} from "@/lib/modes";
import { useSpeechRecognition, type VoiceLanguage } from "@/hooks/use-speech-recognition";

export const Route = createFileRoute("/chat/$mode/$threadId")({
  loader: ({ params }) => {
    const mode = MODES.find((item) => item.id === params.mode);
    if (!mode) throw notFound();
    return { mode, threadId: params.threadId };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.mode.title} — Saqib.ai` : "Saved Chat — Saqib.ai" },
      {
        name: "description",
        content: "A saved Saqib.ai conversation with streaming replies and voice input.",
      },
      {
        property: "og:title",
        content: loaderData ? `${loaderData.mode.title} — Saqib.ai` : "Saved Chat — Saqib.ai",
      },
      {
        property: "og:description",
        content: "A saved Saqib.ai conversation with streaming replies and voice input.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: () => (
    <div className="p-8">
      Something went wrong.{" "}
      <Link to="/" className="text-primary">
        Back
      </Link>
    </div>
  ),
  notFoundComponent: () => (
    <div className="p-8">
      Mode not found.{" "}
      <Link to="/" className="text-primary">
        Back
      </Link>
    </div>
  ),
  component: SavedChat,
});

type ThreadState =
  { status: "loading" } | { status: "missing" } | { status: "ready"; thread: ChatThread };

function SavedChat() {
  const { mode, threadId } = Route.useLoaderData();
  const [state, setState] = useState<ThreadState>({ status: "loading" });

  useEffect(() => {
    const thread = getThread(threadId);
    setState(
      thread && thread.mode === mode.id ? { status: "ready", thread } : { status: "missing" },
    );
  }, [mode.id, threadId]);

  if (state.status === "loading") {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground">
        Opening your saved chat…
      </div>
    );
  }

  if (state.status === "missing") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-5 text-center">
        <h1 className="text-xl font-semibold">This chat isn't saved here</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          It may have been deleted, or it belongs to another browser.
        </p>
        <div className="mt-5 flex gap-3">
          <Link to="/history" className="rounded-xl border px-4 py-2 text-sm">
            View history
          </Link>
          <Link
            to="/"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            Back home
          </Link>
        </div>
      </main>
    );
  }

  return <ChatSession key={state.thread.id} thread={state.thread} mode={mode} />;
}

function ChatSession({ thread, mode }: { thread: ChatThread; mode: Mode }) {
  const [messages, setMessages] = useState<ChatMessage[]>(thread.messages);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [model, setModel] = useState(DEFAULT_MODEL);

  useEffect(() => {
    setModel(localStorage.getItem(MODEL_STORAGE) || DEFAULT_MODEL);
  }, []);

  useEffect(() => {
    updateThreadMessages(thread.id, messages);
  }, [messages, thread.id]);

  const send = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || busy) return;
    const key = localStorage.getItem(KEY_STORAGE);
    if (!key) {
      setError("Please add your Groq API key on the home screen first.");
      return;
    }

    const activeModel = localStorage.getItem(MODEL_STORAGE) || DEFAULT_MODEL;
    setError("");
    const history: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setBusy(true);

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: activeModel,
          stream: true,
          messages: [{ role: "system", content: mode.prompt }, ...history],
        }),
      });
      if (!response.ok || !response.body) {
        throw new Error(
          response.status === 401
            ? "Your API key was rejected. Check it on the home screen."
            : response.status === 429
              ? "Rate limit reached — wait a moment and try again."
              : response.status === 400 || response.status === 404
                ? `The model "${modelLabel(activeModel)}" isn't available for your key. Pick another one on the home screen.`
                : "The AI couldn't reply. Please try again.",
        );
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulated = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const data = trimmed.slice(5).trim();
          if (data === "[DONE]") continue;
          try {
            const delta = JSON.parse(data).choices?.[0]?.delta?.content;
            if (delta) {
              accumulated += delta;
              setMessages([...history, { role: "assistant", content: accumulated }]);
            }
          } catch {
            // Ignore incomplete JSON fragments while streaming.
          }
        }
      }
    } catch (caught) {
      setMessages(history);
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex h-dvh max-w-2xl flex-col animate-in fade-in duration-300">
      <header className="flex items-center gap-3 border-b px-3 py-3 sm:px-4">
        <Link
          to="/"
          aria-label="Back to modes"
          className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-sm"
        >
          <ArrowLeft className="size-4" /> Back
        </Link>
        <span className="text-xl" aria-hidden>
          {mode.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-semibold">Saqib.ai</h1>
          <p className="truncate text-xs text-muted-foreground">{mode.title}</p>
          <p className="truncate text-xs text-muted-foreground">{modelLabel(model)}</p>
        </div>
        <Link
          to="/history"
          aria-label="Open chat history"
          title="Chat history"
          className="rounded-lg border p-2 text-muted-foreground hover:text-foreground"
        >
          <History className="size-4" />
        </Link>
      </header>

      <Conversation className="min-h-0">
        <ConversationContent className="gap-5 px-4 py-5">
          {messages.map((message, index) => (
            <Message key={`${message.role}-${index}`} from={message.role} className="max-w-[88%]">
              <MessageContent className="group-[.is-user]:rounded-2xl group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground">
                {message.content ? (
                  <MessageResponse>{message.content}</MessageResponse>
                ) : (
                  <Shimmer className="text-sm">Thinking…</Shimmer>
                )}
              </MessageContent>
            </Message>
          ))}
          {error && (
            <p role="alert" className="text-center text-sm text-destructive">
              {error}
            </p>
          )}
        </ConversationContent>
        <ConversationScrollButton aria-label="Scroll to latest message" />
      </Conversation>

      <PromptInputProvider>
        <ChatComposer busy={busy} error={error} onSend={send} />
      </PromptInputProvider>
    </div>
  );
}

function ChatComposer({
  busy,
  error,
  onSend,
}: {
  busy: boolean;
  error: string;
  onSend: (text: string) => Promise<void>;
}) {
  const controller = usePromptInputController();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [language, setLanguage] = useState<VoiceLanguage>("hi-IN");
  const speech = useSpeechRecognition((text) => controller.textInput.setInput(text));

  useEffect(() => {
    if (!busy) textareaRef.current?.focus();
  }, [busy]);

  return (
    <div className="border-t p-3">
      <PromptInput
        onSubmit={({ text }) => {
          if (busy || !text.trim()) return;
          if (speech.listening) speech.stop();
          void onSend(text);
        }}
      >
        <PromptInputTextarea
          ref={textareaRef}
          rows={1}
          placeholder="Type a message or tap the mic…"
          aria-label="Message"
          className="min-h-14"
        />
        <PromptInputFooter className="gap-2">
          <PromptInputTools>
            <PromptInputButton
              onClick={() => {
                if (speech.listening) speech.stop();
                else speech.start(controller.textInput.value, language);
              }}
              disabled={busy || !speech.supported}
              aria-label={speech.listening ? "Stop voice input" : "Start voice input"}
              aria-pressed={speech.listening}
              title={
                speech.supported
                  ? "Speak in Hindi or English"
                  : "Voice input is not supported in this browser"
              }
              variant={speech.listening ? "destructive" : "ghost"}
              className="rounded-full"
            >
              {speech.listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
            </PromptInputButton>
            <select
              aria-label="Voice language"
              value={language}
              onChange={(event) => setLanguage(event.target.value as VoiceLanguage)}
              disabled={busy || speech.listening}
              className="h-8 rounded-md border bg-background px-2 text-xs outline-none focus:border-primary"
            >
              <option value="hi-IN">हिन्दी</option>
              <option value="en-IN">English</option>
            </select>
            <span aria-live="polite" className="text-xs text-muted-foreground">
              {speech.listening ? "Listening…" : "Mic"}
            </span>
          </PromptInputTools>
          <PromptInputSubmit
            status={busy ? "submitted" : error ? "error" : "ready"}
            disabled={busy || !controller.textInput.value.trim()}
            className="shrink-0 rounded-full"
          />
        </PromptInputFooter>
      </PromptInput>
      <div className="mt-2 min-h-4 px-1 text-xs text-muted-foreground" aria-live="polite">
        {speech.error ? (
          <p role="alert" className="text-destructive">
            {speech.error}
          </p>
        ) : !speech.supported ? (
          <p>Voice input isn't supported in this browser. Typing still works.</p>
        ) : (
          <p>Choose Hindi or English, then tap the mic and speak.</p>
        )}
      </div>
    </div>
  );
}
