import { KeyRound } from "lucide-react";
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
import { FAL_KEY_STORAGE } from "@/lib/modes";

/** The fal.ai key for Anime Video; shown only on that screen. */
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
        aria-label={saved ? "fal.ai key saved" : "fal.ai key not saved"}
        className="flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-xs text-muted-foreground transition hover:bg-muted"
      >
        <KeyRound className="size-4" />
        fal.ai key
        <span
          aria-hidden
          className={`size-2 rounded-full ${saved ? "bg-success" : "bg-destructive"}`}
        />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Anime Video key</DialogTitle>
          <DialogDescription>
            Anime video fal.ai se banta hai. Apni fal.ai API key yahan paste karo; ye sirf isi
            browser me save hoti hai.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
          className="space-y-4"
        >
          <input
            type="password"
            aria-label="fal.ai API key"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Enter fal.ai API Key"
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-hidden focus:border-primary"
          />
          <Button type="submit" className="w-full">
            Save
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
