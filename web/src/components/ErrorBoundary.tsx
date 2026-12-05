import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { AlertTriangle, Home, RefreshCw, RotateCcw, Trash2, X } from "lucide-react";
import { Button, CopyButton, cx } from "./ui";
import { isDesktop } from "../lib/desktop";

// ErrorBoundary keeps a render error in one part of the UI from blanking the
// whole window, and offers a way back. It uses no router or app context, so it
// also works above every provider at the root.

/** the start page; the desktop app keeps its ?desktop=1 marker */
export function homeUrl(): string {
  return isDesktop ? "/?desktop=1" : "/";
}

/** forgets the open tabs and the last workspace, and nothing else */
export function clearSavedTabs(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith("opsdeck.tabs.") || k === "opsdeck.lastWs")) keys.push(k);
    }
    for (const k of keys) localStorage.removeItem(k);
  } catch {
    /* storage unavailable */
  }
}

type Props = {
  children: ReactNode;
  /** app: the whole window; page: one route; tab: one workspace tab */
  scope?: "app" | "page" | "tab";
  /** a new value clears the error (e.g. the user navigated away) */
  resetKey?: string;
  onGoHome?: () => void;
  onCloseTab?: () => void;
  onResetTabsAndHome?: () => void;
};

type State = { error: Error | null; componentStack: string };

const TITLE = { app: "opsdeck ran into a problem", page: "This page ran into a problem", tab: "This tab ran into a problem" };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, componentStack: "" };

  static getDerivedStateFromError(error: unknown): Partial<State> {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error("opsdeck: UI error", error, info.componentStack);
    this.setState({ componentStack: info.componentStack ?? "" });
  }

  componentDidUpdate(prev: Props) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.reset();
  }

  reset = () => this.setState({ error: null, componentStack: "" });

  render() {
    const { error, componentStack } = this.state;
    if (!error) return this.props.children;
    const { scope = "page", onGoHome, onCloseTab, onResetTabsAndHome } = this.props;
    const details = [`${error.name}: ${error.message}`, error.stack, componentStack && `Component stack:${componentStack}`].filter(Boolean).join("\n\n");
    const run = (fn: () => void) => () => {
      fn();
      this.reset();
    };
    return (
      <div role="alert" className={cx("overflow-auto grid place-items-center p-6 text-fg", scope === "app" ? "min-h-screen bg-bg" : "flex-1 min-h-0")}>
        <div className="w-full max-w-xl rounded-lg border border-line bg-panel p-5 space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-5 text-err shrink-0" />
            <h2 className="text-[15px] font-semibold">{TITLE[scope]}</h2>
          </div>
          <p className="text-[13px] text-muted">
            Something unexpected stopped it from showing. Your workspaces, vault and saved sessions are not changed. Go back to the home page or try
            again; if it keeps happening, reset the open tabs.
          </p>
          <div className="rounded-md border border-err/30 bg-err/8 px-3 py-2 font-mono text-[12px] text-err break-words">{error.message || error.name}</div>
          <details className="text-[12px]">
            <summary className="cursor-pointer text-muted hover:text-fg select-none">Technical details</summary>
            <div className="mt-2 rounded-md border border-line bg-bg">
              <div className="flex justify-end border-b border-line px-1 py-0.5">
                <CopyButton text={details} label="Copy" />
              </div>
              <pre className="max-h-64 overflow-auto px-3 py-2 font-mono text-[11px] text-muted whitespace-pre-wrap break-all">{details}</pre>
            </div>
          </details>
          <div className="flex flex-wrap gap-2 pt-1">
            {onGoHome && (
              <Button variant="primary" icon={<Home className="size-4" />} onClick={run(onGoHome)}>
                Back to home
              </Button>
            )}
            <Button icon={<RotateCcw className="size-4" />} onClick={this.reset}>
              Try again
            </Button>
            {onCloseTab && (
              <Button icon={<X className="size-4" />} onClick={run(onCloseTab)}>
                Close tab
              </Button>
            )}
            {onResetTabsAndHome && (
              <Button variant="ghost" icon={<Trash2 className="size-4" />} onClick={run(onResetTabsAndHome)}>
                Reset tabs &amp; go home
              </Button>
            )}
            {scope === "app" && (
              <Button variant="ghost" icon={<RefreshCw className="size-4" />} onClick={() => window.location.reload()}>
                Reload
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }
}
