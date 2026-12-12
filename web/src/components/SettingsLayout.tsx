import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { cx } from "./ui";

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
 * A settings page: a list of sections on the left (a scrolling row on small
 * screens) with a filter, and the selected section on the right.
 */
export function SettingsLayout<T extends string>({
  tabs,
  value,
  onChange,
  header,
  children,
}: {
  tabs: SettingsTab<T>[];
  value: T;
  onChange: (t: T) => void;
  header: ReactNode;
  children: ReactNode;
}) {
  const [q, setQ] = useState("");
  // the selected section stays in view in the scrolling row on small screens
  const activeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [value]);
  const shown = q.trim() ? tabs.filter((t) => matches(t, q)) : tabs;
  const current = tabs.find((t) => t.id === value) ?? tabs[0];
  const groups: { name: string; tabs: SettingsTab<T>[] }[] = [];
  for (const t of shown) {
    const g = groups.find((x) => x.name === (t.group ?? ""));
    if (g) g.tabs.push(t);
    else groups.push({ name: t.group ?? "", tabs: [t] });
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {header}
      <div className="flex-1 min-h-0 flex max-md:flex-col">
        <nav aria-label="Settings sections" className="md:w-56 shrink-0 md:border-r border-line md:overflow-y-auto px-3 md:pb-6 max-md:border-b">
          <label className="relative block max-md:hidden mb-3">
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
          {shown.length === 0 && <div className="text-[12px] text-faint px-2 max-md:hidden">No section matches.</div>}
          <div className="max-md:flex max-md:gap-1 max-md:overflow-x-auto max-md:py-2">
            {groups.map((g) => (
              <div key={g.name} className="md:mb-3 max-md:contents">
                {g.name && <div className="px-2 mb-1 text-[10.5px] font-semibold uppercase tracking-wider text-faint max-md:hidden">{g.name}</div>}
                {g.tabs.map((t) => (
                  <button
                    key={t.id}
                    ref={t.id === value ? activeRef : undefined}
                    type="button"
                    aria-current={t.id === value ? "page" : undefined}
                    onClick={() => onChange(t.id)}
                    className={cx(
                      "w-full flex items-center gap-2 rounded-md px-2 h-8 text-[13px] text-left whitespace-nowrap transition-colors [&>svg]:size-4 [&>svg]:shrink-0",
                      "max-md:w-auto max-md:shrink-0",
                      t.id === value ? "bg-panel-2 text-fg font-medium [&>svg]:text-accent" : "text-muted hover:text-fg hover:bg-panel-2/60 [&>svg]:text-faint",
                    )}
                  >
                    {t.icon}
                    <span className="flex-1 truncate">{t.label}</span>
                    {t.alert && <span className="size-1.5 rounded-full bg-warn" title={t.alert} />}
                    {t.dirty && <span className="size-1.5 rounded-full bg-accent" title="Unsaved changes" aria-label="unsaved changes" />}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </nav>
        <div className="flex-1 min-w-0 overflow-y-auto">
          <div className="px-4 sm:px-6 pt-1 pb-10 max-w-3xl space-y-4">
            <div className="pb-1">
              <h2 className="text-[15px] font-semibold flex items-center gap-2 [&>svg]:size-4 [&>svg]:text-faint">
                {current.icon}
                {current.label}
                {current.dirty && <span className="text-[11px] font-normal text-accent">unsaved changes</span>}
              </h2>
              {current.description && <div className="text-xs text-muted mt-1 leading-relaxed">{current.description}</div>}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
