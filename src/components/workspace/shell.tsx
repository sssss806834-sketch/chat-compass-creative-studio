import { Link } from "@tanstack/react-router";
import { Menu, Plus, History, PanelLeftClose, ArrowUpRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { FalKeySettings } from "@/components/fal-key-settings";
import { WORKSPACE_MODES, workspaceMode, type WorkspaceMode } from "@/lib/workspace-modes";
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
  const [expanded, setExpanded] = useState(true);
  const active = workspaceMode(mode);
  return (
    <div className="workspace-shell">
      <aside className={`workspace-sidebar ${expanded ? "is-expanded" : ""}`} aria-label="Modes">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setExpanded(!expanded)}
          aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
          title={expanded ? "Collapse sidebar" : "Expand sidebar"}
          className="sidebar-menu"
        >
          {expanded ? <PanelLeftClose /> : <Menu />}
        </Button>
        <div className="sidebar-brand">
          <img src="/vibe-logo.png" alt="" width={28} height={28} className="brand-logo" />
          <span>Vibe AI</span>
        </div>
        <Button
          variant="secondary"
          className="new-chat"
          title="New chat"
          aria-label="New chat"
          onClick={
            onNew ??
            (() => {
              window.location.href = active.path;
            })
          }
        >
          <Plus />
          <span>New chat</span>
        </Button>
        <p className="sidebar-label">YOUR SPACE</p>
        <nav className="mode-nav">
          {WORKSPACE_MODES.map((item) => (
            <Button
              key={item.id}
              asChild
              variant="ghost"
              className={`mode-link ${mode === item.id ? "is-active" : ""}`}
            >
              <Link to={item.path} aria-label={item.title} title={item.title}>
                <item.icon />
                <span>{item.short}</span>
              </Link>
            </Button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Button asChild variant="ghost" className="mode-link">
            <Link to="/history" title="Chat history" aria-label="Chat history">
              <History />
              <span>Chat history</span>
            </Link>
          </Button>
          <div className="sidebar-note">
            <span className="status-dot" /> A little more possible.
          </div>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="workspace-header">
          <Link to="/" className="header-brand">
            <img src="/vibe-logo.png" alt="" width={32} height={32} className="brand-logo" />
            <span className="brand-gradient">Vibe AI</span>
            <span className="header-chevron">⌄</span>
          </Link>
          <div className="header-right">
            <span className="mode-badge">{section ?? active.short}</span>
            <FalKeySettings />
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
