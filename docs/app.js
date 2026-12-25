const state = {
  page: "home",
  domain: "electrical",
  imageDataUrl: null,
  apiKey: "",
  lastResult: null,
  history: [],
  cameraStream: null,
  recognition: null,
  isListening: false,
  deckMarkdown: "",
};

const els = {
  tabBtns: document.querySelectorAll(".tab-btn"),
  mobileNavBtns: document.querySelectorAll(".mobile-nav-btn"),
  bottomNavBtns: document.querySelectorAll(".bottom-nav-btn"),
  goPageBtns: document.querySelectorAll(".go-page"),
  navLinks: document.querySelectorAll(".nav-link"),
  pageViews: document.querySelectorAll(".page-view"),
  mobileMenuBtn: document.getElementById("mobileMenuBtn"),
  mobileDrawer: document.getElementById("mobileDrawer"),
  domainBtns: document.querySelectorAll(".domain-btn"),
  tryScenarioBtns: document.querySelectorAll(".try-scenario"),
  modeBadge: document.getElementById("modeBadge"),
  settingsToggleBtn: document.getElementById("settingsToggleBtn"),
  settingsDrawer: document.getElementById("settingsDrawer"),
  apiKeyInput: document.getElementById("apiKeyInput"),
  saveKeyBtn: document.getElementById("saveKeyBtn"),
  startCamBtn: document.getElementById("startCamBtn"),
  snapCamBtn: document.getElementById("snapCamBtn"),
  fileInput: document.getElementById("fileInput"),
  cameraVideo: document.getElementById("cameraVideo"),
  previewImage: document.getElementById("previewImage"),
  mediaPlaceholder: document.getElementById("mediaPlaceholder"),
  sampleBtns: document.querySelectorAll(".sample-btn"),
  langSelect: document.getElementById("langSelect"),
  micBtn: document.getElementById("micBtn"),
  transcriptInput: document.getElementById("transcriptInput"),
  presetChips: document.querySelectorAll(".preset-chip"),
  autoSpeakCheck: document.getElementById("autoSpeakCheck"),
  inspectBtn: document.getElementById("inspectBtn"),
  speakAgainBtn: document.getElementById("speakAgainBtn"),
  downloadJsonBtn: document.getElementById("downloadJsonBtn"),
  printReportBtn: document.getElementById("printReportBtn"),
  resultEmpty: document.getElementById("resultEmpty"),
  resultContent: document.getElementById("resultContent"),
  verdictBanner: document.getElementById("verdictBanner"),
  verdictBadge: document.getElementById("verdictBadge"),
  scenarioTitle: document.getElementById("scenarioTitle"),
  confidenceVal: document.getElementById("confidenceVal"),
  modelUsedVal: document.getElementById("modelUsedVal"),
  spokenReplyText: document.getElementById("spokenReplyText"),
  observationsList: document.getElementById("observationsList"),
  checklistBody: document.getElementById("checklistBody"),
  reportSummaryText: document.getElementById("reportSummaryText"),
  historySection: document.getElementById("historySection"),
  historyList: document.getElementById("historyList"),
  deckSlidesGrid: document.getElementById("deckSlidesGrid"),
  copyDeckBtn: document.getElementById("copyDeckBtn"),
  authOverlay: document.getElementById("authOverlay"),
  appShell: document.getElementById("appShell"),
  authTabLogin: document.getElementById("authTabLogin"),
  authTabSignup: document.getElementById("authTabSignup"),
  loginForm: document.getElementById("loginForm"),
  signupForm: document.getElementById("signupForm"),
  authError: document.getElementById("authError"),
  loginEmail: document.getElementById("loginEmail"),
  loginPassword: document.getElementById("loginPassword"),
  signupName: document.getElementById("signupName"),
  signupRole: document.getElementById("signupRole"),
  signupEmail: document.getElementById("signupEmail"),
  signupPassword: document.getElementById("signupPassword"),
  guestAccessBtn: document.getElementById("guestAccessBtn"),
  userChip: document.getElementById("userChip"),
  logoutBtn: document.getElementById("logoutBtn"),
  mobileLogoutBtn: document.getElementById("mobileLogoutBtn"),
};

