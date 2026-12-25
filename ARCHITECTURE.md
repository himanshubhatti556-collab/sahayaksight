# SahayakSight — System Architecture

## Overview
**SahayakSight** is a voice-and-vision copilot built for **EY Techathon 7.0 (Mission: AI for Every Worker)** to help India's frontline workforce (electricians, construction/factory safety inspectors, ASHA health workers, and field technicians) complete inspections hands-free in Hindi, Hinglish, or regional-accented English.

## End-to-End Pipeline

```text
[Frontline Worker]
   ├── Speaks Hinglish / Hindi / Indian English (Web Speech API / Audio)
   └── Points Camera / Captures Job-Site Photo
          │
          ▼
[SahayakSight Web App (HTML/JS)]
   ├── Local Queue & Offline Fallback Readiness
   └── Sends { transcript, domain, imageDataUrl } -> POST /api/inspect
          │
          ▼
[Python Backend + Gemini Interactions API (`gemini-helium`)]
   ├── 1. Noise & Clarity Gate: if audio is garbled/short -> asks 1 Hinglish clarifying question
   ├── 2. Multimodal Checklist Verification: inspects image vs. domain SOP (PASS / FAIL / CHECK)
   └── 3. Conservative Safety Rule: marks occluded/blurry items as CHECK (never guesses PASS)
          │
          ▼
[Automated Worker Output]
   ├── Spoken Hinglish Voice Guidance (Web Speech TTS)
   ├── Structured Checklist Table (Item, Status, Finding, Next Action)
   └── Exportable JSON / Printable Supervisor Audit Report
```

## Key Design Decisions for EY Judging Criteria
1. **Code-Mixed Hinglish + Noisy Field Handling:** Workers naturally mix English technical nouns (*earthing, MCB, PPE, expiry*) into Hindi grammar. The prompt + `en-IN`/`hi-IN` recognition handles code-switching, and short/garbled transcripts trigger a clarifying voice prompt rather than hallucinating an audit pass.
2. **Evidence-Grounded Safety:** If a safety tag, medicine expiry date, or wire terminal is occluded or blurry in the photo, the model marks it `CHECK` and asks for a closer frame rather than guessing.
3. **Zero-Friction Hands-Free UX:** Spoken TTS guidance lets workers keep gloves on and hands free while auditing live equipment.
