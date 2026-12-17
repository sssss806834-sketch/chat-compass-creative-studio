import { Link } from "@tanstack/react-router";
import { ChevronRight, Plus, History, ArrowUpRight } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { GeminiKeySettings } from "@/components/gemini-key-settings";
import { MENU_MODES, workspaceMode, type WorkspaceMode } from "@/lib/workspace-modes";

export function WorkspaceShell({
  mode,
  children,
  onNew,
  section,
}: {
  mode: WorkspaceMode;
  section?: string;
  children: ReactNode;
  onNew?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const active = workspaceMode(mode);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const close = () => setOpen(false);

  return (
    <div className="workspace-shell">
      {open && <div className="side-backdrop" onClick={close} aria-hidden />}
      <aside
        id="side-menu"
        className={`side-drawer ${open ? "is-open" : ""}`}
        aria-label="Menu"
        inert={!open}
      >
        <nav className="drawer-nav">
          {MENU_MODES.map((item) => {
            const target = workspaceMode(item.id);
            return (
              <Link
                key={item.id}
                to={target.path}
                onClick={close}
                className={`drawer-link ${mode === item.id ? "is-active" : ""}`}
              >
                <target.icon />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="drawer-extra">
          <button
            type="button"
            className="drawer-link is-small"
            onClick={() => {
              close();
              if (onNew) onNew();
              else window.location.href = active.path;
            }}
          >
            <Plus />
            <span>New chat</span>
          </button>
          <Link to="/history" onClick={close} className="drawer-link is-small">
            <History />
            <span>Chat history</span>
          </Link>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="workspace-header">
          <div className="header-left">
            <button
              type="button"
              className={`side-arrow ${open ? "is-open" : ""}`}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="side-menu"
              onClick={() => setOpen(!open)}
            >
              <ChevronRight />
            </button>
            <Link to="/" className="header-brand">
              <img src="/vibe-logo.png" alt="" width={32} height={32} className="brand-logo" />
              <span className="brand-gradient">Vibe AI</span>
            </Link>
          </div>
          <div className="header-right">
            <span className="mode-badge">{section ?? active.short}</span>
            <GeminiKeySettings />
            <div className="profile-avatar" title="Your profile">
              S
            </div>
          </div>
        </header>
        {children}
        <div className="workspace-footer">
          Vibe AI can make mistakes. A little double-check never hurts.
          <ArrowUpRight className="size-3" />
        </div>
      </div>
    </div>
  );
}
