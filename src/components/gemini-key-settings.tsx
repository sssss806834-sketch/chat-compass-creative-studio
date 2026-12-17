import { KeyRound } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  GEMINI_CONNECTED,
  GEMINI_KEY_MISSING,
  onOpenGeminiKey,
  saveGeminiKey,
  useGeminiKey,
} from "@/lib/gemini";

export function GeminiKeySettings() {
  const saved = useGeminiKey();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  useEffect(() => onOpenGeminiKey(() => setOpen(true)), []);
  useEffect(() => {
    if (open) setValue(saved);
  }, [open, saved]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {saved ? (
        <span className="gemini-status is-connected" role="status">
          <span className="status-dot" />
          {GEMINI_CONNECTED}
        </span>
      ) : (
        <button type="button" className="gemini-status" onClick={() => setOpen(true)}>
          {GEMINI_KEY_MISSING}
        </button>
      )}
      <DialogTrigger
        aria-label="Gemini API Key"
        title="Gemini API Key"
        className="shrink-0 rounded-full p-2 text-primary transition hover:bg-accent"
      >
        <KeyRound className="size-5" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Gemini API Key</DialogTitle>
          <DialogDescription>
            Apni Gemini API Key yahan paste karo. Key sirf isi browser me save hoti hai. Key{" "}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline"
            >
              Google AI Studio
            </a>{" "}
            se milti hai.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!value.trim()) return;
            saveGeminiKey(value);
            setOpen(false);
            toast.success(GEMINI_CONNECTED);
          }}
        >
          <input
            type="password"
            aria-label="Gemini API Key"
            autoComplete="off"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Gemini API Key paste karo"
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-hidden focus:border-primary"
          />
          <Button type="submit" className="w-full" disabled={!value.trim()}>
            Save
          </Button>
          {saved && (
            <Button
              type="button"
              variant="ghost"
              className="w-full text-destructive"
              onClick={() => {
                saveGeminiKey("");
                setValue("");
                setOpen(false);
              }}
            >
              Key hatao
            </Button>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
