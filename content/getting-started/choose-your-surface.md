---
description: TUI, desktop app, mobile relay, browser extension, exec mode, or the Python SDK — which surface to pick, and when.
section: get-started
order: 4
---

# Choose your surface

One runtime, same sessions, several ways in. You can add another surface at
any time — the terminal, the desktop app, and the mobile relay all drive the
same sessions and read the same `~/.local-operator/` configuration.

| Surface | You drive it from | Install | Choose it when |
| --- | --- | --- | --- |
| [Terminal (TUI)](/tui/quickstart) | Any terminal | `pip install local-operator` | You live in a terminal, or you want scriptable, keyboard-first control |
| Desktop app | macOS / Windows / Linux | [Downloads](https://local-operator.com/download) or `npx local-operator-ui` | You want the browser pane, file canvas, schedule pages, and a window to watch |
| Mobile relay | Your phone | `lop mobile install` | You want to check on, steer, or start sessions from the sofa |
| Browser extension | Your browser | `lop browser install` | You want the agent to drive the browser you already use, with the pages visible |
| Exec mode | Scripts, CI, cron | bundled with the runtime | You want one task, headless: `lop exec "..."`, `--json`, `--background` |
| Python SDK | Your own Python code | ships inside the `local-operator` package | You want to embed Local Operator in an application |

## A note on mixing

The surfaces are not separate products with separate state:

- Sessions started in the terminal register with the local daemon, so the
  phone relay can watch and steer them (see [Mobile relay](/surfaces/mobile-relay)).
- The desktop app drives the same sessions, teams, schedules and
  configuration the TUI reads.
- `lop exec` runs one task headless and exits — ideal for scripts, and the
  same runtime underneath.
- Agents inside a session work with tools, not the shell: the `sessions` tool
  lists, inspects, spawns, resumes and stops other sessions, and a spawned run
  is a listed workstream by default. The CLI forms (`lop sessions`,
  `lop exec --workstream`) stay the human path — and the fallback where the
  tool is absent.

## Languages across surfaces

On your computer, the terminal, desktop app, mobile relay pages and connected
native mobile app share **one backend `language` setting** in
`~/.local-operator/config.yml` (`auto` by default). Local Operator recognizes
12 languages — Arabic (`ar`) and Urdu (`ur`) are right-to-left, and the other
ten are left-to-right — and each language activates in a release once its
independent translation audit passes and it joins that release's shipped set
(unshipped candidates fall back to English). Each surface presents that
shared setting a little differently:

- [Terminal (TUI)](/tui/quickstart#language-and-locale) — `/language` (alias
  `/lang`), `/settings`, `LOP_LANG` or `config.yml`. Keeps an LTR layout with
  best-effort bidi isolation; Arabic and Urdu need a terminal with bidi
  reordering and Arabic shaping.
- [Desktop app](/surfaces/desktop#interface-language) — the **Interface
  language** row in Settings writes the same backend value and mirrors the
  full app layout for Arabic and Urdu.
- [Mobile relay](/surfaces/mobile-relay#phone-language-and-rtl) — the login
  page uses the daemon's resolved language; after connecting, the backend's
  language is authoritative (`/language` works in the phone slash sheet) with
  full web RTL mirroring.
- [Mobile app](/surfaces/mobile-app#language) — receives the relay's resolved
  language live over the relay's config stream, mirrors for Arabic and Urdu,
  and follows the languages enabled in the build.

The public website at [local-operator.com](https://local-operator.com) is
**independent of app `config.yml`**: all 12 languages are available there now
through URL prefixes. English is unprefixed (`/`) and the non-English prefixes
are `/fr`, `/es`, `/zh-cn`, `/ru`, `/vi`, `/ur`, `/hi`, `/ar`, `/ko`, `/pt` and
`/uk`. URL segments are lowercase, while `<html lang>` carries the canonical
tag (Chinese pages use `lang="zh-CN"`, and RTL pages add `dir="rtl"`). On a
first visit to an unprefixed page the site checks your ordered browser
language preferences (`navigator.languages`); choosing a language in its
language switcher saves `lo-locale` in browser `localStorage` and suppresses
further automatic redirects.

{% cards %}
{% card title="Quickstart" href="/getting-started/quickstart" icon="rocket" %}
Already know what you want? Sign in and run a first task.
{% /card %}
{% card title="Install & first run" href="/getting-started/install" icon="download" %}
The full install matrix, verified.
{% /card %}
{% /cards %}
