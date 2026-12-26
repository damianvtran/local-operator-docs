---
description: Install the desktop app, sign in, and learn the window — chat with the Overview card and Right Canvas, tool trace, projects, schedules, themes, and Agent hub.
section: surfaces
order: 2
---

# Desktop app

The desktop app is the same runtime in a full window: chat with a top-right
Overview card and seamless docked Right Canvas, a projects board, schedules, a
browser the agent can share, and the Agent hub. It ships its own backend, so a
separate `lop` install is optional — it uses one when it finds it.

## Install

Pre-built apps are available for macOS (`.dmg`), Windows (`.exe`) and Linux
(`.deb`, `.rpm`, `.AppImage`):

- [Downloads page](https://local-operator.com/download) — pick your platform
- [GitHub Releases](https://github.com/damianvtran/local-operator-ui/releases/latest) — the same installers, plus release notes

To run it from a terminal instead (Node.js 22.13.1 or newer):

```bash
npx local-operator-ui              # download and run in one command
npm install -g local-operator-ui   # or install it globally
```

## First run

The first launch walks you through signing in to a provider. OAuth providers
open the browser and use your existing subscription; API-key providers take a
pasted key; and you can connect a Radient account for Radient Automatic,
which picks a model for each step and saves a Pass on your machine.

Then the window opens on an empty chat. A calm left sidebar holds your
navigation, agents, teams, and conversations — with sidebar collapse,
back/forward history, and Search (⌘K) along its top edge:

- **New chat** (⌘N) and **Aida** — start fresh, or open the built-in chief of staff
- **Notifications** and **Library** — run alerts and saved outputs
- **Projects** and **Agents** — durable workstreams and reusable agents
- **Browser** — a browser in the app the agent can drive
- **More** — expands to **Schedules**, **Agent hub**, and **Mesh** (paired devices)

{% figure src="/shots/ui/app-shell-chat-light.webp" alt="Local Operator desktop window with a calm left sidebar, a minimal top header showing the Reconcile the March invoices chat title, the conversation and inset composer in the center, and a compact top-right Overview card listing subagents, pull requests, wakes, and files." caption="Local Operator v0.70.2 with an active conversation and the top-right Overview card." /%}

## Chat, Overview, and Right Canvas

A minimal top header shows just the conversation title on the left and toggles
for the Overview card and Right Canvas on the right, keeping the transcript
uncluttered.

In the top-right corner of the conversation, the compact **Overview** card
keeps live session activity visible without taking over the window:

- Quick-launch rows open **Browser**, **Console**, **Files**, and **Review**
  inside the docked **Right Canvas**, with count badges and attention dots.
- Collapsible sections track linked **Projects**, single-line **Subagents**
  (hover any row for a card with full status and details), **Pull requests**,
  **Monitors**, **Wakes**, **Files**, and **MCP servers**.

When you open a tool surface, it docks seamlessly into the **Right Canvas**
beside the chat, with outer-bar pill tabs to switch cleanly between open
surfaces.

You stay in control of the pace:

- Approvals surface as cards in the transcript — the exact command first,
  then Approve or Deny.
- Questions from the agent appear in a compact **Ask** stepper directly above
  the composer, so you answer right where you type without losing your place.
- Type while the agent works and your message lands as steering, at the next
  step.
- The composer's pickers switch the model and the reasoning effort without
  leaving the conversation.

## Dictate a request or use a Mac app

Choose **Start recording** in the composer, say your request, then choose
**Insert transcript** to review it before sending. [Voice Lock](/capabilities/voice-lock)
can filter other speakers out of the text. Enrolling your voice is optional.

For a task in a native app, such as checking the time of a Calendar event,
[set up Local Operator Computer](/capabilities/computer-use) separately. It
uses Mac permissions whether you type or dictate the request.

## The tool trace

Every tool call leaves a row in the transcript — no invisible action. Rows
expand inline to the full command and its output, risky calls pause at an
approval card, and questions from the agent surface in the Ask stepper above
the composer.

{% figure src="/shots/ui/chat-trace-light.webp" alt="A working session in Local Operator showing a collapsed file read row and an expanded Python command row with its output inside the transcript, beside the calm left sidebar and top-right Overview card." caption="A working session: tool rows expand inline to show the exact command and its output." /%}

## Projects and schedules

**Projects** gather related sessions into a durable workstream, so work that
spans days or several conversations keeps its shape. Switch between **List**,
**Board**, and **Timeline** views to see each project's stage, due date,
milestone progress, and live sessions at a glance.

{% figure src="/shots/ui/projects-board-light.webp" alt="The Projects board with List, Board, and Timeline views and Planning, Active, QA, Validation, and Done columns, each holding project cards with due dates, milestone counts, and live session indicators." caption="The Projects board: Planning, Active, QA, Validation, and Done columns." /%}

**Schedules** is the desktop view of wakes — future turns a session has armed
for itself. Each row shows the next run, the cadence, and how many times it
has fired. (How wakes behave is covered in
[Workflow automations](/capabilities/workflow-automations).)

{% figure src="/shots/ui/schedules-light.webp" alt="The schedules page listing scheduled tasks, each with its next run time, cadence and run count." caption="Schedules: the next run, the cadence, and how often each task has fired." /%}

## Themes and translucent window

Settings → **Appearance** has 59 built-in themes — grouped dark and light, from
the brand's Local Operator Dark (the default) to Dracula, Gruvbox, Catppuccin,
Tokyo Night and more — plus **Customize** and **Import theme** for your own
palettes. On supported macOS systems, you can also opt into **Translucent window**
(off by default; Windows support is pending verification), which clamps
translucency so text stays readable on every theme. Pick a setup and the app
remembers it across restarts.

{% figure src="/shots/ui/appearance-light.webp" alt="The Appearance settings page with Customize and Import theme buttons above theme preview swatches grouped by palette." caption="Appearance: 59 built-in themes as preview swatches, plus theme customization and opt-in Translucent window on macOS." /%}

## The Agent hub inside the app

The **Agent hub** page browses Radient's public registry and your
organization's shared agents and teams without leaving the app: categories on
the left, Agents and Teams tabs plus scope toggle on top, and cards with
descriptions, tags, download counts, and a **Get** button that pulls the agent
into your setup. The same registry is reachable from the CLI — see
[Agent Hub](/capabilities/agent-hub).

{% figure src="/shots/ui/agent-hub-dark.webp" alt="The Agent hub page in the dark theme: Agents and Teams tabs, Public hub and organization scope toggle, categories on the left, and a grid of agent cards with tags, download counts, and Get buttons." caption="The Agent hub: categories on the left, public or organization-shared agents with Get buttons." /%}

## Updating

The app updates itself from GitHub Releases and checks on launch; a
notification offers the install when a new version is out. If you ever need
to install by hand, re-download from the
[downloads page](https://local-operator.com/download) — your sessions and
settings stay where they are. The runtime side (`lop update`) is covered in
[Updating Local Operator](/getting-started/updating).

## Interface language

The desktop app shares one `language` setting with the terminal and backend on
your computer. Changing it in the app writes the **same backend `language` key**
in `~/.local-operator/config.yml` — not a separate desktop-only override — so
the desktop app and a TUI running on the same machine follow the same choice.

- **Change it in Settings:** open **Settings** and choose **Interface language**
  (or run **Change interface language** from the command palette). Pick `auto`
  or one of the shipped languages — the choice saves immediately and applies
  live. It writes the backend setting; you can also switch from a terminal with
  `/language fr` (or `/language auto`) and the desktop app picks up the change
  from its config stream. Surfaces without live refresh pick it up on reconnect
  or restart.
- **What `auto` does:** `auto` (the default) resolves in order through
  `LOP_LANG` (when set), your operating system's language preferences, and
  finally English — unless `config.yml` pins an explicit tag, which beats
  `LOP_LANG`. `LOP_I18N=0` forces English. Supported locale tags normalize the
  same way everywhere (`fr-CA` to `fr`, `pt-BR` and `pt-PT` to `pt`, `zh` to
  `zh-CN`; Traditional Chinese `zh-Hant`/`zh-TW` does not map to Simplified).
- **Recognized vs shipped:** Settings offers `auto` plus the locales enabled in
  the connected release's shipped set. A recognized locale that has not
  shipped yet — and any key or namespace missing from an enabled locale —
  renders English source with English plural and formatting rules.

See [Language and locale](/tui/quickstart#language-and-locale) for the full
resolution chain and `config.yml` examples. The 12 recognized languages are
English (`en`), Français (`fr`), Español (`es`), 简体中文 (`zh-CN`), Русский
(`ru`), Tiếng Việt (`vi`), اردو (`ur`), हिन्दी (`hi`), العربية (`ar`), 한국어
(`ko`), Português (`pt`) and Українська (`uk`) — linked to their codes and
directions in that table.

**Direction and RTL mirroring.** The backend advertises the resolved language
(`language`) and its text direction (`language_direction` — `rtl` when the
resolved active language is `ar` or `ur`, `ltr` otherwise), and the app applies
the matching document `lang` and `dir`. For Arabic (`ar`, العربية) and Urdu
(`ur`, اردو) the desktop interface mirrors right-to-left — layout, panels and
directional icons — while keeping code, file paths, diffs and terminal output
in left-to-right islands. All ten other supported languages are left-to-right.

The public [Local Operator website](https://local-operator.com) is independent
of this setting: it serves all 12 languages through URL prefixes (`/` for
English, `/fr`, `/zh-cn`, `/ar` and so on). See
[Languages across surfaces](/getting-started/choose-your-surface#languages-across-surfaces).

{% cards %}
{% card title="Choose your surface" href="/getting-started/choose-your-surface" icon="compass" %}
When the desktop app is the right front end — and when the terminal is.
{% /card %}
{% card title="Connect your phone" href="/surfaces/mobile-relay" icon="smartphone" %}
Watch and steer the same sessions from your phone.
{% /card %}
{% /cards %}
