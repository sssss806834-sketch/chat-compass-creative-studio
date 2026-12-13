import { Settings } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FAL_KEY_STORAGE, KEY_STORAGE, MODEL_STORAGE, DEFAULT_MODEL, MODELS } from "@/lib/modes";

export function FalKeySettings() {
  const [groq, setGroq] = useState("");
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setGroq(localStorage.getItem(KEY_STORAGE) ?? "");
    setModel(localStorage.getItem(MODEL_STORAGE) ?? DEFAULT_MODEL);
    const stored = localStorage.getItem(FAL_KEY_STORAGE) ?? "";
    setValue(stored);
    setSaved(!!stored);
  }, []);

  const save = () => {
    const trimmed = value.trim();
    if (trimmed) localStorage.setItem(FAL_KEY_STORAGE, trimmed);
    else localStorage.removeItem(FAL_KEY_STORAGE);
    if (groq.trim()) localStorage.setItem(KEY_STORAGE, groq.trim());
    localStorage.setItem(MODEL_STORAGE, model);
    setSaved(!!trimmed);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        aria-label={saved ? "Settings — fal.ai key saved" : "Settings — fal.ai key not saved"}
        className="relative shrink-0 rounded-full p-2 transition hover:bg-muted"
      >
        <Settings className="size-5" />
        <span
          aria-hidden
          className={`absolute -top-1 -right-1 size-3 rounded-full border-2 border-background ${saved ? "bg-success" : "bg-destructive"}`}
        />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Vibe AI Settings</DialogTitle>
          <DialogDescription>
            Your keys stay in this browser. Photo answers and image creation use AI credits.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
          className="space-y-4"
        >
          <label className="block text-sm font-medium">fal.ai API key</label>
          <input
            type="password"
            aria-label="fal.ai API key"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Enter fal.ai API Key"
            className="w-full rounded-lg border bg-input/30 px-3 py-2 text-sm outline-hidden focus:border-primary"
          />
          <label className="block text-sm font-medium">
            Groq API key
            <input
              type="password"
              value={groq}
              onChange={(e) => setGroq(e.target.value)}
              placeholder="Enter Groq API Key"
              className="mt-2 w-full rounded-lg border bg-background px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm font-medium">
            Chat model
            <select
              aria-label="Chat model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="mt-2 w-full rounded-lg border bg-background px-3 py-2 text-sm"
            >
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" className="w-full">
            Save
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
