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
};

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
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || "Inspection failed");
    renderResult(data);
  } catch (err) {
    alert(`Error: ${err.message}`);
  } finally {
    els.inspectBtn.disabled = false;
    els.inspectBtn.textContent = "Run Inspection Copilot";
  }
}

async function init() {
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
    const deckData = await deckRes.json();
    state.deckMarkdown = deckData.markdown || "";
    renderDeckSlides(state.deckMarkdown);
  } catch {
    els.deckSlidesGrid.innerHTML = `<div class="card">Could not load ROUND1_PITCH_DECK.md.</div>`;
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

init();
