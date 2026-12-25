---
description: Launch, read, and drive the terminal UI — the transcript, the keys worth knowing, and the slash commands that matter.
section: surfaces
order: 1
---

# The terminal UI

`lop` opens a full-screen [Textual](https://textual.textualize.io/) app, not
a REPL. Everything the agent does shows up as a card or a one-line receipt:
tool cards expand to show the full command and output, and the status line
tracks the current step, token usage and cost.

## Launch

```bash
lop
```

That is the whole command. If no provider is configured, the welcome state
walks you through `/login`; a headless or piped run prints the exact
commands to configure hosting, model and a key instead.

{% figure src="/shots/tui/welcome.png" alt="The welcome screen: the local operator mark, the version and working directory, and a composer ready for a first prompt" caption="The launch state — the composer takes a first prompt; `/` opens the command picker." /%}

## The screen

- **Transcript** — streamed responses, expandable tool cards, and one-line
  receipts for every action.
- **Composer** — where you type. While the agent works, your message is
  delivered at the next step as steering.
- **Status line** — current step, token usage, and cost.
- **Approval prompts** — when a tool needs sign-off, the prompt shows the
  exact command before anything touches your system.

{% figure src="/shots/tui/approval.png" alt="An approval prompt showing the exact command about to run, with Allow, Deny and Allow all options" caption="An approval prompt — the exact command first, then allow once, deny, or allow for the session." /%}

## Keys worth knowing

| Key | Does |
| --- | --- |
| `esc` | Stop the agent without ending the session |
| `enter` / `space` | Expand or collapse a tool card |
| `ctrl+b` or `/sidebar` | Show or hide the conversation sidebar (`f9` focuses it) |
| `shift+tab` | Cycle reasoning effort |
| `f8` | Open an aside — a side question that never joins the conversation |
| `ctrl+l` | Clear the transcript (history is untouched) |
| `ctrl+t` / `ctrl+g` | Expand the todo list · cycle the subagent panel |
| `$` alone | Open the skill picker (`$research the payments rewrite` runs one) |

## Slash commands that matter

`/help` shows the full table in-app. The highlights:

- `/model` — switch model for this session; `/model default` saves the
  current one for new conversations.
- `/resume` — pick a past conversation and continue it.
- `/theme` — 20+ built-in themes, with live preview as you move.
- `/language` (alias `/lang`) — show or switch the interface language
  ([details](#language-and-locale)).
- `/usage` and `/context` — provider quota and spend; what is occupying the
  context window.
- `/approvals` — set whether tools ask first (`ask`/`auto`).
- `/update` — install the latest version from PyPI and relaunch.
- `/team`, `/skills`, `/mcp` — launch a saved team; list loaded skills; list
  MCP servers.

{% figure src="/shots/tui/command-picker.png" alt="The slash-command picker open in the composer, filtering a list of commands" caption="Type `/` to filter the command list — `/help` shows the full table in-app." /%}

## Sessions and resume

Transcripts persist — come back with `/resume` and pick from a list of
recent conversations with titles and ages. In a terminal multiplexer (tmux,
wezterm, cmux), `lop` also publishes a per-pane crash-restore binding, so a
killed terminal does not take the session with it.

Subagent and background-session transcripts are cleaned up automatically
after 48 hours of inactivity (configurable from 2 hours to 30 days in
Settings > Delegated work); your own conversations are never removed unless
you turn that on. A one-time notice tells you when this first happens.

{% figure src="/shots/tui/resume-picker.png" alt="The resume picker listing recent conversations with titles and ages" caption="`/resume` — recent conversations with titles and ages; type to filter." /%}

## Themes

`/theme` previews each registered theme live as you arrow through; the
chosen theme is stored as `tui.theme` in `~/.local-operator/config.yml`.

{% figure src="/shots/tui/themes-list.png" alt="The theme picker with the registered themes, descriptions and a live preview as the selection moves" caption="`/theme` — every registered theme, previewed live as you move." /%}

## Language and locale

Local Operator recognizes 12 interface languages. One backend setting,
`language`, chooses among them for the terminal, the desktop app and connected
clients.

| Code | Native name | English name | Direction |
| --- | --- | --- | --- |
| `en` | English | English | LTR |
| `fr` | Français | French | LTR |
| `es` | Español | Spanish | LTR |
| `zh-CN` | 简体中文 | Chinese (Simplified) | LTR |
| `ru` | Русский | Russian | LTR |
| `vi` | Tiếng Việt | Vietnamese | LTR |
| `ur` | اردو | Urdu | RTL |
| `hi` | हिन्दी | Hindi | LTR |
| `ar` | العربية | Arabic | RTL |
| `ko` | 한국어 | Korean | LTR |
| `pt` | Português | Portuguese | LTR |
| `uk` | Українська | Ukrainian | LTR |

Only `ar` (Modern Standard Arabic) and `ur` (Urdu) are right-to-left (RTL).
Formatted numbers and dates follow each locale's formatter rules and use
Latin digits (`0-9`), including on RTL locales.

### Changing the language

The setting is stored under the top-level `language` key in `config.yml`
(`~/.local-operator/config.yml` by default on every platform, or under
`LOCAL_OPERATOR_CONFIG_DIR` when that override is set). Its default value is
`auto`. Four ways to set it:

1. **`/settings` in the TUI.** Open `/settings` and choose **Language** (in the
   Appearance group). The picker offers `auto` plus the shipped locales; on RTL
   locales the row's description notes `Terminal: best effort; requires bidi and
   Arabic shaping`.
2. **The `/language` slash command** (alias `/lang`). Bare `/language` reports
   the active resolved tag and its native name — for example
   `language: fr (Français)` — and hints at `/language <value>` and pressing
   `space` to browse choices. `/language <value>` saves `auto` or a shipped tag
   and applies it to the running TUI at once:

   ```bash
   # Typed at the TUI composer prompt (/lang works the same way):
   /language fr
   /language zh-CN
   /language ur
   /language auto
   ```

   Values are checked against `auto` plus the shipped locales: a tag that is
   unrecognized — or recognized but not yet shipped in your build — is refused
   and leaves your setting unchanged. The TUI refusal notice reads
   `unknown language <value> — press space to list values`: it points you to
   press `space` to browse the accepted values in the picker rather than
   printing that list inline. (The phone slash sheet has no picker, so its
   refusal prints the inline list instead: `unknown language <value> — available:
   …`.) The success receipt prints in the new language. `ar`, `ko`, `pt` and
   `uk` become selectable in `/language` once enabled in `shipped.json`.

3. **`config.yml` directly.** Set the top-level key to `auto` or a language tag
   and save:

   ```yaml
   # ~/.local-operator/config.yml
   language: fr
   ```

   Use `language: auto` to return to automatic resolution. Running TUI and
   server processes pick up external edits through the config watcher where
   subscribed, and a running TUI repaints on external config changes. Surfaces
   without live refresh pick up changes on reconnect or restart. Existing
   conversations are not rewritten.

4. **`LOP_LANG` for one shell or launch.** When `language` in `config.yml` is
   `auto` (or unset/unrecognized), `LOP_LANG` overrides OS detection for that
   process:

   ```bash
   LOP_LANG=fr lop
   LOP_LANG=zh-CN lop
   ```

   An explicit `language: <tag>` in `config.yml` beats `LOP_LANG`. On the phone
   slash sheet `/language` works too, listing the accepted values when bare
   because the sheet has no argument picker — see
   [Mobile relay](/surfaces/mobile-relay#phone-language-and-rtl).

### Resolution order

With `LOP_I18N=0` unset, Local Operator walks this chain and stops at the first
value that normalizes to a recognized language tag:

1. **Explicit `language` in `config.yml`** — any value other than `auto` that
   normalizes to a supported tag (`auto` and unrecognized strings fall through).
2. **`LOP_LANG`** — normalized the same way when set.
3. **OS language**, probed per platform:
   - **macOS:** the `AppleLanguages` preference list — the first supported entry
     wins, so `de-DE` followed by `fr-FR` resolves to `fr`.
   - **Linux and POSIX:** `LC_ALL`, then `LC_MESSAGES`, then `LANG`, then the
     colon-separated `LANGUAGE` list. An unsupported value (such as
     `LANG=de_DE`) falls through to the next variable rather than stopping.
   - **Windows:** the user's preferred UI/display language.
4. **`en` (English)** — when nothing above produces a supported tag.

**Tag normalization.** Tags replace `_` with `-`, drop `.encoding` and
`@modifier` suffixes (`en_US.UTF-8` becomes `en`), and case-normalize the
language subtag:

- Region tags fold to the canonical code: `fr-CA` to `fr`, `es-MX` to `es`,
  `ar-EG` to `ar`, `ko-KR` to `ko`, `uk-UA` to `uk`. Both `pt-BR` and `pt-PT`
  normalize to `pt` (Brazilian Portuguese is the reference standard).
- `zh`, `zh-Hans` and `zh_CN` normalize to `zh-CN`. Traditional Chinese
  (`zh-Hant`, `zh-TW`) does **not** map to Simplified Chinese: it fails
  normalization and falls through to the next preference (ultimately `en`).

**Kill switch.** `LOP_I18N=0` in the environment forces English (`en`),
overriding `config.yml`, `LOP_LANG` and OS settings without editing any file.

### Recognized vs shipped languages

Recognition and shipment are separate on purpose:

- **`SUPPORTED_LOCALES`** (the 12 codes in the table, mirrored by the core
  language manifest `i18n/languages.json`) is the *recognition vocabulary* —
  what tags normalize to.
- **`data/shipped.json`** in a release is its *shipped set*: the locales whose
  catalogues passed independent translation audit. Both the `/settings` and
  `/language` value lists (`auto` plus shipped locales) and the copy that
  `resolve_language()` renders come from this shipped set.

Two English fallback rules follow from that filter:

- A resolved candidate that is supported but **not yet shipped** in that build
  renders **English** for that session — English source strings **and** English
  plural and number-formatting rules, never the candidate's plural rules
  applied to English text. It lands on English directly rather than falling
  through to your next OS preference.
- Inside an enabled locale, an individual missing key or namespace that locale
  does not carry also falls back to English source with English formatting and
  plural rules.

`ar`, `ko`, `pt` and `uk` are rolling out as their independent translation
audits complete; a locale appears in `/settings` and activates once enabled in
that release's shipped set. On the public website all 12 languages are
available now.

### Right-to-left text in the terminal

The TUI keeps an **LTR layout**. When it paints localized strings whose source
locale is RTL (`ar` or `ur`), it adds **best-effort bidi isolation** at paint
time rather than mirroring panels:

- Each RTL display line is wrapped in `RLI` and `PDI` (right-to-left isolate and
  pop directional isolate), so its sentence runs right-to-left.
- Technical spans inside the line — slash commands such as `/update`, file
  paths, model IDs and version strings — are wrapped in `LRI` and `PDI`
  (left-to-right isolate and pop directional isolate) after formatting, so a
  command or path stays in its own left-to-right island instead of being
  reordered against the surrounding RTL words.

These isolates are zero-width paint-time characters only: stored messages,
catalogues and wire payloads stay clean, and clipboard copy strips the
isolates.

**Terminal requirements.** Rich and Textual do not perform bidi reordering or
Arabic-script shaping themselves — your terminal emulator does. Arabic and
Urdu display therefore requires a terminal emulator with bidi reordering and
Arabic-script shaping enabled (for example iTerm2 3.7 or later with its
right-to-left script support enabled). On terminals without those capabilities
RTL text can appear unordered or unshaped; that is why the RTL choices in
`/settings` carry the best-effort note. Hebrew is not among the 12 supported
locales.

**Surfaces painted as English source.** Settings-registry copy — labels, help
text, section titles and declared choice descriptions — along with
command-palette labels and session or agent names paint as English source
rather than receiving RTL isolate projection. Those registries and names do
not carry per-value source-locale provenance, and English fallback must stay
byte-identical. Localized catalogue strings on the status, transcript, welcome
and command-palette surfaces are projected through the bidi-aware paint
resolver instead.

{% cards %}
{% card title="Exec mode" href="/build/exec-mode" icon="terminal-square" %}
The same tasks headless — one command, scriptable output, background jobs.
{% /card %}
{% card title="Connect your phone" href="/surfaces/mobile-relay" icon="smartphone" %}
Watch and steer this session from your phone.
{% /card %}
{% /cards %}
