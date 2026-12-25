"""SahayakSight local server and multimodal inspection workflow backend.

Runs with Python 3 standard library only (zero external dependencies required).
Uses the Gemini Interactions API (`gemini-helium`) when a GEMINI_API_KEY is
configured, and falls back to realistic offline field-inspection simulation
when no API key is present so demos work out of the box.
"""

from __future__ import annotations

from datetime import datetime, timezone
import http.server
import json
import mimetypes
import os
from pathlib import Path
import socketserver
import urllib.error
import urllib.request

ROOT_DIR = Path(__file__).resolve().parent
STATIC_DIR = ROOT_DIR / "static"
HOST = os.environ.get("SAHAYAKSIGHT_HOST", "0.0.0.0")
PORT = int(os.environ.get("SAHAYAKSIGHT_PORT", "8765"))
GEMINI_MODEL = "gemini-helium"
INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1/interactions"

SYSTEM_PROMPT = """You are SahayakSight, a voice-and-vision safety & checklist copilot for frontline Indian workers (electricians, factory safety inspectors, ASHA/health workers, solar/telecom technicians).

The worker speaks in Hindi, Hinglish, or regional-accented English while showing a photo from their job site.
Analyze the uploaded image (if provided) and the worker's spoken command.

Return ONLY valid JSON matching this exact schema:
{
  "needs_clarification": false,
  "clarification_question_hinglish": "",
  "scenario_title": "Short title of inspection",
  "overall_status": "PASS" | "WARNING" | "ACTION_REQUIRED",
  "confidence": 0.92,
  "spoken_reply_hinglish": "Short, warm, clear 1-2 sentence spoken response in simple Hinglish/Hindi suitable for text-to-speech.",
  "detected_observations": ["Observation 1", "Observation 2"],
  "checklist": [
    {
      "item": "Checklist item name",
      "status": "PASS" | "FAIL" | "CHECK",
      "detail": "What was seen or needs attention",
      "action": "Concrete next step for the worker"
    }
  ],
  "report_summary": "2-line formal summary for supervisor/audit report."
}

Rules:
- If the spoken transcript is too short, garbled (< 4 meaningful words), or unclear, set needs_clarification=true and ask one short Hinglish question in clarification_question_hinglish.
- Be honest about image limitations: if an item is not clearly visible in the photo, mark its status as "CHECK" and ask the worker to capture a closer view.
"""


def _extract_json_payload(raw_text: str) -> dict:
    """Parse JSON from a model response, stripping markdown code fences if present."""
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if len(lines) >= 3:
            cleaned = "\n".join(lines[1:-1]).strip()
    return json.loads(cleaned)


def call_gemini_interactions(
    transcript: str,
    image_data_url: str | None,
    domain: str,
    api_key: str,
) -> dict:
    """Call Gemini Interactions API (`gemini-helium`) with optional image input."""
    input_blocks: list[dict] = []

    if image_data_url and image_data_url.startswith("data:") and "," in image_data_url:
        header, b64_data = image_data_url.split(",", 1)
        mime_type = header.split(";")[0].replace("data:", "") or "image/jpeg"
        input_blocks.append({"type": "image", "mime_type": mime_type, "data": b64_data})

    prompt_text = (
        f"{SYSTEM_PROMPT}\n\n"
        f"Worker domain: {domain}\n"
        f"Worker spoken transcript: {transcript}\n"
    )
    input_blocks.append({"type": "text", "text": prompt_text})

    payload = {
        "model": GEMINI_MODEL,
        "input": input_blocks,
        "store": False,
    }

    req = urllib.request.Request(
        INTERACTIONS_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )

    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    text_parts: list[str] = []
    for step in data.get("outputs", []) or data.get("steps", []):
        if isinstance(step, dict):
            if step.get("type") == "text" and step.get("text"):
                text_parts.append(step["text"])
            for item in step.get("content", []) or []:
                if isinstance(item, dict) and item.get("type") == "text" and item.get("text"):
                    text_parts.append(item["text"])

    combined = "\n".join(text_parts).strip()
    if not combined:
        raise ValueError("Empty text response from Gemini Interactions API")

    parsed = _extract_json_payload(combined)
    parsed["mode"] = "live_gemini"
    parsed["model"] = GEMINI_MODEL
    parsed["timestamp"] = datetime.now(timezone.utc).isoformat()
    return parsed


