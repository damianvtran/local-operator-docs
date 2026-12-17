---
description: Let Local Operator Computer use native Mac apps, check a Calendar event without changing it, block apps and take back control.
section: capabilities
order: 8
tags: [computer use, native apps, macOS, Mac permissions]
---

# Local Operator Computer on Mac

**Local Operator Computer** is a separate helper that lets your agent read
and operate native apps. For example, it can find your next design review in
Calendar and report the time in chat. Use the [browser](/surfaces/browser-extension)
for a web page instead.

{% walkthrough kind="computer" /%}

The example uses sample events and assumes you’ve already granted Mac access.
You can type the request or [dictate it with Voice Lock](/capabilities/voice-lock).
Speaking never grants permission or changes which apps the helper can use.

## Set up Local Operator Computer

The steps here use the [desktop app](/surfaces/desktop) on macOS 14 or later.
**The system grant is broad.** Once you grant access, agents can use any app
except the ones you block and those the helper always protects. There’s no
separate macOS approval for each app.

1. Open **Settings → Computer** in Local Operator. Under **Blocked apps**, search for any app you want to exclude and select **Block**. You can change this list later.
2. Choose **Set up permissions**. Follow the guide to **System Settings → Privacy & Security → Accessibility**. On macOS 27 or later, look for **Device Control and Data Access** instead.
3. Enable **Local Operator Computer**. The helper needs its own grant, even if Local Operator already has access. Return to **Settings → Computer** and check for **Granted**.
4. Leave **Screen Recording** off for this example. Accessibility lets the helper read text and controls, press buttons and enter text. If an app doesn’t expose enough detail, **Set up screenshots** lets you grant Screen Recording separately so the helper can see window images.

## Try a read-only Calendar lookup

Open Calendar on your Mac and pick an event you can verify. In a new chat,
ask for a lookup, not a change:

> Check Calendar for my next design review.

If you dictate, choose **Insert transcript**, check the event name and send
the draft. Follow the tool calls in the [chat transcript](/surfaces/desktop#the-tool-trace).
The helper can read the Calendar window without moving your pointer. In the
example, the agent finds **Design review, Thursday at 10:00** and reports it in
chat. Check the time against the original event. If there’s no matching event,
try its exact title.

## Take back control

Move the mouse or press a key to interrupt computer control. The agent needs
fresh instructions to resume. To stop the whole task, use **Stop** in chat.
To keep an app off limits, block it in **Settings → Computer**. To revoke the
helper’s access, turn off its grants in macOS **Privacy & Security**.

Security prompts, password fields, password managers and System Settings are
always protected. You can’t unblock them. Handle permission prompts yourself.

## If the helper can’t reach an app

- **Waiting for access:** Choose **Reopen settings guide** and check the switch for **Local Operator Computer**. If it’s already on but access is still denied, choose **Repair access…** in the helper, confirm and grant access again. A managed Mac may require an administrator.
- **App blocked:** Check **Blocked apps**. Choose **Unblock** only if you want to restore access to that app. Voice commands can’t change this list.
- **Missing controls:** Some apps draw their own interface. If you don’t want to allow screenshots, complete that step yourself and tell the agent where to continue.
