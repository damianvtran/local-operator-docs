---
description: The source-available native iOS and Android client for Local Operator — follow, steer and approve your computer's sessions from a phone.
section: surfaces
order: 4
---

# Mobile app

**Local Operator Mobile** is the source-available, native iOS and Android
client for the [mobile relay](/surfaces/mobile-relay): the sessions running on
your computer, in your pocket. Follow a session as it works, steer it or stop
it, answer the approvals and questions it raises, start new work, and move a
session between your machines — reached through a Radient personal tunnel, or
any tunnel or URL you run yourself plus the relay password.

{% callout type="note" %}
**Check your version.** The phone microphone instructions below apply to
[Mobile 0.2.6](https://github.com/damianvtran/local-operator-mobile/tree/v0.2.6)
or later paired with Local Operator 0.126.5 or later.
{% /callout %}

{% figure src="/shots/mobile-app/welcome-light.png" alt="The app's first-launch screen: 'Your agent runs on your computer.' above a Sign in with Radient button, with Set up your own tunnel beneath it." caption="First launch: sign in with Radient, or set up your own tunnel." /%}

The captures on this page come from the app's own fixture corpus — every frame is the app driven against its mock relay — the conversations, session names and model labels in them are placeholders, not anyone's real sessions.

## Getting connected

The computer side is the mobile relay that ships with Local Operator
(`lop mobile`) — a supervised daemon that only listens on the loopback
interface.

{% steps %}
{% step title="On your computer" %}
Install the relay:

```bash
lop mobile install    # a supervised service: launchd, systemd --user, or Task Scheduler
```

Then give the phone a way to reach it:

- **A Radient personal tunnel (recommended).** `lop login radient` once, then
  `lop tunnel setup --json` for a read-only plan, and `lop tunnel setup apply
  --credential-id <id>` when it tells you to. The tunnel carries the
  authentication, so there is no relay password to copy. The
  [mobile relay guide](/surfaces/mobile-relay) walks through it.
- **Any tunnel or URL you run yourself.** Put it in front of the relay's
  loopback port and set the relay password with `lop mobile password`.
{% /step %}
{% step title="On your phone" %}
No store build exists yet. Today the app runs from its repository — build it
(`pnpm install`, then `pnpm ios`, `pnpm android` or `pnpm dev:web`), or
sideload the debug APK that CI uploads.
{% /step %}
{% step title="Sign in" %}
**Sign in with Radient** — the app finds your personal tunnels for you; the
tunnel handles authentication, so there is no relay password. Or **Use an
address and password** — point it at any tunnel or URL you run yourself.
{% /step %}
{% /steps %}

{% figure src="/shots/mobile-app/sign-in-light.png" alt="The app's Sign in screen: 'Your browser finishes the sign-in, so the app never sees your password', a Sign in with Radient button, and Use an address and password beneath it." caption="Sign in: the browser finishes the hand-off, so the app never sees your password." /%}

A tunnel that refuses, an expired login and a computer that is asleep each get
their own explanation and a remedy. The
[mobile relay guide](/surfaces/mobile-relay) covers the computer side.

## Sessions

The app opens on a **new chat**: pick the folder on your computer where it will
run, pick the model, and type the first message. The sessions panel sits behind
it — every conversation on the connected computer, each row carrying its
folder, its model and its state: running, waiting on you, or ended.

- **Search** filters the list, and searches past sessions by their contents.
  Open one from **Past sessions** and resume it.
- **Remote sessions.** With more than one computer, sessions from your other
  machines sit in the same list as first-class rows; a row you cannot reach
  names the device and says why.
- **Move a session.** Send a session to another computer, recall it back, or
  copy it. The receipt arrives phase by phase, and a refusal is the relay's own
  sentence, never an invented one.

{% figure src="/shots/mobile-app/session-list-light.png" alt="The sessions panel: the connected computer's address above a list of conversations, each row with its folder, model and a state marker — an agent count, an approval dot, or nothing — and a New session button with Past and Computers along the bottom." caption="The sessions panel: the conversations on your computer, each with its folder, model and state." /%}

## The session view

Open a session and the transcript streams in as it works: messages and
markdown, code blocks, diffs and tables, tool calls with their durations, and
images the agent produced. Two aids ride along:

- **The checkpoint rail** — a column of marks down the right edge of the
  transcript, one per user turn and per completed agent turn, read from the
  whole conversation rather than the window the phone has loaded.
- **Find** — the desktop's in-conversation search, over the transcript the
  phone holds: the sheet browses the hits, the bar steps through them.

The session's to-do list and its subagents sit in strips above the composer,
each opening into detail, and the composer is one control that never moves:
send, steer a running turn, or stop it. Beside it are the session's model and
reasoning effort; a leading `/` opens the session's own commands; and a photo
or screenshot can go into the conversation. Approvals and questions arrive in
the transcript where they were asked, and are answered there.

{% figure src="/shots/mobile-app/session-view-light.png" alt="A session in progress: a header with context use and a running-tasks count, a transcript with a diff, markdown tables and a running tool row, the to-do strip and a subagent strip, and the composer with its model and effort chips." caption="A session at work: the transcript with a diff, tables and a running tool row, the to-do and subagent strips, and the composer with its model and effort chips." /%}

{% figure src="/shots/mobile-app/session-view-dark.png" alt="The same session view in the dark theme." caption="The same transcript in the dark palette." /%}

You stay in control of the pace: approvals surface as cards in the transcript —
the command first, then Approve, Deny, or always allow for the session.

{% figure src="/shots/mobile-app/approval-light.png" alt="An approval card in a session's transcript — 'approval requested · bash', the command it wants to run, and Approve and Deny buttons above an 'Always allow bash in this session' checkbox." caption="An approval in the transcript: the command it wants to run, then Approve, Deny, or always allow for the session." /%}

## Add your phone’s microphone

First [set up My voice only](/capabilities/voice-lock#set-up-my-voice-only)
on the desktop. On the paired phone, go to **Settings → Voice Lock → Add this
phone’s mic**. Read the disclosure, choose **Start recording**, say the phrase
and tap **Stop & save**. The sample goes through your computer to Radient,
which adds an encrypted voiceprint to your existing profile. This step is
optional.

## Schedules and projects

Both live behind the sessions panel's own routes. **Schedules** gathers every
conversation that carries wakes and monitors into one screen — what is armed,
overdue, dormant or expired. Arming, editing and cancelling stay on the desktop
and the terminal. **Projects** shows each project's state and milestones, and
takes the writes you need away from the desk: create a project, add or complete
a milestone, delete behind a confirm.

## Where it differs from the desktop and the terminal

- **A remote control, by design.** Nothing runs on the phone: the sessions,
  files and tools are all on your computer, and the app drives the same
  sessions the desktop app and the terminal see. If you already use the relay's
  phone pages, this is that surface native — platform sign-in, and a layout
  built for a phone rather than adapted to one.
- **Some things stay desk-side.** Schedules are read on the phone; arming and
  editing live on the desktop and the terminal. And the checkpoint rail marks
  the conversation without jumping between marks yet.

## Language

The native app follows the connected relay's resolved language rather than a
separate phone-side language setting:

- **Live updates from the relay.** While connected, the app listens to the
  relay's `config` event stream, which carries the backend's resolved
  `language` tag (already resolved from `auto` and filtered to the relay's
  enabled locales). Each `config` frame updates the app's language store and
  refreshes its copy and text direction live — no app restart needed. If an
  older relay does not serve that stream, the app keeps its last good value or
  English source rather than retrying a missing route.
- **Follows the languages enabled in the build.** The app renders a language
  once it is enabled in both the relay's shipped set and the app's own bundled
  catalogues. When the relay's language is not bundled in that app build — or a
  specific string is missing from that locale's bundled strings — the app
  falls back to the **English source** string and formats plurals with English
  rules, never showing a raw message key.
- **Right-to-left for Arabic and Urdu.** When the active language resolves to
  Arabic (`ar`, العربية) or Urdu (`ur`, اردو), the app applies right-to-left
  layout direction live across its screens, with direction-aware back icons
  and left-to-right layout for commands, paths and code (set on the component
  at render time rather than by inserting bidi control characters into
  strings). Left-to-right languages follow their natural script direction.
- **Switching from the phone.** `/language` works in a session's slash
  commands: bare `/language` shows the active language and accepted values,
  and `/language <tag>` (for example `/language fr` or `/language auto`)
  writes the shared backend `language` setting on your computer. Because that
  setting is shared, the terminal and desktop app follow too, and the new
  language arrives back on the phone over the `config` stream.

The 12 recognized languages, their native names and codes (`ar` and `ur` are
RTL; the rest are LTR), and the full resolution chain are listed in
[Language and locale](/tui/quickstart#language-and-locale). See also
[Phone language and RTL](/surfaces/mobile-relay#phone-language-and-rtl) for
the relay's login page and web behavior.

{% cards %}
{% card title="Mobile relay" href="/surfaces/mobile-relay" icon="smartphone" %}
The transport behind the app — how a phone reaches your computer at all.
{% /card %}
{% card title="Desktop app" href="/surfaces/desktop" icon="monitor" %}
The full window for the same sessions, on the machine itself.
{% /card %}
{% card title="Choose your surface" href="/getting-started/choose-your-surface" icon="compass" %}
Which front end fits which kind of work.
{% /card %}
{% /cards %}