def simulate_inspection(transcript: str, domain: str, has_image: bool) -> dict:
    """Deterministic multimodal simulation fallback when no GEMINI_API_KEY is set."""
    text = (transcript or "").strip()
    lower = text.lower()
    words = [w for w in text.split() if len(w) > 1]

    if len(words) < 3 and not has_image:
        return {
            "needs_clarification": True,
            "clarification_question_hinglish": (
                "Awaaz thodi kat rahi hai — kripya batayein aap kaunsa equipment ya checklist check karwana chahte hain, aur ek photo upload karein."
            ),
            "scenario_title": "Clarification Needed (Noisy Audio Fallback)",
            "overall_status": "WARNING",
            "confidence": 0.41,
            "spoken_reply_hinglish": (
                "Awaaz thodi unclear thi. Kripya dobara bolein ki aap electrical panel, PPE safety, ya health kit mein se kya check kar rahe hain."
            ),
            "detected_observations": ["Background noise / short audio clip detected."],
            "checklist": [],
            "report_summary": "Awaiting clearer voice prompt or site image from frontline worker.",
            "mode": "demo_simulation",
            "model": "demo-offline-simulator",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    if domain == "health" or any(k in lower for k in ["asha", "bp", "medicine", "kit", "vaccine", "health", "dawai"]):
        return {
            "needs_clarification": False,
            "clarification_question_hinglish": "",
            "scenario_title": "ASHA / Rural Health Kit Readiness Check",
            "overall_status": "WARNING",
            "confidence": 0.91,
            "spoken_reply_hinglish": (
                "Kit mein BP monitor aur ORS packets dikh rahe hain, lekin thermometer aur Paracetamol expiry date saaf nahi dikh rahi. Kripya thermometer aur strip ka close-up dikhayein."
            ),
            "detected_observations": [
                "Digital BP cuff and pulse oximeter visible inside field bag.",
                "ORS sachets packed and intact.",
                "Medicine strip expiry label partially occluded from current angle.",
            ],
            "checklist": [
                {
                    "item": "Digital BP Monitor & Cuff",
                    "status": "PASS",
                    "detail": "Present and intact in main compartment.",
                    "action": "Ready for household visit.",
                },
                {
                    "item": "ORS & Iron-Folic Stock",
                    "status": "PASS",
                    "detail": "Sealed packets detected.",
                    "action": "Verify count >= 10 before departure.",
                },
                {
                    "item": "Medicine Expiry & Thermometer",
                    "status": "CHECK",
                    "detail": "Label too small / obscured in frame.",
                    "action": "Hold strip closer to camera for expiry scan.",
                },
            ],
            "report_summary": "ASHA field kit primary instruments verified; close-up verification requested for medicine expiry labels before field dispatch.",
            "mode": "demo_simulation",
            "model": "demo-offline-simulator",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    if domain == "safety" or any(k in lower for k in ["fire", "extinguisher", "helmet", "ppe", "safety", "site", "construction"]):
        return {
            "needs_clarification": False,
            "clarification_question_hinglish": "",
            "scenario_title": "Site PPE & Fire Safety Inspection",
            "overall_status": "ACTION_REQUIRED",
            "confidence": 0.94,
            "spoken_reply_hinglish": (
                "Helmet aur safety vest theek hai, lekin fire extinguisher ka pressure gauge green zone ke paas low lag raha hai aur inspection tag missing hai. Kripya safety supervisor ko alert bhejein."
            ),
            "detected_observations": [
                "Safety helmet and reflective vest present on workstation.",
                "ABC Fire Extinguisher mounted on pillar.",
                "Inspection tag missing and gauge requires close verification.",
            ],
            "checklist": [
                {
                    "item": "PPE (Helmet & High-Vis Vest)",
                    "status": "PASS",
                    "detail": "Detected at entry point.",
                    "action": "Ensure chin strap is fastened.",
                },
                {
                    "item": "Fire Extinguisher Mounting",
                    "status": "PASS",
                    "detail": "Unobstructed wall mount.",
                    "action": "Keep 1m clearance around cylinder.",
                },
                {
                    "item": "Pressure Gauge & Inspection Tag",
                    "status": "FAIL",
                    "detail": "Monthly inspection tag missing / pressure needs refill check.",
                    "action": "Flag extinguisher #FE-04 for immediate safety refill.",
                },
            ],
            "report_summary": "PPE verified on site; fire extinguisher #FE-04 flagged for missing inspection tag and pressure check.",
            "mode": "demo_simulation",
            "model": "demo-offline-simulator",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    return {
        "needs_clarification": False,
        "clarification_question_hinglish": "",
        "scenario_title": "Electrical Distribution Panel & Earthing Audit",
        "overall_status": "ACTION_REQUIRED",
        "confidence": 0.93,
        "spoken_reply_hinglish": (
            "MCB breakers aur warning sticker theek dikh rahe hain, lekin niche earthing wire loose lag rahi hai aur Circuit 3 ka label missing hai. Pehle main switch OFF karein, phir earthing tight karke label lagayein."
        ),
        "detected_observations": [
            "Main isolator and 4-pole MCBs visible inside distribution box.",
            "High-voltage caution sticker intact on inner door.",
            "Green/yellow earthing terminal shows exposed loose strand.",
            "Circuit #3 breaker slot lacks circuit identification label.",
        ],
        "checklist": [
            {
                "item": "Main Isolator & MCB Alignment",
                "status": "PASS",
                "detail": "Breakers properly seated on DIN rail.",
                "action": "No mechanical fault detected.",
            },
            {
                "item": "Warning Signage",
                "status": "PASS",
                "detail": "Shock hazard sticker visible.",
                "action": "Keep panel door locked after maintenance.",
            },
            {
                "item": "Earthing Wire Termination",
                "status": "FAIL",
                "detail": "Loose copper strand near bottom earth busbar.",
                "action": "Isolate power, re-crimp lug, and tighten earth terminal.",
            },
            {
                "item": "Circuit Labeling (Slot #3)",
                "status": "CHECK",
                "detail": "Label faded / missing on Circuit #3.",
                "action": "Apply waterproof circuit tag before closing job.",
            },
        ],
        "report_summary": "Distribution board inspected via voice+vision copilot. Action required on loose earthing termination and missing Circuit #3 label prior to sign-off.",
        "mode": "demo_simulation",
        "model": "demo-offline-simulator",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


class SahayakRequestHandler(http.server.BaseHTTPRequestHandler):
    """HTTP handler serving static frontend assets and inspection API routes."""

    server_version = "SahayakSight/1.0"

    def _send_json(self, status_code: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:  # noqa: N802
        path = self.path.split("?", 1)[0]
        if path == "/api/health":
            self._send_json(
                200,
                {
                    "ok": True,
                    "service": "SahayakSight",
                    "gemini_configured": bool(os.environ.get("GEMINI_API_KEY")),
                    "model": GEMINI_MODEL,
                },
            )
            return

        if path == "/api/deck":
            deck_path = ROOT_DIR / "ROUND1_PITCH_DECK.md"
            content = deck_path.read_text(encoding="utf-8") if deck_path.exists() else ""
            self._send_json(200, {"markdown": content})
            return

        rel = "index.html" if path == "/" else path.lstrip("/")
        target = (STATIC_DIR / rel).resolve()
        if not str(target).startswith(str(STATIC_DIR.resolve())) or not target.is_file():
            self.send_error(404, "Not Found")
            return

        mime_type, _ = mimetypes.guess_type(str(target))
        data = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mime_type or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self) -> None:  # noqa: N802
        path = self.path.split("?", 1)[0]
        if path != "/api/inspect":
            self.send_error(404, "Not Found")
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length)
            body = json.loads(raw.decode("utf-8"))
        except (ValueError, json.JSONDecodeError):
            self._send_json(400, {"error": "Invalid JSON body"})
            return

        transcript = str(body.get("transcript", "")).strip()
        domain = str(body.get("domain", "electrical")).strip()
        image_data_url = body.get("imageDataUrl")
        user_api_key = str(body.get("apiKey", "")).strip()
        api_key = user_api_key or os.environ.get("GEMINI_API_KEY", "").strip()

        if api_key:
            try:
                result = call_gemini_interactions(transcript, image_data_url, domain, api_key)
                self._send_json(200, result)
                return
            except (urllib.error.URLError, urllib.error.HTTPError, ValueError, json.JSONDecodeError) as exc:
                fallback = simulate_inspection(transcript, domain, bool(image_data_url))
                fallback["api_fallback_reason"] = f"Live Gemini call fell back to offline simulator: {exc}"
                self._send_json(200, fallback)
                return

        result = simulate_inspection(transcript, domain, bool(image_data_url))
        self._send_json(200, result)

    def log_message(self, format: str, *args) -> None:  # noqa: A002
        print(f"[{self.address_string()}] {format % args}")


class ThreadingTCPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def main() -> None:
    with ThreadingTCPServer((HOST, PORT), SahayakRequestHandler) as httpd:
        print(f"SahayakSight running at http://{HOST}:{PORT}")
        httpd.serve_forever()


if __name__ == "__main__":
    main()
