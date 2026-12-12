import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { PageHeader, cx } from "./ui";

export type SettingsTab<T extends string> = {
  id: T;
  label: string;
  icon: ReactNode;
  /** heading of the group the tab is listed under */
  group?: string;
  /** one line under the section title */
  description?: ReactNode;
  /** extra words the filter matches (setting names, tools, synonyms) */
  keywords?: string;
  /** the tab has unsaved changes */
  dirty?: boolean;
  /** the tab needs attention (an error, something untrusted) */
  alert?: string;
};

/** The settings tab in the URL (?tab=…), so links can open a section directly. */
export function useSettingsTab<T extends string>(ids: readonly T[], fallback: T): [T, (t: T) => void] {
  const [params, setParams] = useSearchParams();
  const raw = params.get("tab") as T | null;
  const tab = raw && ids.includes(raw) ? raw : fallback;
  const set = (t: T) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        if (t === fallback) n.delete("tab");
        else n.set("tab", t);
        return n;
      },
      { replace: true },
    );
  return [tab, set];
}

function matches<T extends string>(t: SettingsTab<T>, q: string): boolean {
  const hay = `${t.label} ${t.group ?? ""} ${t.keywords ?? ""}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
}

/**
 * A settings page: its sections as a row of tabs under the header, a filter
 * in the header that narrows the tabs, and the selected section below.
 */
export function SettingsLayout<T extends string>({
  tabs,
  value,
  onChange,
  icon,
  title,
  subtitle,
  actions,
  children,
}: {
  tabs: SettingsTab<T>[];
  value: T;
  onChange: (t: T) => void;
  icon: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** buttons next to the filter (Save) */
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [q, setQ] = useState("");
  // the selected tab stays in view when the row scrolls (narrow windows)
  const activeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [value]);
  const shown = q.trim() ? tabs.filter((t) => matches(t, q)) : tabs;
  const current = tabs.find((t) => t.id === value) ?? tabs[0];

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <PageHeader
        icon={icon}
        title={title}
        subtitle={subtitle}
        actions={
          <>
            <label className="relative w-52 max-md:hidden">
              <Search className="absolute left-2 top-2 size-3.5 text-faint pointer-events-none" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && shown[0]) onChange(shown[0].id);
                  if (e.key === "Escape") setQ("");
                }}
                placeholder="Find a setting…"
                aria-label="Find a setting"
                className="w-full h-7 rounded-md border border-line bg-panel-2 pl-7 pr-2 text-[12.5px] placeholder:text-faint focus:outline-none focus:border-accent"
              />
            </label>
            {actions}
          </>
        }
      />
      <div className="shrink-0 flex items-center gap-3 border-b border-line px-4 sm:px-5">
        <div role="tablist" aria-label="Settings sections" className="flex-1 min-w-0 flex items-center gap-0.5 overflow-x-auto">
          {shown.map((t, i) => (
            <Fragment key={t.id}>
              {i > 0 && t.group !== shown[i - 1].group && <span aria-hidden className="mx-1.5 h-4 w-px shrink-0 bg-line" />}
              <button
                ref={t.id === value ? activeRef : undefined}
                type="button"
                role="tab"
                aria-selected={t.id === value}
                onClick={() => onChange(t.id)}
                className={cx(
                  "relative h-10 shrink-0 px-2.5 flex items-center gap-1.5 text-[13px] whitespace-nowrap transition-colors [&>svg]:size-3.5 [&>svg]:shrink-0",
                  t.id === value ? "text-fg font-medium [&>svg]:text-accent" : "text-muted hover:text-fg [&>svg]:text-faint",
                )}
              >
                {t.icon}
                {t.label}
                {t.alert && <span className="size-1.5 rounded-full bg-warn" title={t.alert} />}
                {t.dirty && <span className="size-1.5 rounded-full bg-accent" title="Unsaved changes" />}
                {t.id === value && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded bg-accent" />}
              </button>
            </Fragment>
          ))}
          {shown.length === 0 && <span className="h-10 flex items-center text-[12px] text-faint">No section matches.</span>}
        </div>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="px-4 sm:px-5 pt-4 pb-10 max-w-4xl space-y-4">
          {(current.description || current.dirty) && (
            <div className="text-xs text-muted leading-relaxed">
              {current.description}
              {current.dirty && <span className="ml-2 text-accent">Unsaved changes</span>}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