const USERS_KEY = "sahayaksight_users_v1";
const SESSION_KEY = "sahayaksight_session_v1";

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function showAuthError(msg) {
  if (!msg) {
    els.authError.classList.add("hidden");
    els.authError.textContent = "";
    return;
  }
  els.authError.textContent = msg;
  els.authError.classList.remove("hidden");
}

function setAuthMode(mode) {
  const isLogin = mode === "login";
  els.authTabLogin.classList.toggle("active", isLogin);
  els.authTabSignup.classList.toggle("active", !isLogin);
  els.loginForm.classList.toggle("hidden", !isLogin);
  els.signupForm.classList.toggle("hidden", isLogin);
  showAuthError("");
}

function applySession(user) {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    els.authOverlay.classList.add("hidden");
    els.appShell.classList.remove("hidden");
    els.userChip.textContent = user.name;
    els.userChip.classList.remove("hidden");
    navigateTo("home");
  } else {
    localStorage.removeItem(SESSION_KEY);
    els.authOverlay.classList.remove("hidden");
    els.appShell.classList.add("hidden");
    els.userChip.classList.add("hidden");
    setAuthMode("login");
  }
}

function navigateTo(pageName) {
  state.page = pageName;
  els.pageViews.forEach((p) => {
    const active = p.id === `page-${pageName}`;
    p.classList.toggle("hidden", !active);
    p.classList.toggle("active", active);
  });

  [...els.tabBtns, ...els.mobileNavBtns, ...els.bottomNavBtns].forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === pageName);
  });

  els.mobileDrawer.classList.add("hidden");
  els.mobileMenuBtn.setAttribute("aria-expanded", "false");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setDomain(domain) {
  state.domain = domain;
  els.domainBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.domain === domain);
  });
}

function showPreviewImage(dataUrl) {
  state.imageDataUrl = dataUrl;
  stopCamera();
  els.previewImage.src = dataUrl;
  els.previewImage.classList.remove("hidden");
  els.mediaPlaceholder.classList.add("hidden");
}

function buildSampleImageDataUrl(kind) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (kind === "electrical") {
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(70, 35, 500, 330);
    ctx.strokeStyle = "#4b5563";
    ctx.lineWidth = 4;
    ctx.strokeRect(70, 35, 500, 330);

    const labels = ["MAIN", "C1", "C2", "??"];
    labels.forEach((lbl, idx) => {
      const x = 115 + idx * 105;
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(x, 85, 76, 120);
      ctx.fillStyle = idx === 3 ? "#ef4444" : "#2563eb";
      ctx.fillRect(x + 14, 125, 48, 22);
      ctx.fillStyle = "#111827";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(lbl, x + 16, 185);
    });

    ctx.fillStyle = "#facc15";
    ctx.fillRect(115, 230, 175, 42);
    ctx.fillStyle = "#111827";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("CAUTION: 415V", 132, 256);

    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(350, 250);
    ctx.quadraticCurveTo(410, 315, 495, 290);
    ctx.stroke();

    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("Loose Earth Strand + Missing C3 Label", 275, 340);
  } else if (kind === "safety") {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(50, 40, 540, 320);

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(190, 190, 68, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(112, 190, 156, 16);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("PPE Helmet: OK", 132, 245);

    ctx.fillStyle = "#dc2626";
    ctx.fillRect(390, 115, 92, 175);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(422, 88, 28, 27);
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("ABC #FE-04", 393, 210);
    ctx.fillStyle = "#fca5a5";
    ctx.fillText("Tag Missing / Low Pressure", 345, 322);
  } else {
    ctx.fillStyle = "#162436";
    ctx.fillRect(60, 45, 520, 310);

    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(95, 95, 175, 130);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(115, 115, 135, 55);
    ctx.fillStyle = "#34d399";
    ctx.font = "bold 18px monospace";
    ctx.fillText("120 / 80", 135, 150);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("Digital BP Monitor", 115, 200);

    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(315, 95, 110, 130);
    ctx.fillStyle = "#082f49";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("ORS", 348, 165);

    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(450, 115, 95, 110);
    ctx.fillStyle = "#fef08a";
    ctx.font = "13px sans-serif";
    ctx.fillText("Expiry blurry", 458, 250);
  }

  return canvas.toDataURL("image/png");
}

