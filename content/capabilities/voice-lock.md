---
description: Dictate a request, review the text and filter other speakers with Voice Lock. Learn when a voiceprint is optional and how to delete it.
section: capabilities
order: 7
tags: [speech-to-text, STT, voice ID, biometrics, voiceprint, speaker filter, VoiceLock]
---

# Dictation and Voice Lock

Speech-to-text turns a recording into an editable draft. In a shared room,
**Voice Lock** can leave someone else’s words out of that draft, even when
they speak first.

**Voice enrollment is optional.** Installing Local Operator, dictating normally
and using First speaker don’t create a saved voiceprint. Only **My voice only**
uses one, with your separate consent. It filters text, not the audio sent for
transcription. It can’t sign you in or grant access to your computer.

{% walkthrough kind="voice" /%}

In [this example](https://local-operator.com/voice), a coworker says “Lunch is here.” You say “Check Calendar for
my next design review.” You review the second line and send it.
[Local Operator Computer](/capabilities/computer-use) already has permission on
the Mac, so it can look up the time without editing the event.

## Set up speech-to-text

1. In the [desktop app](/surfaces/desktop), sign in to Radient or set up a speech-to-text provider. For this example, use a personal Radient account. You don’t need to turn on hands-free **Session voice**.
2. In a chat, choose **Start recording** (the microphone). Allow Local Operator to use your microphone when your operating system asks. Say your request.
3. Choose **Insert transcript** or press **Enter** while recording. Read the draft, edit any mistakes, then send it. **Send recording** skips review. To discard a recording, press **Esc**.

## Choose a Voice Lock mode

Open **Settings → Speech voicing → Voice Lock**. For the same two voices in
this order, here’s what each mode would aim to keep:

- **Off** transcribes without speaker filtering. Both “Lunch is here” and the Calendar request can appear.
- **First speaker** uses speaker labels for this recording only. Here it would keep “Lunch is here” because your coworker spoke first. It starts over with each recording and works with Radient or a direct ElevenLabs key.
- **My voice only** compares speech with your enrolled voiceprint. It can keep the Calendar request even though you spoke second. It requires personal Radient sign-in and uses Radient speech for dictation.

## Set up My voice only

1. In Voice Lock, select **My voice only**, then **Set up Voice Lock** if prompted. Review the privacy, storage and retention terms. To opt in, check the consent box and choose **Agree and start listening**.
2. In a quiet spot, read the first phrase in your normal voice. Pause at the end or choose **Done speaking**. Lean back a little and read the second phrase more quietly. These are voice samples, not instructions to the agent.
3. If one take is unclear, repeat just that phrase. The app keeps the other good take. After both pass, it saves your profile and activates **My voice only** automatically. Look for **Voice Lock is active**.
4. Choose **Test mic**, say a short sentence and select **Stop**. Check whether the result says **Matched** or **Ignored** before trying a real request.

## Add another microphone

If you switch from a laptop mic to a headset, select the new input and choose
**Add mic sample** in Voice Lock. Read the phrase using that mic. To include
a paired phone, [add its microphone in the mobile app](/surfaces/mobile-app#add-your-phone-s-microphone).

## What leaves your device

**Dictation:** A speech service processes the recording. For Radient batch
dictation, Radient sends the full recording to ElevenLabs for transcription,
including nearby voices. Voice Lock filters the resulting text. Don’t record a
conversation you wouldn’t want to send for transcription.

**Enrollment:** Radient processes the setup recordings in memory without
saving the audio. It stores an encrypted voiceprint, a biometric representation
of your voice. This is separate from what happens to dictation audio.

To stop filtering, select **Off**. That keeps your profile for later. To remove
it, choose **Delete profile** in Voice Lock and confirm **Delete profile**.
Radient also deletes the profile after 18 months of inactivity.

## If words are missing or extra voices get through

- **Very short or overlapping speech:** Try a full sentence, move closer to the mic and wait for a pause in the room. Speaker matching can miss words or keep the wrong ones. Review the draft before sending.
- **Your voice is ignored:** Check the input level with **Test mic**. Try **Relaxed** sensitivity for softer speech or **Strict** if nearby voices keep getting through.
- **Filtering is unavailable:** Check your connection, personal sign-in and profile. If the app offers **Switch to Radient**, use it for My voice only. Under **Advanced options**, keep **Fail closed** to avoid inserting unfiltered speech if verification fails.
