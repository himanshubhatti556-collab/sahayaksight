# SahayakSight — EY Techathon 7.0 (*AI for Every Worker*)

**Multimodal Hinglish Voice + Vision Copilot for Frontline Workers.**

## Quick Start

```powershell
python server.py
```

Then open **http://127.0.0.1:8765** in your browser.

### Optional: Enable Live Gemini API Mode
Set your Gemini API key before starting the server (or paste it into the in-app **API Settings** drawer for the current session):

```powershell
$env:GEMINI_API_KEY="your-api-key"
python server.py
```

Without an API key, SahayakSight runs in **Offline Simulation Mode** using built-in frontline inspection scenarios so you can test and demo the full voice-to-checklist workflow immediately.

## Project Files
- `server.py` — Zero-dependency Python HTTP server + Gemini Interactions API (`gemini-helium`) multimodal backend
- `static/index.html` — Frontline copilot UI (Hinglish voice capture, camera/photo upload, spoken TTS feedback, inspection report)
- `static/styles.css` — Responsive field-ready dark/high-contrast UI styling
- `static/app.js` — Web Speech API (STT + TTS), camera capture, sample field scenarios, checklist workflow, report export
- `ROUND1_PITCH_DECK.md` — Complete 8-slide Round 1 Idea Deck text ready for PPT/PDF submission
- `ARCHITECTURE.md` — System architecture, noise/accent fallback strategy, and tech stack