async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    alert("Camera API is not supported in this browser. Upload a photo or choose a sample.");
    return;
  }
  try {
    state.cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
      audio: false,
    });
    els.cameraVideo.srcObject = state.cameraStream;
    els.cameraVideo.classList.remove("hidden");
    els.snapCamBtn.classList.remove("hidden");
    els.previewImage.classList.add("hidden");
    els.mediaPlaceholder.classList.add("hidden");
  } catch (err) {
    alert(`Could not access camera: ${err.message}`);
  }
}

function stopCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
  els.cameraVideo.classList.add("hidden");
  els.snapCamBtn.classList.add("hidden");
}

function captureFrame() {
  if (!els.cameraVideo.videoWidth) return;
  const canvas = document.createElement("canvas");
  canvas.width = els.cameraVideo.videoWidth;
  canvas.height = els.cameraVideo.videoHeight;
  canvas.getContext("2d").drawImage(els.cameraVideo, 0, 0);
  showPreviewImage(canvas.toDataURL("image/jpeg", 0.9));
}

function speakText(text) {
  if (!("speechSynthesis" in window) || !text) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "hi-IN";
  utter.rate = 0.98;
  window.speechSynthesis.speak(utter);
}

function toggleMic() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Speech recognition is not available in this browser. Try Chrome/Edge or tap a Hinglish preset.");
    return;
  }

  if (state.isListening && state.recognition) {
    state.recognition.stop();
    return;
  }

  const rec = new SpeechRecognition();
  rec.lang = els.langSelect.value || "en-IN";
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  rec.onstart = () => {
    state.isListening = true;
    els.micBtn.textContent = "Listening... Stop";
    els.micBtn.classList.add("listening");
  };

  rec.onresult = (event) => {
    const combined = Array.from(event.results)
      .map((r) => r[0].transcript)
      .join(" ");
    els.transcriptInput.value = combined;
  };

  rec.onend = () => {
    state.isListening = false;
    els.micBtn.textContent = "Start Mic";
    els.micBtn.classList.remove("listening");
  };

  state.recognition = rec;
  rec.start();
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderResult(data) {
  state.lastResult = data;
  els.resultEmpty.classList.add("hidden");
  els.resultContent.classList.remove("hidden");

  const status = data.overall_status || "WARNING";
  els.verdictBanner.className = `verdict-banner ${status}`;
  els.verdictBadge.textContent = status.replace("_", " ");
  els.scenarioTitle.textContent = data.scenario_title || "Field Inspection";
  els.confidenceVal.textContent = `${Math.round((data.confidence || 0) * 100)}%`;
  els.modelUsedVal.textContent = data.model || data.mode || "simulator";

  const spoken = data.needs_clarification
    ? data.clarification_question_hinglish || data.spoken_reply_hinglish
    : data.spoken_reply_hinglish;
  els.spokenReplyText.textContent = spoken || "";

  els.observationsList.innerHTML = "";
  (data.detected_observations || []).forEach((obs) => {
    const li = document.createElement("li");
    li.textContent = obs;
    els.observationsList.appendChild(li);
  });

  els.checklistBody.innerHTML = "";
  (data.checklist || []).forEach((row) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escapeHtml(row.item)}</strong></td>
      <td><span class="status-tag status-${escapeHtml(row.status)}">${escapeHtml(row.status)}</span></td>
      <td>${escapeHtml(row.detail)}</td>
      <td>${escapeHtml(row.action)}</td>
    `;
    els.checklistBody.appendChild(tr);
  });

  els.reportSummaryText.textContent = data.report_summary || "";
  els.speakAgainBtn.disabled = !spoken;
  els.downloadJsonBtn.disabled = false;
  els.printReportBtn.disabled = false;

  if (els.autoSpeakCheck.checked && spoken) {
    speakText(spoken);
  }

  state.history.unshift({
    title: data.scenario_title,
    status,
    time: new Date().toLocaleTimeString(),
  });
  state.history = state.history.slice(0, 5);
  els.historySection.classList.remove("hidden");
  els.historyList.innerHTML = state.history
    .map(
      (h) =>
        `<li><span>${escapeHtml(h.title)}</span><span class="status-tag status-${h.status === "PASS" ? "PASS" : h.status === "WARNING" ? "CHECK" : "FAIL"}">${escapeHtml(h.status)} &middot; ${escapeHtml(h.time)}</span></li>`
    )
    .join("");
}

function renderDeckSlides(markdown) {
  const sections = markdown.split(/^## /m).slice(1);
  if (!sections.length) {
    els.deckSlidesGrid.innerHTML = `<div class="card"><pre>${escapeHtml(markdown)}</pre></div>`;
    return;
  }

  els.deckSlidesGrid.innerHTML = sections
    .map((sec) => {
      const lines = sec.trim().split("\n");
      const title = lines[0].trim();
      const bullets = lines
        .slice(1)
        .filter((l) => l.trim() && !l.trim().startsWith("---"))
        .map((l) => `<li>${escapeHtml(l.replace(/^[-*\d.]+\s*/, "").replace(/\*\*/g, ""))}</li>`)
        .join("");

      return `
        <article class="slide-card">
          <span class="step-num">${escapeHtml(title.split("—")[0].trim())}</span>
          <h3>${escapeHtml(title)}</h3>
          <ul>${bullets}</ul>
        </article>
      `;
    })
    .join("");
}

const FALLBACK_DECK_MARKDOWN = `## Slide 1 — Title & Hook
- **Project Name:** SahayakSight
- **Tagline:** A Hinglish Voice + Vision Copilot for India's Frontline Workforce
- **Mission Track:** AI for Every Worker
- **One-Line Pitch:** Frontline workers speak in Hinglish while pointing their phone camera at job-site equipment—SahayakSight verifies safety/checklist steps aloud and auto-generates supervisor-ready audit reports in seconds.

## Slide 2 — The Real-World Problem
- Millions of frontline workers in India—electricians, factory safety inspectors, and ASHA health workers—still rely on English-first paper checklists.
- Hands are dirty or holding tools, making typing slow and error-prone on site.
- Missed safety defects, blurry proof, and 10–15 minutes wasted per inspection.

## Slide 3 — Our Solution: SahayakSight
- **Speak Naturally:** Worker asks in Hinglish/Hindi.
- **Point Camera:** Captures the electrical panel, PPE/extinguisher, or health kit.
- **Voice-Out Verdict + Report:** Responds aloud in simple Hinglish, marks PASS / FAIL / CHECK, and exports an audit summary.

## Slide 4 — Why Voice + Hinglish Matters
- Hands-free safety for workers wearing gloves or holding tools.
- Built for code-mixed Hinglish (earthing, MCB, PPE, expiry).
- Noisy-environment guardrail asks a short clarifying question instead of guessing.

## Slide 5 — System Architecture & Tech Stack
- **Frontend:** Mobile-responsive Web App with Web Speech API (STT + TTS) and live Camera / Photo Capture.
- **Backend:** Python server + Gemini Interactions API (gemini-helium) returning structured JSON.
- **Safety Layer:** Occlusion honesty (marks blurry items CHECK) + printable PDF/JSON audit reports.

## Slide 6 — High-Impact Use Cases
- **Electrical & Utility:** MCB alignment, warning stickers, loose earthing, missing circuit labels.
- **Construction & Fire Safety:** PPE compliance and fire extinguisher pressure/tags.
- **Rural Healthcare (ASHA):** BP monitor, ORS stock, and medicine expiry checks.

## Slide 7 — Feasibility, Privacy & Rollout
- Zero-hardware adoption: runs in any Android smartphone browser.
- Ephemeral processing (store: false) with no unnecessary data retention.
- Easy to extend via JSON/SOP checklist templates without retraining.

## Slide 8 — Impact & Next Steps
- Cuts inspection reporting from ~10 mins to ~15 secs.
- Round 2 roadmap: live streaming audio/camera, regional languages, and WhatsApp supervisor alerts.`;

function clientSimulateInspection(transcript, domain, hasImage) {
  const text = (transcript || "").trim();
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter((w) => w.length > 1);

  if (words.length < 3 && !hasImage) {
    return {
      needs_clarification: true,
      clarification_question_hinglish:
        "Awaaz thodi kat rahi hai — kripya batayein aap kaunsa equipment ya checklist check karwana chahte hain, aur ek photo upload karein.",
      scenario_title: "Clarification Needed (Noisy Audio Fallback)",
      overall_status: "WARNING",
      confidence: 0.41,
      spoken_reply_hinglish:
        "Awaaz thodi unclear thi. Kripya dobara bolein ki aap electrical panel, PPE safety, ya health kit mein se kya check kar rahe hain.",
      detected_observations: ["Background noise / short audio clip detected."],
      checklist: [],
      report_summary: "Awaiting clearer voice prompt or site image from frontline worker.",
      mode: "demo_simulation",
      model: "browser-demo-mode",
      timestamp: new Date().toISOString(),
    };
  }

  if (domain === "health" || /asha|bp|medicine|kit|vaccine|health|dawai/.test(lower)) {
    return {
      needs_clarification: false,
      scenario_title: "ASHA / Rural Health Kit Readiness Check",
      overall_status: "WARNING",
      confidence: 0.91,
      spoken_reply_hinglish:
        "Kit mein BP monitor aur ORS packets dikh rahe hain, lekin thermometer aur Paracetamol expiry date saaf nahi dikh rahi. Kripya thermometer aur strip ka close-up dikhayein.",
      detected_observations: [
        "Digital BP cuff and pulse oximeter visible inside field bag.",
        "ORS sachets packed and intact.",
        "Medicine strip expiry label partially occluded from current angle.",
      ],
      checklist: [
        { item: "Digital BP Monitor & Cuff", status: "PASS", detail: "Present and intact in main compartment.", action: "Ready for household visit." },
        { item: "ORS & Iron-Folic Stock", status: "PASS", detail: "Sealed packets detected.", action: "Verify count >= 10 before departure." },
        { item: "Medicine Expiry & Thermometer", status: "CHECK", detail: "Label too small / obscured in frame.", action: "Hold strip closer to camera for expiry scan." },
      ],
      report_summary: "ASHA field kit primary instruments verified; close-up verification requested for medicine expiry labels before field dispatch.",
      mode: "demo_simulation",
      model: "browser-demo-mode",
      timestamp: new Date().toISOString(),
    };
  }

  if (domain === "safety" || /fire|extinguisher|helmet|ppe|safety|site|construction/.test(lower)) {
    return {
      needs_clarification: false,
      scenario_title: "Site PPE & Fire Safety Inspection",
      overall_status: "ACTION_REQUIRED",
      confidence: 0.94,
      spoken_reply_hinglish:
        "Helmet aur safety vest theek hai, lekin fire extinguisher ka pressure gauge green zone ke paas low lag raha hai aur inspection tag missing hai. Kripya safety supervisor ko alert bhejein.",
      detected_observations: [
        "Safety helmet and reflective vest present on workstation.",
        "ABC Fire Extinguisher mounted on pillar.",
        "Inspection tag missing and gauge requires close verification.",
      ],
      checklist: [
        { item: "PPE (Helmet & High-Vis Vest)", status: "PASS", detail: "Detected at entry point.", action: "Ensure chin strap is fastened." },
        { item: "Fire Extinguisher Mounting", status: "PASS", detail: "Unobstructed wall mount.", action: "Keep 1m clearance around cylinder." },
        { item: "Pressure Gauge & Inspection Tag", status: "FAIL", detail: "Monthly inspection tag missing / pressure needs refill check.", action: "Flag extinguisher #FE-04 for immediate safety refill." },
      ],
      report_summary: "PPE verified on site; fire extinguisher #FE-04 flagged for missing inspection tag and pressure check.",
      mode: "demo_simulation",
      model: "browser-demo-mode",
      timestamp: new Date().toISOString(),
    };
  }

  return {
    needs_clarification: false,
    scenario_title: "Electrical Distribution Panel & Earthing Audit",
    overall_status: "ACTION_REQUIRED",
    confidence: 0.93,
    spoken_reply_hinglish:
      "MCB breakers aur warning sticker theek dikh rahe hain, lekin niche earthing wire loose lag rahi hai aur Circuit 3 ka label missing hai. Pehle main switch OFF karein, phir earthing tight karke label lagayein.",
    detected_observations: [
      "Main isolator and 4-pole MCBs visible inside distribution box.",
      "High-voltage caution sticker intact on inner door.",
      "Green/yellow earthing terminal shows exposed loose strand.",
      "Circuit #3 breaker slot lacks circuit identification label.",
    ],
    checklist: [
      { item: "Main Isolator & MCB Alignment", status: "PASS", detail: "Breakers properly seated on DIN rail.", action: "No mechanical fault detected." },
      { item: "Warning Signage", status: "PASS", detail: "Shock hazard sticker visible.", action: "Keep panel door locked after maintenance." },
      { item: "Earthing Wire Termination", status: "FAIL", detail: "Loose copper strand near bottom earth busbar.", action: "Isolate power, re-crimp lug, and tighten earth terminal." },
      { item: "Circuit Labeling (Slot #3)", status: "CHECK", detail: "Label faded / missing on Circuit #3.", action: "Apply waterproof circuit tag before closing job." },
    ],
    report_summary: "Distribution board inspected via voice+vision copilot. Action required on loose earthing termination and missing Circuit #3 label prior to sign-off.",
    mode: "demo_simulation",
    model: "browser-demo-mode",
    timestamp: new Date().toISOString(),
  };
}

async function runInspection() {
  const transcript = els.transcriptInput.value.trim();
  if (!transcript && !state.imageDataUrl) {
    alert("Please speak/enter a Hinglish command or load a sample photo first.");
    return;
  }

  els.inspectBtn.disabled = true;
  els.inspectBtn.textContent = "Inspecting...";

  try {
    const resp = await fetch("/api/inspect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transcript,
        domain: state.domain,
        imageDataUrl: state.imageDataUrl,
        apiKey: state.apiKey,
      }),
    });
    if (!resp.ok) throw new Error("Static host mode");
    const data = await resp.json();
    renderResult(data);
  } catch {
    renderResult(clientSimulateInspection(transcript, state.domain, Boolean(state.imageDataUrl)));
  } finally {
    els.inspectBtn.disabled = false;
    els.inspectBtn.textContent = "Run Inspection Copilot";
  }
}

async function init() {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    applySession(saved);
  } catch {
    applySession(null);
  }

  try {
    const res = await fetch("/api/health");
    const health = await res.json();
    if (health.gemini_configured) {
      els.modeBadge.textContent = `Live Gemini (${health.model})`;
      els.modeBadge.className = "badge badge-live";
    }
  } catch {
    // keep default badge
  }

  try {
    const deckRes = await fetch("/api/deck");
    if (!deckRes.ok) throw new Error("Static host mode");
    const deckData = await deckRes.json();
    state.deckMarkdown = deckData.markdown || FALLBACK_DECK_MARKDOWN;
    renderDeckSlides(state.deckMarkdown);
  } catch {
    state.deckMarkdown = FALLBACK_DECK_MARKDOWN;
    renderDeckSlides(state.deckMarkdown);
  }

  showPreviewImage(buildSampleImageDataUrl("electrical"));
  els.transcriptInput.value =
    "Bhaiya yeh electrical distribution box check karo, earthing aur MCB labels sahi hain kya?";
}

// Navigation bindings
[...els.tabBtns, ...els.mobileNavBtns, ...els.bottomNavBtns, ...els.goPageBtns, ...els.navLinks].forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    if (el.dataset.page) navigateTo(el.dataset.page);
  });
});

els.mobileMenuBtn.addEventListener("click", () => {
  const isHidden = els.mobileDrawer.classList.toggle("hidden");
  els.mobileMenuBtn.setAttribute("aria-expanded", String(!isHidden));
});

els.tryScenarioBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const dom = btn.dataset.domain;
    setDomain(dom);
    showPreviewImage(buildSampleImageDataUrl(dom));
    const defaults = {
      electrical: "Bhaiya yeh electrical distribution box check karo, earthing aur MCB labels sahi hain kya?",
      safety: "Site pe helmet, safety vest aur fire extinguisher FE-04 ka status verify kar do.",
      health: "Asha worker kit mein BP monitor, ORS aur dawai ki expiry check kar do.",
    };
    els.transcriptInput.value = defaults[dom] || "";
    navigateTo("copilot");
  });
});

els.domainBtns.forEach((btn) => {
  btn.addEventListener("click", () => setDomain(btn.dataset.domain));
});

els.settingsToggleBtn.addEventListener("click", () => {
  els.settingsDrawer.classList.toggle("hidden");
});

els.saveKeyBtn.addEventListener("click", () => {
  state.apiKey = els.apiKeyInput.value.trim();
  if (state.apiKey) {
    els.modeBadge.textContent = "Live Gemini";
    els.modeBadge.className = "badge badge-live";
  } else {
    els.modeBadge.textContent = "Demo Mode";
    els.modeBadge.className = "badge badge-sim";
  }
  els.settingsDrawer.classList.add("hidden");
});

els.startCamBtn.addEventListener("click", startCamera);
els.snapCamBtn.addEventListener("click", captureFrame);

els.fileInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => showPreviewImage(reader.result);
  reader.readAsDataURL(file);
});

els.sampleBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const kind = btn.dataset.sample;
    setDomain(kind);
    showPreviewImage(buildSampleImageDataUrl(kind));
  });
});

els.presetChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const dom = chip.dataset.domain;
    setDomain(dom);
    els.transcriptInput.value = chip.dataset.text;
    if (chip.classList.contains("preset-warn")) {
      state.imageDataUrl = null;
      els.previewImage.classList.add("hidden");
      els.mediaPlaceholder.classList.remove("hidden");
    } else {
      showPreviewImage(buildSampleImageDataUrl(dom));
    }
  });
});

els.micBtn.addEventListener("click", toggleMic);
els.inspectBtn.addEventListener("click", runInspection);
els.speakAgainBtn.addEventListener("click", () => {
  if (state.lastResult) speakText(state.lastResult.spoken_reply_hinglish);
});
els.downloadJsonBtn.addEventListener("click", () => {
  if (!state.lastResult) return;
  const blob = new Blob([JSON.stringify(state.lastResult, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sahayaksight-report-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
});
els.printReportBtn.addEventListener("click", () => window.print());
els.copyDeckBtn.addEventListener("click", async () => {
  if (!state.deckMarkdown) return;
  await navigator.clipboard.writeText(state.deckMarkdown);
  els.copyDeckBtn.textContent = "Copied!";
  setTimeout(() => (els.copyDeckBtn.textContent = "Copy All Slide Text"), 1500);
});

// Auth bindings
els.authTabLogin.addEventListener("click", () => setAuthMode("login"));
els.authTabSignup.addEventListener("click", () => setAuthMode("signup"));

els.loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = els.loginEmail.value.trim().toLowerCase();
  const password = els.loginPassword.value;
  const users = loadUsers();
  const match = users.find((u) => u.email === email && u.password === password);
  if (!match) {
    showAuthError("Account not found or wrong password. Try Sign Up or Continue as Guest.");
    return;
  }
  showAuthError("");
  applySession({ name: match.name, email: match.email, role: match.role });
});

els.signupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = els.signupName.value.trim();
  const role = els.signupRole.value;
  const email = els.signupEmail.value.trim().toLowerCase();
  const password = els.signupPassword.value;
  const users = loadUsers();
  if (users.some((u) => u.email === email)) {
    showAuthError("An account with this email already exists. Please Log In.");
    return;
  }
  users.push({ name, role, email, password });
  saveUsers(users);
  showAuthError("");
  applySession({ name, email, role });
});

els.guestAccessBtn.addEventListener("click", () => {
  applySession({ name: "Guest / Judge", email: "guest@sahayaksight.local", role: "Judge" });
});

[els.logoutBtn, els.mobileLogoutBtn].forEach((btn) => {
  if (btn) btn.addEventListener("click", () => applySession(null));
});

init();
