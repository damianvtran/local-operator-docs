---
description: Short answers to the questions people ask first — privacy, accounts, models, cost, offline use, platforms and updates.
section: about
order: 2
---

# FAQ

Short answers to the questions that come up first. Each one links into the
guide that goes deeper.

## Does my data leave my machine?

Commands run on your computer. A cloud model receives the parts of your task
it needs, and tools such as web search can send requests outside your machine.
Dictation sends audio to a speech service even if your chat model runs locally.
For Radient batch dictation, the full recording goes to ElevenLabs before any
speaker filtering, so nearby voices can be included.

## Does Local Operator save a voiceprint?

Only if you explicitly enroll in **My voice only**. Installation, ordinary
dictation and **First speaker** don’t create a saved voiceprint. [Voice Lock](/capabilities/voice-lock)
explains how to opt in, turn filtering off or delete your profile.

## Do I need a cloud account to use it?

No. You can run a local model or connect your own model provider. Some features
need a Radient account, including publishing to the [Agent Hub](/capabilities/agent-hub)
and enrolling in My voice only.

## Can a voice command give an agent access to my Mac?

No. You grant [Local Operator Computer](/capabilities/computer-use) access in
macOS settings. Voice Lock filters dictation; it doesn’t authenticate you.

## Which models can I use?

- **Subscriptions you may already pay for** — Claude, ChatGPT, Kimi, Grok,
  Z.AI, Qwen — signed in through the browser; multiple accounts per provider
  can pool and rotate.
- **API keys** — Gemini, DeepSeek, Mistral, OpenRouter, Radient, plus
  standard environment variables.
- **Local servers** — LM Studio, Ollama, vLLM, llama.cpp, and any
  OpenAI-compatible URL.

Switch provider or model mid-conversation from the model picker.

## What does it cost?

Local Operator itself is free and source-available under the MIT + No Capture
License (MITNC-1.1). Model use is billed by whichever provider you signed in
to — your existing subscription, or your API usage — and local models cost
nothing beyond your hardware.

## Does it work offline?

With a local model, yes: sessions, files, commands and the interface all
work without a network. Cloud models, speech services, web search and `web_fetch` need
connectivity.

## Is my code sent anywhere?

Only when a cloud model needs to see it. The agent reads and edits files on
your machine, and when a piece of content is part of the conversation it
travels to your provider the way any prompt would. Approvals gate the
actions, and every tool call leaves a receipt — so it is visible what was
read and when. A local model processes its prompts on your machine.

## Which platforms does it run on?

The terminal runtime runs anywhere Python 3.12 or newer runs — macOS, Linux
and Windows. The desktop app ships for macOS, Windows and Linux. Scheduled
wakes are supervised by launchd on macOS, a systemd user service on Linux,
or a Task Scheduler task on Windows.

## How do updates work?

`lop update` — or `/update` inside the TUI — upgrades from PyPI. The desktop
app updates itself from GitHub Releases. Running work is not disturbed: new
code is adopted only once everything is idle. The full matrix is in
[Updating Local Operator](/getting-started/updating).

## Do sessions survive closing the terminal?

Yes. Transcripts persist on disk, and `/resume` brings any conversation back
with its history. Work that has been scheduled keeps going too — wakes fire
with every interface closed, handled by the wake supervisor.

## Can I use it on more than one computer?

Yes. Install on each machine and pair them with the
[Agent Mesh](/capabilities/agent-mesh): sessions on one become reachable
from the other, and a conversation can be handed over — or brought home —
with its transcript.

## Is this only for software work?

No. Code is one use, and a good one — but the same agent does research, file
organization, data cleanup, spreadsheet work and scheduled checks. If you can
describe it to a capable assistant at your computer, it is fair game.

## Can it run things on a schedule while I'm away?

Yes. A session can schedule its own future turns (wakes), and the wake
supervisor starts a runtime when one comes due — even with the terminal
long closed. Missed occurrences are skipped, not replayed, and approvals
still apply unless you opt into unattended execution. Aida, the built-in
chief of staff, is a daily check-in built on the same mechanism — see
[Always-on & proactive agents](/capabilities/always-on).

## How do I stop something it is doing?

In the TUI, `esc` stops the agent without ending the session. At an
approval, **Deny** refuses that action and the turn continues. For proactive
output, `/aida pause` holds her check-ins; `aida.enabled=false` (or
`LOCAL_OPERATOR_NO_AIDA=1`) switches her off entirely.

## What languages does Local Operator support?

Local Operator recognizes 12 interface languages:

- **Left-to-right (10):** English (`en`), Français — French (`fr`), Español —
  Spanish (`es`), 简体中文 — Chinese (Simplified) (`zh-CN`), Русский — Russian
  (`ru`), Tiếng Việt — Vietnamese (`vi`), हिन्दी — Hindi (`hi`), 한국어 — Korean
  (`ko`), Português — Portuguese (`pt`) and Українська — Ukrainian (`uk`).
- **Right-to-left (2):** اردو — Urdu (`ur`) and العربية — Arabic (`ar`). Only
  `ar` and `ur` are RTL.

The terminal, desktop app, relay web pages and native mobile app share one
backend `language` setting (`auto` by default in `~/.local-operator/config.yml`).
Change it with `/language <tag>` (for example `/language fr` or `/language auto`;
bare `/language` or its alias `/lang` shows the active language), from
`/settings` in the TUI, or from **Interface language** in the desktop app's
Settings. A language activates once its audited translations are enabled in
that release's shipped set; a recognized but not-yet-shipped locale renders
English for now.

Desktop, relay web and mobile interfaces mirror right-to-left for Arabic and
Urdu. The TUI keeps a left-to-right layout with best-effort bidi isolation and
needs a terminal emulator with bidi reordering and Arabic shaping. The full
table, resolution order and terminal details are in
[Language and locale](/tui/quickstart#language-and-locale).

The public [Local Operator website](https://local-operator.com) is available
in all 12 languages independently of your app's `language` setting: English
is unprefixed (`/`) and the others use URL prefixes such as `/fr`, `/zh-cn`
and `/ar`.

{% cards %}
{% card title="Why Local Operator" href="/about/why" icon="sparkles" %}
The longer argument — and when a different tool is the better fit.
{% /card %}
{% card title="What is Local Operator?" href="/getting-started/what-is-local-operator" icon="home" %}
The overview, the surfaces, and what it is not.
{% /card %}
{% /cards %}
