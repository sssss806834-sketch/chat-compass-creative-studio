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
import { FAL_KEY_STORAGE } from "@/lib/modes";

export function FalKeySettings() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(FAL_KEY_STORAGE) ?? "";
    setValue(stored);
    setSaved(!!stored);
  }, []);

  const save = () => {
    const trimmed = value.trim();
    if (trimmed) localStorage.setItem(FAL_KEY_STORAGE, trimmed);
    else localStorage.removeItem(FAL_KEY_STORAGE);
    setSaved(!!trimmed);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        aria-label={saved ? "Settings — fal.ai key saved" : "Settings — fal.ai key not saved"}
        className="relative shrink-0 rounded-xl border bg-card p-2 transition hover:border-primary"
      >
        <Settings className="size-5" />
        <span
          aria-hidden
          className={`absolute -top-1 -right-1 size-3 rounded-full border-2 border-background ${saved ? "bg-green-500" : "bg-red-500"}`}
        />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Your fal.ai key stays in this browser only.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
          className="flex gap-2"
        >
          <input
            type="password"
            aria-label="fal.ai API key"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Enter fal.ai API Key"
            className="min-w-0 flex-1 rounded-xl border bg-input/30 px-3 py-2 text-sm outline-hidden focus:border-primary"
          />
          <button
            type="submit"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            Save
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
