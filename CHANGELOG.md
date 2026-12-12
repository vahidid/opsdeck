# Changelog

All notable changes to opsdeck. Versions follow [semantic versioning](https://semantic-version.org);
each release's section becomes its notes on GitHub.

## Unreleased

### Changed

- **Settings are split into sections.** App settings show their sections as tabs under the header, in groups: Models, Agent, Web access and Connected agents; This computer and VPN; General and Security. A filter finds the right section by keyword (*proxy*, *password*, *sudo*…), sections with unsaved changes are marked, and one Save button still saves everything. Workspace settings have sections too: General, Agent, Permissions, MCP servers, Export & delete. The section is in the address (`?tab=…`), so links open it directly.
- **Simpler model provider setup.** One *Add provider* dialog lists the AI tools found on this computer, other local agents and model APIs (including any other OpenAI-compatible server). Each provider is a row with its type, model count and what is missing (an API key, models); it opens to its settings, with the ID and type under *Advanced*.

## [1.2.2] — 2026-12-05

### Fixed

- **The app no longer opens to a blank window after an empty web search.** A web search with no results (and some other empty tool results: logs, metrics, alerts, end-of-life and release lookups, deployments) was saved as `null` instead of an empty list; when such a session was open in any tab, even a background one, the UI crashed on start. Empty results are now saved as empty lists, and sessions saved by earlier releases open normally.

### Added

- **Recovery screen for unexpected UI errors.** When a part of the UI fails to render, it now shows what went wrong (with copyable technical details) in place of that tab or page, while the rest of the app keeps working. From there you can go back to the home page, try again, close the broken tab, or reset the open tabs; if the whole window fails, a Reload button is offered too.

## [1.2.1] — 2026-11-21

### Changed

- **Redesigned the vault gate.** The screen shown when the vault is locked, on first run, without sign-in, or when the server is unreachable now reads as one coherent place instead of a generic card: state badge, clearer hierarchy, a larger password field with a show/hide toggle, properly wired error states, and a faint accent glow behind the card. All flows and copy semantics are unchanged.

## [1.2.0] — 2026-11-21

### Added

- **Download button for artifacts.** Evidence files saved by the agent (`artifacts/`) can now be saved to your machine from the Docs page — as a browser download, or into the Downloads folder in the desktop app. The whole file is downloaded (the viewer truncates large artifacts at 2 MB for display; downloads are complete).

## [1.1.0] — 2026-11-21

The VPN page installs its missing clients for you, and the app ships a much smaller bundle.

### Added

- **One-click install of missing VPN clients.** The VPN page offers an Install button wherever a client binary is missing: Homebrew on macOS, apt/dnf/pacman/zypper on Linux (through the existing sudo flow), winget on Windows. The exact commands are shown before anything runs, with a live log.

### Changed

- **Smaller app bundle.** The topology map (elkjs) and the code editor (CodeMirror) now load on demand instead of at startup; the JavaScript the browser fetches on first load drops from ~3.9 MB to ~1.6 MB minified (~1.2 MB to ~0.5 MB gzipped).
- **Cleaner lint baseline.** Sources are gofmt-clean, staticcheck findings dropped from 59 to one documented exception (a deprecated Kubernetes API that client-go itself still uses), and several agent error messages now read as sentences ("the Ansible command is not available").

## [1.0.2] — 2026-11-16

Approvals of connected agents are no longer denied at once by clients that decline the form.

### Fixes

- **Approvals of connected agents are no longer denied at once (#42).** Some MCP clients (the Claude Code extension in VS Code) declare form support but cannot show the form and decline it immediately; since 1.0.0 that counted as a denial, so every call that needed approval was denied before the card in opsdeck could be seen. Now only an explicit approve or deny in the form decides; declining or dismissing it leaves the approval to opsdeck.

## [1.0.1] — 2026-11-15

The chat header no longer shows stale state or tokens after a reload.

### Fixes

- **The chat header no longer shows stale state or tokens after a reload (#35).** A session reload that answered after newer live updates (a slow network) could put back an older state ("Working…" while the agent waited for approval) and older token counts. The session's snapshot now says how recent it is, and the chat keeps what newer live updates said.

## [1.0.0] — 2026-11-15

Approvals in the connected agent, message queueing and steering while the agent works, and hook trust state with last results.

### Agent & Chat

- **Queue and steer messages while the agent works (#33).** The message box stays open during a turn: **After this turn** (Enter) queues a message for when the turn ends (several go together, in order), **Steer now** (Ctrl/⌘+Enter) adds it to the running turn at its next step, after the current tool calls and their approvals. Waiting messages are listed above the box and can be cancelled; sent ones are marked in the chat; Stop puts them back into the box. Steering answers no approval and the text is redacted like any message.
- **Hooks show their trust state and last result (#34).** The hook editors in App settings and Workspace settings show, for each workspace hook, whether it is trusted on this machine (an untrusted one does not run at all), and for every hook its last run since opsdeck started: when, where, for which tool, and what it did (ran, blocked, made the call ask, let it run, failed). The hooks' JSON input and behaviour are documented as they are; `turn_end` hooks and workspace hooks that block or ask are now covered by tests.

### Agent access (MCP)

- **Approve in the connected agent (#30).** When an agent connected through MCP (Claude Code and other clients that support MCP elicitation) waits for an approval, the request is shown in the agent's own window too, with the same facts as the card in opsdeck; the first answer, there or in opsdeck, counts, and the card and the audit journal say where it was answered. opsdeck's policy stays final: only what opsdeck would ask about is sent, never what the mode or rules refuse, and password prompts stay in opsdeck. Clients without forms keep approving in opsdeck. Works with MCP protocol 2026-07-28 (multi round-trip) and earlier versions, directly and through `opsdeck mcp`, which now also passes on the server's instructions.

## [0.11.0] — 2026-11-14

Chat context, token usage and provider limits, and subagent runs shown under their delegate call.

### Agent & Chat

- **Context, usage and provider limits in the chat (#31).** The session header shows how full the model's context window is, the session's tokens in and out (updated after every model response, subagents included), and a **Limits** popover with each provider's rate limits and quota. Only what the provider reports is shown: Anthropic and OpenAI-compatible rate limit headers, OpenRouter credits, and the context window from the provider's models API; everything else says "not reported".
- **Subagent runs in the chat (#32).** A `delegate` call shows its subagent's status (running, waiting for approval, done, interrupted, failed), and its steps, tool calls, tokens and own context, updated live while it works. A test covers that a workspace's own read-only subagent runs in Plan mode and one that may change things does not.

## [0.10.0] — 2026-11-14

Agent chat session renaming and smart auto-titling, organized sessions list with date grouping and real-time search, compact tool calls with smart output summaries, and visible thinking/reasoning stages.

### Agent & Chat

- **Session renaming & smart auto-titling.** Easily rename any agent session directly from the header via inline editing or the session menu. Auto-titling cleans up markdown artifacts, prompt commands, and excess whitespace to keep titles tidy.
- **Enhanced sessions sidebar.** The sessions list now organizes chats into temporal groups (Today, Yesterday, Previous 7 days, Older) and features a real-time search input for instant filtering.
- **Compact tool calls with smart summaries.** Completed tool calls collapse into sleek, single-line summaries showing duration and key results (e.g. Terraform plans, container counts, vulnerability totals, release statuses), keeping the chat clean while remaining fully expandable on demand.
- **Visible thinking & reasoning stages.** Model reasoning and thinking processes (from DeepSeek R1, Ollama, OpenRouter, and Claude 3.7) are captured and displayed in a dedicated, collapsible `<ThinkingBlock>` with word count and preview, alongside an animated neural thinking indicator during generation.

## [0.9.0] — 2026-11-14

New AI infrastructure tools (Terraform, Hetzner Cloud, Helm, Trivy security scanner),
guided tool prioritization for external agents, and sidebar docking controls.

### Tools & Agent

- **Terraform & OpenTofu tool (`terraform`).** Run `plan`, `show`, `state_list`, `validate`,
  `output`, `refresh` and `apply` on hosts or locally. Analyzes the plan output to highlight
  blast radius (added, changed, and destroyed resources) and warns before applying destructive changes.
- **Hetzner Cloud tool (`hcloud`).** Direct Hetzner Cloud API integration for server power cycles,
  reboots, emergency hard resets, instant snapshots, cloud firewalls, and floating IP failovers—even
  when SSH is completely unreachable.
- **Helm lifecycle management tool (`helm`).** Full Helm release management on Kubernetes clusters:
  `list`, `status`, `values`, `history`, `diff` preview before upgrades, `upgrade`, `rollback`, and
  `uninstall`.
- **Security & vulnerability scanner tool (`security_scan`).** Scan container images, filesystems,
  and Kubernetes/Dockerfile configurations for CVEs and misconfigurations using Trivy, with formatted
  severity tables.
- **Tool selection prioritization for external agents.** External agents connected via the MCP bridge
  (Claude Code, Codex, Antigravity, ACP agents) are now explicitly guided to prioritize dedicated tools
  (`docker`, `kubernetes`, `database`, `read_file`, `edit_file`) instead of defaulting to raw `exec` shell
  commands.

### UI & Workbench

- **Sidebar pin & dock controls.** Added pin controls (`Pin`) in the flyout menu and an open button
  (`<PanelLeftOpen>`) in the top bar to easily re-dock the sidebar when collapsed into rail mode.
- **Tool metadata and icons.** Dedicated Lucide icons and input summaries for the new infrastructure tools
  in the agent chat timeline.

## [0.8.0] — 2026-11-10

The agent's answers and reports show the data: charts, key figures, timelines and
interactive components, in Persian as well as English.

### Agent

- **Answers and reports that show the data.** The agent can now put components in its
  answers and in the reports it saves: key figures (`stats`), a `timeline`, `chart`s (line,
  area, bar, with marked moments such as the start of an incident) and its own interactive
  `widget`s — fenced blocks in plain Markdown, so a report stays a readable file. Tables
  sort and filter, long code blocks fold, and `> [!WARNING]` quotes are callouts. Persian
  text is laid out right-to-left in all of them. A widget runs in a sandbox without network
  access. *Export* (on an answer, and in Docs) saves a self-contained HTML file that opens
  in any browser and prints to PDF.
- **Charts of the real data.** `metrics_query` with `save=true` keeps the points of a range
  query as a CSV artifact, and a `chart` block plots an artifact (`"data": "artifacts/…"`),
  so the agent types no numbers; any CSV kept with `save_artifact` works the same way.
- **Next steps as buttons.** An `actions` block ends an answer with the options the agent
  offers; a click sends that instruction as your next message (in Docs it opens as a draft
  in a new session). Changes still ask for approval.
- **More in an answer.** A `topology` block draws the path of a request or a failure
  through the workspace's diagram with the failing hops marked; ` ```diff ` blocks are
  coloured; the name of a resource in backticks links to it.
- **While the agent thinks** the chat says what it is doing (reading your message, deciding
  the next step, the checklist step it is on), how long it has been, and has its own *Stop*.
- **Report templates.** The built-in skill `report-templates` gives incident postmortems,
  audits and health reviews a fixed structure; a workspace skill of the same name replaces it.

## [0.7.0] — 2026-11-08

Any number of connectors of one provider, each with its own name, token and API URL, and a
terminal that shows up every time it connects.

### Connectors

- **Add as many connectors as you need.** Connecting a Git or DNS account no longer
  replaces an earlier one of the same provider or server: every connection, whichever way
  it was made (token, browser sign-in, `gh`/`glab` login), is a connector of its own with
  its own token in the vault (`github`, `github-2`, `arvancloud-2`…). *Reconnect* still
  replaces that one connector. Before, a second ArvanCloud account overwrote the first.
- **Name a connector** ("Arvan – work", "GitHub – client") to tell them apart on the
  Connectors page and in the connector pickers of Domains and repositories.
- **API URL for every Git connector**, not only self-hosted ones, under *Advanced*, like
  the DNS connectors' API URL and proxy.

### Fixed

- **A connected terminal stayed blank** when it was opened from another page (Resources,
  Overview, the command palette) while a Terminal tab was open in the background: the
  hidden tab took the terminal or opened it at size zero. A terminal now attaches only to
  a Terminal page on screen.
- **The terminal's *New* menu** opened inside the tab bar and had to be scrolled there; it
  now opens over the terminal. The tab bar scrolls sideways with the mouse wheel.
- **Scroll bars no longer move the page**: panes keep the room for their scroll bar, so
  content does not shift sideways when a list grows long enough to scroll.

## [0.6.0] — 2026-11-04

Connecting Claude Code, Codex, Cursor, Gemini CLI, Antigravity or VS Code to opsdeck is now
one click, and keys can be rotated without touching a config file. The Antigravity CLI joins
the local agents, files and screenshots go with a message, and an approval an agent waits
for reaches you on any page and on the desktop.

### Agent

- **Connect an agent in one click.** *App settings › Agent access › Connect an agent* shows
  the agents opsdeck can set up — Claude Code, Claude Desktop, Codex, Cursor, Gemini CLI,
  Antigravity CLI, Antigravity, VS Code, Windsurf — and which are on this computer. *Connect*
  makes the key and writes the server into the agent's own config (Claude Code through
  `claude mcp add`), keeping everything else in the file and a backup of it, and installs
  the opsdeck skill. Copying a key and a snippet is still there for any other client.
- **Rotate, repair and disconnect keys.** A key gets a new secret with one click; for an
  agent opsdeck connected, the new key goes straight into its config. A key whose entry
  went missing from the agent's config shows it and can be repaired; disconnecting revokes
  the key and removes the entry. The key itself is shown once, behind *Show*, since opsdeck
  keeps only its hash.
- **Antigravity.** The Antigravity CLI (`agy`) can be the agent's model, like Claude Code,
  with your Google sign-in: it runs in print mode in an empty folder with the terminal
  sandbox on and opsdeck's tools as its only MCP server, gets the message on stdin and
  streams its answer into the chat (stream-json), keeps its conversation between turns, and
  lists its models with `agy models`. Since headless agy refuses every tool that would ask,
  opsdeck allows the tools of its own server (`mcp(opsdeck/*)`) in agy's settings.
  `opsdeck skill install antigravity` installs the skill for it.
- **Attachments.** Files and images go with a message: the paperclip, a paste (screenshots)
  or a drop on the message box. Images go to the model as images (API models, Claude Code,
  Codex, ACP agents that take them), PDFs to Anthropic models and Claude Code, text files as
  text through the redactor. Files are kept next to the session, not in its transcript, and
  shown under the message.
- **Approvals reach you anywhere.** When an agent waits for an approval or an answer — in
  any session or workspace, the built-in agent or one connected over MCP — a card shows it on
  every other page with Approve, Always in session and Deny (or the question's options), and
  the window title counts what waits. When no opsdeck window has the focus, opsdeck also
  shows a desktop notification (App settings › Agent harness › *Desktop notifications*).

### Workbench

- **File transfer in the host file browser.** Upload files to the open folder with
  *Upload* or by dropping them on the list, and download any file from the list or the
  editor. Transfers stream over SFTP with no size limit; an upload asks first, says which
  files it replaces, writes each one through a temp file so a broken transfer never leaves
  half a file, and keeps the mode and owner of a file it replaces. Uploads and downloads
  are recorded in the audit journal.

### Git

- **Use a clone you already have.** A repository's working copy can be any folder on this
  computer instead of `repos/<name>`: *Add repository* → *Working copy: Existing folder*
  (GitHub and GitLab), *Use an existing clone* (starts from the folder and takes the URL
  from its origin), or the `path` field. opsdeck checks the folder as you type, clones into
  it when it is empty, talks to the repository's URL with its connector even when the
  clone's origin is an SSH URL, and never deletes it. The agent works in it exactly as in
  `repos/`, without asking for local-folder access.

## [0.5.0] — 2026-10-27

### Desktop app

- **Graceful quit with a shutdown screen.** Quitting (the tray, ⌘Q, closing the window
  without a tray, an update, or the session ending) shows *Shutting down opsdeck* with each
  step while agent sessions end, port forwards and MCP servers close, VPN clients log out
  of their gateways and remove their routes, and the vault locks.
- **Tray icon on Linux and Windows.** *Open opsdeck* / *Quit opsdeck*; closing the window
  hides it there, so VPNs, forwards and the MCP server keep running. On macOS the app
  stays in the Dock when its window is closed.
- **Your shell's `PATH` on Linux.** Started from the desktop's menu, the app now reads
  `PATH` from your login shell (as on macOS) and adds `~/.local/bin`, so agent CLIs such
  as `claude` are found.
- **Claude Desktop in Agent access**, and every stdio setup uses the full path of the
  running opsdeck (`/usr/bin/opsdeck-desktop` on Linux), which agents started from a
  desktop menu can find without your `PATH`.

### VPN

- **Touch ID for system-mode VPNs on macOS, with nothing to set up.** The first time sudo
  needs your password, opsdeck asks for it once, checks it and keeps it in the vault
  (*macOS sudo password*); from then on it asks for your fingerprint and gives sudo the
  password itself. Without Touch ID, or when you cancel, sudo asks in the password dialog.
  The *Touch ID for sudo* button in App settings is gone: macOS 27 keeps apps out of
  `/etc/pam.d`, so it could not work without Full Disk Access.

### Fixed

- **OpenConnect and WireGuard system tunnels on macOS.** opsdeck named the tunnel device
  `oc-<profile>` / `od-<profile>`, which macOS refuses ("must match 'utun%d'"); macOS now
  picks the `utunN` device and opsdeck finds it by its address.

- **System-mode VPNs ask for your sudo password.** opsdeck ran VPN clients with `sudo -n`,
  so without passwordless sudo a system (TUN) VPN failed with "sudo: a password is
  required". sudo now asks in the system's password dialog (macOS, or zenity, kdialog or
  an ssh-askpass on Linux desktops), and a cancelled dialog or a wrong password is the
  connection's error.

## [0.4.0] — 2026-10-26

A new interface — a menu that stays short as opsdeck grows, a violet that marks the agent,
resources picked by product, and appearance you can customize. Claude Code, Codex, Cursor
or any MCP client can now work through opsdeck, with the same approvals and audit as
opsdeck's own agent; releases are signed, and the file formats are versioned.

### Other agents use opsdeck

- **opsdeck is an MCP server for the agent you already use.** Claude Code, Codex, Cursor,
  Gemini CLI, VS Code or any MCP client gets a workspace's tools at
  `http://127.0.0.1:7788/mcp/ext` (or over stdio with `opsdeck mcp`, which finds the
  running app). *App settings › Agent access* makes a key per agent and workspace
  (read-only, ask or auto) and shows the setup for that agent. Every call goes through
  the same risk checks, permission rules, approvals, redaction and audit as the built-in
  agent's, in a session of its own on the Agent page; a change waits there for your
  approval. Keys are stored hashed and can be revoked at once. See
  [docs/agents.md](docs/agents.md).
- **The opsdeck skill** teaches such an agent to work through opsdeck: look first, prefer
  the specific tools, expect approvals, leave a report. For Claude Code it comes as a
  plugin (`/plugin marketplace add vahidid/opsdeck`, `/plugin install opsdeck@opsdeck`)
  that also connects the MCP server; `opsdeck skill install claude-code|codex|gemini|cursor`
  writes it for other agents.

### Stability and security

- **Stable file formats.** Workspace folders now say `apiVersion: opsdeck/v1`; an opsdeck
  refuses a folder or vault from a newer version instead of misreading it, and upgrades
  older ones on save. [docs/schema.md](docs/schema.md) documents every resource kind,
  [docs/compatibility.md](docs/compatibility.md) what stays compatible and how anything is
  deprecated.
- **Signed releases.** `SHA256SUMS.txt` is signed with the opsdeck release key
  (minisign). The updater installs nothing that is not signed by that key for that
  version; `install.sh` checks the signature too when `minisign` is installed. With
  certificates configured, the macOS app is notarized and the Windows `.exe` files are
  Authenticode-signed. See [docs/releasing.md](docs/releasing.md#signatures).
- A wrong master password now says so instead of sending you to the "open the link from
  your terminal" screen.
- Dialogs and drawers are announced as dialogs to screen readers.

### Testing

- **Browser tests** (Playwright, `e2e/`) drive the real UI against a real opsdeck with
  SSH hosts and a scripted model, in CI: unlocking, adding a resource, search,
  customizing, the phone layout, an agent change that waits for approval, connecting an
  outside agent. The README screenshots are made the same way (`e2e/screenshots`).

### Interface

- **New layout** — a rail of icons for the five groups (Workspace, Infrastructure, Deploy,
  Library, Security) opens their sections in a panel beside it, so the menu shows a handful
  of entries instead of every section at once; sections can be pinned to the top. The top
  bar holds the tabs, search (Ctrl/⌘+K, now with actions such as *Add resource*) and the
  agent (Ctrl/⌘+J). Each pane scrolls on its own and the window never does.
- **The agent has its own colour** — violet marks everything that hands work to the agent:
  the rail and top-bar buttons, *Ask the agent* on the overview (with a draft box), the
  composer and *Ask the agent* / *Explain errors* on Docker, Logs, VPN, Kubernetes,
  Databases, Domains, Certificates, Deployments, Ansible and the resource editor.
- **Add resource by product** — the picker lists the products you know (Cisco AnyConnect,
  GlobalProtect, FortiGate, PostgreSQL, Redis, Grafana, GitLab, Argo CD…) with their logos
  and colours, searchable and by category, and opens the form already set up for that
  product (an OpenConnect resource with `protocol: gp` for GlobalProtect). The editor is a
  wider dialog with a live YAML preview; resources show their product's logo in the list.
- **Customize** — theme (dark, light, system), accent (the workspace colour or a fixed one),
  density, interface size and corners, the menu layout (icons + panel or icons only), the
  pinned sections and which sections the menu shows; saved in the browser.
- A modern Overview (health, the non-empty resource kinds, topology, networks, activity),
  Inter and JetBrains Mono bundled, and narrower windows stack list/detail pages.

### Workbench

- **Deployments** — a workspace's **Portainer**, **Argo CD** and **Komodo** become resources
  of the workspace (`DeployPlatform`: URL, a token in the workspace's vault, reached through
  its VPN or jump host like any resource; `targets` limits a shared platform to the
  workspace's own stacks or applications). A Deployments page lists what each deploys —
  Portainer stacks, Argo CD applications, Komodo stacks and deployments — with health, sync
  status, services, history, logs and what a deploy would change (Argo CD's live vs Git,
  Komodo's deployed vs latest files), and runs deploy / sync, stack file updates, rollback,
  refresh, restart, start, stop and pull, each confirmed (the name typed on a protected
  environment or with prune) and recorded in the activity journal.

### Agent

- **`deploy` tool** — reads the workspace's deployment platforms (platforms, targets, status,
  logs, diff, file) and deploys, rolls back, restarts or updates a stack file after approval,
  with the target's state and what changes on the card; a sync with prune is destructive.

## [0.3.0] — 2026-10-25

The agent works like a coding harness — web access, subagents, hooks, background tasks,
canary rollouts and headless runs — and the workbench manages domains and DNS at
Cloudflare and ArvanCloud and TLS certificates from Let's Encrypt; FortiGate and AnyConnect
VPNs that ask for one-time codes or a group now connect.

### Agent

- **Web access** — `web_search` (DuckDuckGo without a key, or SearXNG, Brave, Tavily),
  `web_fetch` (pages as Markdown, in parts; GitHub files as raw) and `software_lookup`
  (end-of-life dates from endoflife.date, known vulnerabilities from OSV.dev, GitHub releases).
  Only public addresses are reached — every redirect and resolved IP is checked, so a page
  cannot point the agent at opsdeck, this computer, the local network or cloud metadata.
  Sites outside the allowed list (documentation sites built in, plus your own) ask once;
  pages are marked untrusted and the next change after web content asks, in every mode; a
  query that names a workspace address asks first. App settings → Web access sets the
  default, the search backend and a proxy; a workspace can lower it or route the web through
  one of its VPNs, and a workspace that allows only local models has it off.
- **Workspace APIs, metrics and logs** — `http_request` calls the API of a panel (Grafana,
  Alertmanager, Harbor, Proxmox, an admin API…) through its VPN or jump host with its vault
  login or token; writes ask like other changes. New resource kinds **Prometheus**, **Loki**
  and **Elasticsearch/OpenSearch** with `metrics_query` (PromQL, ranges drawn as a chart,
  alerts, targets) and `logs_query` (LogQL or a query string, lines coloured by level).
- **`dns` tool** — the agent reads and changes the DNS records of the workspace's domains
  through the connected Cloudflare or ArvanCloud account (it never sees the token): `zones`,
  `records`, `set` (create or change one record; the approval card shows the zone-file line
  before and after, values left out are kept) and `delete` (destructive; needs an unambiguous
  record). Offered only when the workspace has a `Domain`; results come with a records table.
- **`certificate` tool** — the agent lists the workspace's certificates (issued, expiry,
  due), shows one, issues or renews it (the ACME flow with its log as the result) and deploys
  chain and key to a host from the vault without seeing the key, then reloads with `exec`.
- **Subagents** — `delegate` hands work to an `investigator` (read-only; several run in
  parallel), a `deployer` (changes with the usual approvals) or the workspace's own
  `agents/*.md`, each with its own context and optionally a cheaper model. Their steps,
  calls and approvals show inside the call.
- **Hooks** — commands before and after tool calls and at the end of a turn, with the event
  as JSON on stdin: block a call (exit 2), make it ask, keep an audit log, post to a chat.
  In App settings and per workspace; workspace hooks run only after you trust them here.
- **Background tasks** — `exec` and `local_exec` can run a command in the background; the
  session is told when it ends or prints a matching line, and an idle session picks it up by
  itself. `tasks` lists, reads, waits for and stops them; so does the session header.
- **Canary rollouts** — a change over several hosts can run on one host first; a second card
  then asks to continue on the rest or stop.
- **Waiting, asking, planning** — `wait_for` (port, URL, command output, Kubernetes rollout)
  instead of sleep loops; `ask_user` asks a multiple-choice question in the chat; `todo` keeps
  a live checklist above the message box.
- **Sessions** — fork a session (or from one of your messages, to edit and resend it), export
  it as a report, runbook or skill, `!command` (or `!@host command`) to run something
  yourself, and slash commands: the built-in ones and the workspace's own prompt templates in
  `commands/*.md`.
- **Headless runs** — `opsdeck run -p "…" --ws acme` for cron and CI, with text, JSON or
  streamed JSON output; anything that would ask is denied.
- **Model policy** — a workspace can limit its sessions to some models (e.g. `ollama/*`).
- **Faster, leaner loop** — the reads of one step run in parallel; a long output is kept in
  full and read in parts with `read_output` instead of being cut; tools are offered only
  when the workspace has what they work on.
- **The chat** — tool results come with views: charts, log lines, search results, the page
  read, HTTP status, end-of-life tables and vulnerabilities, with the text the agent got one
  click away.

### Workbench

- **Domains and DNS** — **Connectors → DNS & CDN** connects a **Cloudflare** or **ArvanCloud**
  account with an API token (checked against the provider, stored in the vault; an API URL
  and a proxy under *Advanced* for networks where the provider is not reachable directly).
  A new **Domains** page per workspace: add a zone by picking it from the account (a `Domain`
  resource that holds only the zone and, optionally, the connector), see its status, plan,
  name servers (and whether the registrar still points elsewhere), and its records in one
  shape whatever the provider — type, name relative to the zone, content, TTL, priority,
  proxied through the CDN, comment — with filters, an editor with hints per type, and
  deletion that asks (the full name must be typed on a protected environment). ArvanCloud's
  balanced A records and lowercase types, Cloudflare's SRV/CAA data and automatic TTL are
  handled. Every record change is in the activity journal — see [docs/dns.md](docs/dns.md).
- **TLS certificates** — a new **Certificates** page and `Certificate` resource: domains
  (wildcards included), the CA (Let's Encrypt, its staging, Buypass, or any ACME directory),
  contact email, key type, when to renew. *Issue* runs the dns-01 challenge through the DNS
  connectors (TXT records created, checked on the zone's name servers, removed afterwards)
  with a live log, and stores the chain and key in the vault (`vault://<ws>/cert-<name>`,
  with readable expiry and fingerprint fields). The page shows what is valid, due or expired
  and why; *Deploy* writes the files to a host over SFTP (key 0600; nginx, Apache and HAProxy
  layouts) and can reload the service; *Renew automatically* renews due certificates while
  opsdeck runs unlocked. All audited — see [docs/certificates.md](docs/certificates.md).
- **One-time VPN codes by SMS or email** — FortiGate VPNs (OpenConnect or openfortivpn)
  that send a code for every login now connect: opsdeck logs in itself and, when the gateway
  asks for the code, shows a prompt on any page (and on the VPN page) with the gateway's
  message; Persian digits are fine. A TOTP secret on the login answers it by itself, and so
  can your phone: forward the gateway's SMS to an ntfy topic (App settings → One-time VPN
  codes, with a test) or let a local command print the code. A tunnel that drops connects
  again with the same session, without a new code, while the gateway keeps it. The agent
  asks you for the code instead of failing. Untrusted FortiGate certificates now show the
  pin to set before anything else runs.
- **AnyConnect groups and second factors** — Cisco ASA/FTD gateways (and the other
  openconnect gateways) that ask for a GROUP or a code after the password now connect,
  also those with the old `/+webvpn+/` login: opsdeck answers openconnect's questions itself.
  The group comes from the profile, or you pick it from the gateway's list in the same prompt
  as codes; a second password or challenge (*Answer:*, *Response:*) gets the login's TOTP
  code, or the code you enter or forward from your phone, and is asked for again when wrong.
  The TOTP secret is no longer on openconnect's command line (nor in the VPN log).

## [0.2.0] — 2026-10-24

Databases in the workbench and for the agent, workspaces you can move to another machine
as one encrypted file, and far fewer approval prompts for read-only commands.

### Workbench

- **Databases** — a new page for the PostgreSQL, MySQL, MariaDB, MongoDB and Redis databases
  of a workspace, reached through its VPNs and jump hosts or an SSH tunnel to the database's
  host, with the login from the vault: the databases on the server, tables and views,
  collections or keys with estimated sizes, their structure (columns and indexes, fields
  inferred from sampled documents, a key's type, TTL and memory), and an editor for SQL,
  mongosh-style queries or redis-cli commands (highlighting, completion, Ctrl/⌘-Enter,
  history). Reads cannot change data (a read-only transaction for SQL; only read operations
  and commands for MongoDB and Redis); a script that is not a read is shown with its risk for
  confirmation (destructive ones on a protected environment ask for the database's name),
  runs as one transaction where the engine has one, and is recorded in the activity journal.
- **Results grid** — virtualized rows, resizable and sortable columns, a row filter, wrapped
  or single-line cells and a JSON view. Double-click a cell (or press Enter) for the whole
  value — up to 64K characters, JSON indented, with search — or open the whole row; copy as
  tab-separated, CSV or JSON, or download a CSV or JSON file.
- **Export and import a workspace** — workspace settings export the workspace (hosts and
  resources, docs, skills, scripts, Ansible projects) and the items of its vault scope as one
  file encrypted with a password you choose; *New / import workspace → Import export file*
  opens it on another machine and stores the secrets in that vault under its own master
  password. Agent sessions, reports, artifacts and Git working copies stay behind.

### Agent

- **`database` tool** — the agent queries workspace databases with the vault login instead
  of running psql, mysql, mongosh or redis-cli with passwords on a host: databases, tables
  (collections, keys), describe, query. Reads need no approval; changes go to the approval
  card with their script.
- **Fewer approvals for reads on servers.** The command classifier knows many more read-only
  commands and forms (shell builtins such as `set -e` and `read`, `awk` conditions, `curl -o
  /dev/null`, `dpkg -l`, storage, firewall and certificate status tools, cloud CLIs' `list` and
  `describe`), classifies `docker exec`, `docker compose exec`, `kubectl exec` and `find -exec`
  by the command they run, and evaluates loop variables with their literal values. Unknown
  values are tried with hostile ones, so a read stays a read only if it is one whatever they
  are. In a set of 80 everyday read commands, 47 used to ask for approval; none do now.
- **Permission rules match each command of a script.** An `allow` rule for `exec` covers a
  script only when every command in it that is not a read matches, so `systemctl status*` no
  longer allows `systemctl status x; rm -rf /`. `ask` and `deny` rules apply when any command
  matches.
- **Model lists from the CLI** — Settings asks each local agent which models your login can
  use (Claude Code, Codex, Gemini CLI, opencode and other ACP agents) and shows them with
  their names and descriptions to tick; API providers list their models from the API
  (Anthropic, OpenAI, OpenRouter, Ollama, LM Studio…). The model picker shows these names,
  grouped by provider.
- ACP agents (opencode, Qwen Code, Copilot CLI…) now run with the chosen model; before,
  only Gemini CLI honoured it.

## [0.1.0] — 2026-10-23

The first release: a local workbench and AI agent harness for infrastructure, as a
desktop app for Windows, macOS and Linux and as a CLI that serves the same UI to your
browser.

### Workbench

- **Workspaces** per project — hosts, groups, VPN profiles, jump hosts, web panels, Git
  repositories, databases, Kubernetes clusters, docs and runbooks as plain YAML and
  Markdown, with no secrets in them.
- **Vault** — local and encrypted (Argon2id → XChaCha20-Poly1305): SSH keys, logins with
  TOTP, API tokens, kubeconfigs, VPN configs, certificates.
- **VPNs** — WireGuard, Tailscale/Headscale, NetBird, OpenVPN, AnyConnect/ocserv,
  FortiGate, GlobalProtect and more, in userspace or system mode, with single sign-on.
- **SSH** terminals, remote files, host stats, live logs and port forwards — through VPNs
  and jump hosts automatically.
- **Docker** (containers, Compose, Swarm, volumes), **Kubernetes** (every resource type,
  logs, exec, apply with diff, rollouts, Helm) and **Ansible** (editor with visual views,
  Ansible Vault, runs with live logs).
- **Git repositories** with GitHub/GitLab connectors and merge requests, a **topology**
  map, a **script** library and 20 built-in **skills**.

### Agent

- Works with Anthropic, OpenAI-compatible APIs, OpenRouter, Ollama and LM Studio, or a
  local agent CLI you are signed in to (Claude Code, Codex, Gemini CLI, ACP agents).
- Every tool call classified and approved by mode (Plan / Ask / Auto / Full), secrets
  redacted from everything the model sees, a hash-chained audit journal.

### App

- Desktop app with installers for each system; the sidebar groups sections and opens
  each in its own tab.
- Updates from inside the app: it checks GitHub releases, verifies the download against
  the release checksums, installs it and restarts.
