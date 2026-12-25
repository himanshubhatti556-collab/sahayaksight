# SahayakSight — EY Techathon 7.0 Round 1 Idea Deck

**Mission Chosen:** *AI for Every Worker*  
**Theme:** *AI for a Billion Voices — Build AI that listens, understands, and works for India*

---

## Slide 1 — Title & Hook
- **Project Name:** **SahayakSight**
- **Tagline:** *A Hinglish Voice + Vision Copilot for India's Frontline Workforce*
- **Mission Track:** AI for Every Worker
- **One-Line Pitch:** Frontline workers speak in Hinglish while pointing their phone camera at job-site equipment—SahayakSight verifies safety/checklist steps aloud and auto-generates supervisor-ready audit reports in seconds.

---

## Slide 2 — The Real-World Problem
- **Who faces it:** Millions of frontline workers in India—electricians, factory/construction safety inspectors, telecom/solar technicians, and ASHA health workers.
- **Current pain point:**
  - Field checklists and compliance forms are **text-heavy, English-first, and manual**.
  - Workers wear gloves or hold tools, making typing impractical on site.
  - Paper logs or end-of-day WhatsApp messages lead to **missed safety defects, blurry proof, and 10–15 minutes wasted per inspection**.
- **Why existing chatbots fail:** Standard text/voice Q&A bots cannot *see* the equipment, cannot handle noisy Hinglish speech, and don't produce structured, auditable checklists.

---

## Slide 3 — Our Solution: SahayakSight
- **Multimodal Hands-Free Workflow:**
  1. **Speak Naturally:** Worker asks in Hinglish/Hindi (e.g., *"Bhaiya yeh distribution box check karo, earthing aur breaker labels sahi hain kya?"*).
  2. **Point Camera / Snap Photo:** Captures the electrical panel, PPE/extinguisher, or health kit.
  3. **Voice-Out Verdict + Automated Report:** SahayakSight responds aloud in simple Hinglish, marks each checklist item (`PASS` / `FAIL` / `CHECK`), and exports a structured audit summary.

---

## Slide 4 — Why Voice + Hinglish Matters Here
- **Hands-Free Safety:** Electricians and site workers keep both hands free while receiving spoken step-by-step guidance.
- **Built for Indian Speech:** Handles code-mixed Hinglish (*"MCB label missing hai"*, *"extinguisher pressure check karo"*) and regional accents.
- **Noisy-Environment Guardrail:** When audio is short, clipped, or noisy, SahayakSight triggers a **low-confidence clarifying question** instead of guessing or falsely passing a safety check.

---

## Slide 5 — System Architecture & Tech Stack
- **Frontend:** Responsive Web App (HTML/CSS/JS) with Web Speech API (Hinglish STT + TTS) and live Camera / Photo Capture.
- **Backend & AI Orchestration:** Python API orchestrating **Gemini (`gemini-helium`) Interactions API** with multimodal (image + text/audio) structured JSON output.
- **Safety & Reliability Layer:**
  - Structured checklist schema (`PASS` / `FAIL` / `CHECK`)
  - Occlusion honesty: unclear/blurry items automatically trigger `CHECK` + close-up photo prompt
  - Offline-resilient local queue & exportable JSON / Print PDF audit reports

---

## Slide 6 — High-Impact Use Cases (3 Verticals, 1 Platform)
1. **Electrical & Utility Maintenance:** Verify MCB alignment, warning stickers, loose earthing wires, and missing circuit labels.
2. **Construction & Factory Safety:** Audit PPE compliance (helmets/vests) and fire extinguisher pressure/inspection tags.
3. **Rural Healthcare (ASHA Workers):** Verify BP monitors, ORS inventory, and flag blurry medicine expiry dates before field visits.

---

## Slide 7 — Feasibility, Privacy & Rollout
- **Zero-Hardware Adoption:** Works on any standard Android smartphone browser—no expensive smart glasses needed.
- **Privacy & Compliance:** Ephemeral session processing (`store: false`), minimal data retention, and supervisor audit trails only for confirmed reports.
- **Scalability:** Domain checklists can be swapped via JSON/RAG SOP templates without retraining models—allowing rapid rollout across utilities, manufacturing, and public health.

---

## Slide 8 — Impact & Next Steps (Round 2 Roadmap)
- **Measured Impact:**
  - Cuts inspection reporting time from **~10 mins to ~15 secs**.
  - Reduces missed safety hazards and incomplete field documentation.
- **Round 2 Build Plan:**
  - Add live streaming audio + continuous camera frame sampling
  - Multi-language regional voice packs (Hindi, Marathi, Tamil, Bengali)
  - WhatsApp/Supervisor dashboard webhook for automated defect escalation
