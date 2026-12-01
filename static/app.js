const state = {
  user: null,
  metadata: null,
  taxonomyMap: {},
  groundTruth: null,
  history: [],
  dataset: {
    offset: 0,
    limit: 8,
    total: 0,
    loaded: false,
  },
  evalLoaded: false,
};

const els = {
  landingScreen: document.getElementById("landingScreen"),
  landingLoginBtn: document.getElementById("landingLoginBtn"),
  landingRegisterBtn: document.getElementById("landingRegisterBtn"),
  landingStartBtn: document.getElementById("landingStartBtn"),
  authBackBtn: document.getElementById("authBackBtn"),

  authScreen: document.getElementById("authScreen"),
  appShell: document.getElementById("appShell"),
  authTabLogin: document.getElementById("authTabLogin"),
  authTabRegister: document.getElementById("authTabRegister"),
  loginForm: document.getElementById("loginForm"),
  registerForm: document.getElementById("registerForm"),
  loginUsername: document.getElementById("loginUsername"),
  loginPassword: document.getElementById("loginPassword"),
  regFullName: document.getElementById("regFullName"),
  regUsername: document.getElementById("regUsername"),
  regPassword: document.getElementById("regPassword"),
  authInfo: document.getElementById("authInfo"),
  authError: document.getElementById("authError"),
  loginSubmitBtn: document.getElementById("loginSubmitBtn"),
  registerSubmitBtn: document.getElementById("registerSubmitBtn"),

  sideLinks: document.querySelectorAll(".side-link"),
  pages: document.querySelectorAll(".page-section"),
  navHistoryCount: document.getElementById("navHistoryCount"),
  sidebarUserName: document.getElementById("sidebarUserName"),
  sidebarUserHandle: document.getElementById("sidebarUserHandle"),
  logoutBtn: document.getElementById("logoutBtn"),
  sidebar: document.querySelector(".sidebar"),
  mobileMenuBtn: document.getElementById("mobileMenuBtn"),
  drawerBackdrop: document.getElementById("drawerBackdrop"),

  welcomeText: document.getElementById("welcomeText"),
  dashAcc: document.getElementById("dashAcc"),
  dashAuc: document.getElementById("dashAuc"),
  dashRows: document.getElementById("dashRows"),
  dashHistoryCount: document.getElementById("dashHistoryCount"),
  dashRecentEmpty: document.getElementById("dashRecentEmpty"),
  dashRecentWrap: document.getElementById("dashRecentWrap"),
  dashRecentBody: document.getElementById("dashRecentBody"),
  dashChartEmpty: document.getElementById("dashChartEmpty"),
  dashChartWrap: document.getElementById("dashChartWrap"),
  dashHistoryChart: document.getElementById("dashHistoryChart"),
  goPredictBtn: document.getElementById("goPredictBtn"),
  goHistoryBtn: document.getElementById("goHistoryBtn"),

  divisionSelect: document.getElementById("divisionSelect"),
  departmentSelect: document.getElementById("departmentSelect"),
  classSelect: document.getElementById("classSelect"),
  ageInput: document.getElementById("ageInput"),
  feedbackInput: document.getElementById("feedbackInput"),
  titleInput: document.getElementById("titleInput"),
  reviewInput: document.getElementById("reviewInput"),
  reviewCounter: document.getElementById("reviewCounter"),
  errAge: document.getElementById("errAge"),
  errFeedback: document.getElementById("errFeedback"),
  errReview: document.getElementById("errReview"),
  formError: document.getElementById("formError"),
  predictForm: document.getElementById("predictForm"),
  predictBtn: document.getElementById("predictBtn"),

  groundTruthBanner: document.getElementById("groundTruthBanner"),
  resultEmpty: document.getElementById("resultEmpty"),
  resultBody: document.getElementById("resultBody"),
  verdictBox: document.getElementById("verdictBox"),
  verdictStatus: document.getElementById("verdictStatus"),
  verdictPct: document.getElementById("verdictPct"),
  verdictSentence: document.getElementById("verdictSentence"),
  probBarFill: document.getElementById("probBarFill"),
  prob0Val: document.getElementById("prob0Val"),
  prob1Val: document.getElementById("prob1Val"),
  oovBanner: document.getElementById("oovBanner"),
  highlightedReview: document.getElementById("highlightedReview"),
  featureContribBox: document.getElementById("featureContribBox"),
  featureContribGrid: document.getElementById("featureContribGrid"),
  styleAdviceBox: document.getElementById("styleAdviceBox"),
  styleAdviceTitle: document.getElementById("styleAdviceTitle"),
  styleSwatchRow: document.getElementById("styleSwatchRow"),
  styleAdviceText: document.getElementById("styleAdviceText"),
  savedConfirm: document.getElementById("savedConfirm"),
  openHistoryFromResult: document.getElementById("openHistoryFromResult"),

  historyEmpty: document.getElementById("historyEmpty"),
  historyTableWrap: document.getElementById("historyTableWrap"),
  historyTableBody: document.getElementById("historyTableBody"),
  historySearchInput: document.getElementById("historySearchInput"),
  historyStatusFilter: document.getElementById("historyStatusFilter"),
  exportHistoryCsvBtn: document.getElementById("exportHistoryCsvBtn"),
  clearHistoryBtn: document.getElementById("clearHistoryBtn"),
  toastContainer: document.getElementById("toastContainer"),

  confusionMatrixBox: document.getElementById("confusionMatrixBox"),
  deptBreakdownBox: document.getElementById("deptBreakdownBox"),
  ageBreakdownBox: document.getElementById("ageBreakdownBox"),
  printEvalBtn: document.getElementById("printEvalBtn"),
  classRatioChart: document.getElementById("classRatioChart"),
  topFeaturesChart: document.getElementById("topFeaturesChart"),
  filterDepartment: document.getElementById("filterDepartment"),
  filterLabel: document.getElementById("filterLabel"),
  filterSearch: document.getElementById("filterSearch"),
  datasetCountInfo: document.getElementById("datasetCountInfo"),
  sampleGrid: document.getElementById("sampleGrid"),
  prevPageBtn: document.getElementById("prevPageBtn"),
  nextPageBtn: document.getElementById("nextPageBtn"),
  pageIndicator: document.getElementById("pageIndicator"),
};

function pct(val) {
  return `${(val * 100).toFixed(1)}%`;
}

function showToast(message, type = "success") {
  if (!els.toastContainer) return;
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  els.toastContainer.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3000);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function formatTime(iso) {
  if (els.printEvalBtn) {
    els.printEvalBtn.addEventListener("click", () => window.print());
  }

  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function setAuthMode(mode) {
  const isLogin = mode === "login";
  els.authTabLogin.classList.toggle("is-active", isLogin);
  els.authTabRegister.classList.toggle("is-active", !isLogin);
  els.loginForm.hidden = !isLogin;
  els.registerForm.hidden = isLogin;
  els.authError.hidden = true;
}

function showLandingScreen() {
  state.user = null;
  state.metadata = null;
  state.history = [];
  state.groundTruth = null;
  state.dataset.loaded = false;
  state.evalLoaded = false;

  els.appShell.hidden = true;
  els.authScreen.hidden = true;
  els.landingScreen.hidden = false;
}

function showAuthScreen(infoMessage = "", mode = "login") {
  state.user = null;
  state.metadata = null;
  state.history = [];
  state.groundTruth = null;
  state.dataset.loaded = false;
  state.evalLoaded = false;

  els.landingScreen.hidden = true;
  els.appShell.hidden = true;
  els.authScreen.hidden = false;
  setAuthMode(mode);
  els.authError.hidden = true;
  if (infoMessage) {
    els.authInfo.textContent = infoMessage;
    els.authInfo.hidden = false;
  } else {
    els.authInfo.hidden = true;
  }
}

function switchPage(pageName) {
  els.sideLinks.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.page === pageName);
  });
  els.pages.forEach((sec) => {
    sec.hidden = sec.id !== `page-${pageName}`;
  });

  if (els.sidebar) els.sidebar.classList.remove("is-open");
  if (els.drawerBackdrop) els.drawerBackdrop.hidden = true;

  if (pageName === "data") {
    if (!state.evalLoaded) loadEvaluation();
    if (!state.dataset.loaded) loadDatasetSamples();
  }
}

function populateSelects() {
  const divs = state.metadata.taxonomy;
  els.divisionSelect.innerHTML = divs
    .map((d) => `<option value="${escapeHtml(d.value)}">${escapeHtml(d.label)}</option>`)
    .join("");

  const deptSet = new Set();
  divs.forEach((d) => Object.keys(d.departments).forEach((k) => deptSet.add(k)));
  const deptLabels = state.metadata.department_labels || {};

  els.filterDepartment.innerHTML =
    `<option value="">Semua Kategori</option>` +
    Array.from(deptSet)
      .sort()
      .map((dept) => `<option value="${escapeHtml(dept)}">${escapeHtml(deptLabels[dept] || dept)}</option>`)
      .join("");
}

function syncDepartmentAndClass(preferredDept = null, preferredClass = null) {
  const divVal = els.divisionSelect.value;
  const deptsObj = state.taxonomyMap[divVal] || {};
  const deptKeys = Object.keys(deptsObj);
  const deptLabels = state.metadata.department_labels || {};

  els.departmentSelect.innerHTML = deptKeys
    .map((dept) => `<option value="${escapeHtml(dept)}">${escapeHtml(deptLabels[dept] || dept)}</option>`)
    .join("");

  if (preferredDept && deptKeys.includes(preferredDept)) {
    els.departmentSelect.value = preferredDept;
  }
  syncClassOnly(preferredClass);
}

function syncClassOnly(preferredClass = null) {
  const divVal = els.divisionSelect.value;
  const deptVal = els.departmentSelect.value;
  const classes = state.taxonomyMap[divVal]?.[deptVal] || [];

  els.classSelect.innerHTML = classes
    .map((c) => `<option value="${escapeHtml(c.value)}">${escapeHtml(c.label)}</option>`)
    .join("");

  if (preferredClass && classes.some((c) => c.value === preferredClass)) {
    els.classSelect.value = preferredClass;
  }
}

function updateReviewCounter() {
  const text = els.reviewInput.value.trim();
  const words = text ? text.split(/\s+/).length : 0;
  els.reviewCounter.textContent = `${words} kata`;
}

function clearFieldErrors() {
  els.errAge.hidden = true;
  els.errFeedback.hidden = true;
  els.errReview.hidden = true;
  els.formError.hidden = true;
}

function applyInputToForm(data, { groundTruth = null } = {}) {
  state.groundTruth = groundTruth;
  els.divisionSelect.value = data.division_name;
  syncDepartmentAndClass(data.department_name, data.class_name);
  els.ageInput.value = data.age;
  els.feedbackInput.value = data.positive_feedback_count;
  els.titleInput.value = data.title || "";
  els.reviewInput.value = data.review_text || "";
  clearFieldErrors();
  updateReviewCounter();
}

function buildHighlightedReviewHtml(text, highlightTerms) {
  if (!text) return "";
  if (!highlightTerms || !highlightTerms.length) return escapeHtml(text);

  const weightMap = new Map();
  highlightTerms.forEach((item) => {
    const key = item.term.toLowerCase();
    const existing = weightMap.get(key);
    if (!existing || Math.abs(item.contribution) > Math.abs(existing.c)) {
      weightMap.set(key, { pol: item.contribution >= 0 ? "pos" : "neg", c: item.contribution });
    }
  });

  const terms = Array.from(weightMap.keys()).sort((a, b) => b.length - a.length);
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const regex = new RegExp(`\\b(${escaped.join("|")})\\b`, "gi");

  let result = "";
  let lastIndex = 0;
  for (const match of text.matchAll(regex)) {
    const idx = match.index ?? 0;
    result += escapeHtml(text.slice(lastIndex, idx));
    const matched = match[0];
    const info = weightMap.get(matched.toLowerCase());
    result += info
      ? `<mark class="hl-token ${info.pol}">${escapeHtml(matched)}</mark>`
      : escapeHtml(matched);
    lastIndex = idx + matched.length;
  }
  result += escapeHtml(text.slice(lastIndex));
  return result;
}

function renderPrediction(res, savedToDb) {
  els.resultEmpty.hidden = true;
  els.resultBody.hidden = false;

  const isPos = res.prediction === 1;
  const p1 = res.probabilities.recommended;
  const p0 = res.probabilities.not_recommended;
  const shownProb = isPos ? p1 : p0;

  if (state.groundTruth !== null) {
    const match = state.groundTruth.recommended_ind === res.prediction;
    const actualText =
      state.groundTruth.recommended_ind === 1 ? "Direkomendasikan" : "Tidak Direkomendasikan";
    els.groundTruthBanner.hidden = false;
    els.groundTruthBanner.className = `gt-tag ${match ? "is-match" : "is-mismatch"}`;
    els.groundTruthBanner.textContent = match
      ? `Sesuai label asli dataset (${actualText} · ${state.groundTruth.rating}★)`
      : `Berbeda dari label asli dataset (${actualText} · ${state.groundTruth.rating}★)`;
  } else {
    els.groundTruthBanner.hidden = true;
  }

  els.verdictBox.className = `verdict-box ${isPos ? "is-pos" : "is-neg"}`;
  els.verdictStatus.textContent = isPos ? "DIREKOMENDASIKAN" : "TIDAK DIREKOMENDASIKAN";
  els.verdictPct.textContent = pct(shownProb);
  els.verdictSentence.textContent = isPos
    ? `Model memprediksi ulasan ini mengarah pada rekomendasi positif (${res.confidence_level}).`
    : `Model memprediksi ulasan ini mengarah pada keluhan / tidak direkomendasikan (${res.confidence_level}).`;

  els.probBarFill.style.width = `${(p1 * 100).toFixed(1)}%`;
  els.prob0Val.textContent = pct(p0);
  els.prob1Val.textContent = pct(p1);

  els.oovBanner.hidden = !res.diagnostics.oov_warning;
  els.highlightedReview.innerHTML = buildHighlightedReviewHtml(
    res.full_review,
    res.summary.highlight_terms
  );
  renderFeatureContributions(res.summary);
  renderStyleAdvice(isPos, els.departmentSelect.value);
  els.savedConfirm.hidden = !savedToDb;
}

function renderFeatureContributions(summary) {
  if (!els.featureContribBox || !els.featureContribGrid || !summary) return;
  const items = [
    { label: "Teks Ulasan", val: Number(summary.text_net_contribution || 0) },
    { label: "Kategori", val: Number(summary.category_net_contribution || 0) },
    { label: "Usia & Vote", val: Number(summary.numeric_net_contribution || 0) },
  ];
  els.featureContribGrid.innerHTML = items
    .map((it) => {
      const cls = it.val >= 0 ? "pos" : "neg";
      const sign = it.val >= 0 ? "+" : "";
      return `
        <div class="contrib-item">
          <span>${escapeHtml(it.label)}</span>
          <strong class="${cls}">${sign}${it.val.toFixed(2)}</strong>
        </div>
      `;
    })
    .join("");
  els.featureContribBox.hidden = false;
}

function renderStyleAdvice(isRecommended, department) {
  if (!els.styleAdviceBox) return;

  const palettes = {
    Dresses: [
      { name: "Emerald", hex: "#047857" },
      { name: "Champagne", hex: "#e7d7c1" },
      { name: "Navy", hex: "#1e3a8a" },
      { name: "Burgundy", hex: "#881337" },
    ],
    Tops: [
      { name: "Ivory", hex: "#f5f5f4" },
      { name: "Sage", hex: "#84a98c" },
      { name: "Dusty Rose", hex: "#d4a5a5" },
      { name: "Charcoal", hex: "#334155" },
    ],
    Bottoms: [
      { name: "Denim", hex: "#3b82f6" },
      { name: "Khaki", hex: "#c2b280" },
      { name: "Hitam", hex: "#0f172a" },
      { name: "Olive", hex: "#4d7c0f" },
    ],
    Jackets: [
      { name: "Camel", hex: "#b45309" },
      { name: "Espresso", hex: "#451a03" },
      { name: "Slate", hex: "#475569" },
      { name: "Cream", hex: "#fef3c7" },
    ],
    Intimate: [
      { name: "Soft Pink", hex: "#fbcfe8" },
      { name: "Pearl", hex: "#f8fafc" },
      { name: "Mauve", hex: "#a855f7" },
      { name: "Mocha", hex: "#78350f" },
    ],
  };

  const swatches = palettes[department] || palettes.Tops;
  const classTerm = (els.classSelect?.value || department || "fashion").toLowerCase();
  els.styleSwatchRow.innerHTML = swatches
    .map((s) => {
      const q = encodeURIComponent(`${s.name} ${classTerm} women outfit style`);
      const href = `https://www.pinterest.com/search/pins/?q=${q}`;
      return `
        <a class="swatch-item" href="${href}" target="_blank" rel="noopener noreferrer" title="Lihat inspirasi ${escapeHtml(s.name)} di Pinterest">
          <i class="swatch-dot" style="background:${s.hex}"></i>
          <span>${escapeHtml(s.name)}</span>
          <span class="swatch-ext" aria-hidden="true">↗</span>
        </a>
      `;
    })
    .join("");

  if (isRecommended) {
    els.styleAdviceTitle.textContent = "Rekomendasi Warna & Inspirasi Style";
    els.styleAdviceText.textContent =
      "Padukan dengan aksesori netral, tas kecil senada, atau outerwear ringan untuk tampilan yang lebih rapi dan elegan.";
  } else {
    els.styleAdviceTitle.textContent = "Saran Alternatif Style & Ukuran";
    els.styleAdviceText.textContent =
      "Pertimbangkan bahan yang lebih lembut dan menyerap keringat, potongan yang lebih nyaman, atau naikkan satu ukuran agar lebih pas di badan.";
  }

  els.styleAdviceBox.hidden = false;
}

function renderHistoryViews() {
  const count = state.history.length;
  els.dashHistoryCount.textContent = String(count);
  els.navHistoryCount.textContent = String(count);

  const clsLabels = state.metadata?.class_labels || {};

  // Dashboard 5 terbaru
  if (!count) {
    els.dashRecentEmpty.hidden = false;
    els.dashRecentWrap.hidden = true;
  } else {
    els.dashRecentEmpty.hidden = true;
    els.dashRecentWrap.hidden = false;
    els.dashRecentBody.innerHTML = state.history
      .slice(0, 5)
      .map((item) => {
        const isPos = item.prediction === 1;
        const snippet = item.title || item.review_text;
        return `
          <tr>
            <td>${escapeHtml(formatTime(item.created_at))}</td>
            <td>${escapeHtml(clsLabels[item.class_name] || item.class_name)}</td>
            <td class="td-snippet">${escapeHtml(snippet)}</td>
            <td><span class="badge-pill ${isPos ? "pos" : "neg"}">${isPos ? "Direkomendasikan" : "Tidak"}</span></td>
            <td>${pct(item.confidence)}</td>
          </tr>
        `;
      })
      .join("");
  }

  // Dashboard grafik proporsi riwayat user
  renderDashboardHistoryChart();

  // Halaman Riwayat lengkap (dengan filter & pencarian)
  const query = (els.historySearchInput?.value || "").trim().toLowerCase();
  const statusFilter = els.historyStatusFilter?.value ?? "";
  const filteredHistory = state.history
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => {
      if (statusFilter !== "" && String(item.prediction) !== statusFilter) return false;
      if (query) {
        const hay = `${item.title || ""} ${item.review_text || ""} ${item.class_name || ""} ${item.department_name || ""}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

  if (!count) {
    els.historyEmpty.hidden = false;
    els.historyTableWrap.hidden = true;
    els.exportHistoryCsvBtn.hidden = true;
    els.clearHistoryBtn.hidden = true;
  } else {
    els.historyEmpty.hidden = filteredHistory.length > 0;
    els.historyTableWrap.hidden = filteredHistory.length === 0;
    els.exportHistoryCsvBtn.hidden = false;
    els.clearHistoryBtn.hidden = false;
    els.historyTableBody.innerHTML = filteredHistory
      .map(({ item, idx }) => {
        const isPos = item.prediction === 1;
        const snippet = item.title || item.review_text;
        return `
          <tr>
            <td>${escapeHtml(formatTime(item.created_at))}</td>
            <td>${escapeHtml(clsLabels[item.class_name] || item.class_name)}</td>
            <td class="td-snippet" title="${escapeHtml(item.review_text)}">${escapeHtml(snippet)}</td>
            <td>${item.age} thn / ${item.positive_feedback_count}</td>
            <td><span class="badge-pill ${isPos ? "pos" : "neg"}">${isPos ? "Direkomendasikan" : "Tidak"}</span></td>
            <td>${pct(item.confidence)}</td>
            <td>
              <div class="row-actions">
                <button type="button" class="btn-chip reload-hist-btn" data-idx="${idx}">Buka</button>
                <button type="button" class="btn-chip del-hist-btn" data-id="${item.id}">Hapus</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }
}

let dashHistoryChartInstance = null;

function renderDashboardHistoryChart() {
  if (!els.dashChartEmpty || !els.dashChartWrap) return;
  if (!state.history.length) {
    els.dashChartEmpty.hidden = false;
    els.dashChartWrap.hidden = true;
    return;
  }
  els.dashChartEmpty.hidden = true;
  els.dashChartWrap.hidden = false;
  if (typeof Chart === "undefined") return;

  const posCount = state.history.filter((x) => x.prediction === 1).length;
  const negCount = state.history.length - posCount;

  if (dashHistoryChartInstance) dashHistoryChartInstance.destroy();
  dashHistoryChartInstance = new Chart(els.dashHistoryChart, {
    type: "doughnut",
    data: {
      labels: ["Direkomendasikan", "Tidak Direkomendasikan"],
      datasets: [
        {
          data: [posCount, negCount],
          backgroundColor: ["#047857", "#dc2626"],
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "62%",
      plugins: {
        legend: {
          position: "bottom",
          labels: { boxWidth: 12, padding: 12 },
        },
      },
    },
  });
}

async function fetchHistory() {
  const resp = await fetch("/api/history?limit=50");
  if (resp.status === 401) {
    showAuthScreen("Sesi berakhir. Silakan login kembali.");
    return;
  }
  const data = await resp.json();
  state.history = data.items || [];
  renderHistoryViews();
}

function validateFormInputs() {
  clearFieldErrors();
  let ok = true;

  const age = Number.parseInt(els.ageInput.value, 10);
  const feedback = Number.parseInt(els.feedbackInput.value, 10);
  const title = els.titleInput.value.trim();
  const reviewText = els.reviewInput.value.trim();
  const combined = `${title} ${reviewText}`.trim();

  if (!Number.isInteger(age) || age < 15 || age > 100) {
    els.errAge.textContent = "Harus angka 15–100.";
    els.errAge.hidden = false;
    ok = false;
  }
  if (!Number.isInteger(feedback) || feedback < 0 || feedback > 500) {
    els.errFeedback.textContent = "Harus angka 0–500.";
    els.errFeedback.hidden = false;
    ok = false;
  }
  if (combined.length < 3) {
    els.errReview.textContent = "Tulis ulasan minimal 3 karakter.";
    els.errReview.hidden = false;
    ok = false;
  }

  return ok
    ? {
        age,
        positive_feedback_count: feedback,
        division_name: els.divisionSelect.value,
        department_name: els.departmentSelect.value,
        class_name: els.classSelect.value,
        title,
        review_text: reviewText,
      }
    : null;
}

async function runPrediction(saveToDb = true) {
  const payload = validateFormInputs();
  if (!payload) return;

  payload.save_history = saveToDb;
  els.predictBtn.disabled = true;
  els.predictBtn.querySelector(".btn-label").textContent = "Memproses…";

  if (els.printEvalBtn) {
    els.printEvalBtn.addEventListener("click", () => window.print());
  }

  try {
    const resp = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (resp.status === 401) {
      showAuthScreen("Sesi Anda berakhir. Silakan login kembali.");
      return;
    }
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.detail || "Gagal memproses prediksi.");
    renderPrediction(data, Boolean(data.history_entry));
    if (data.history_entry) {
      state.history.unshift(data.history_entry);
      renderHistoryViews();
      showToast("Prediksi berhasil disimpan ke Riwayat.");
    }
  } catch (err) {
    els.formError.textContent = err.message;
    els.formError.hidden = false;
  } finally {
    els.predictBtn.disabled = false;
    els.predictBtn.querySelector(".btn-label").textContent = "Prediksi Sekarang";
  }
}

async function loadRandomSample() {
  els.fillRandomBtn.disabled = true;
  if (els.printEvalBtn) {
    els.printEvalBtn.addEventListener("click", () => window.print());
  }

  try {
    const resp = await fetch("/api/dataset/random");
    if (resp.status === 401) {
      showAuthScreen("Sesi berakhir. Silakan login kembali.");
      return;
    }
    const row = await resp.json();
    applyInputToForm(row, {
      groundTruth: { recommended_ind: row.recommended_ind, rating: row.rating },
    });
  } finally {
    els.fillRandomBtn.disabled = false;
  }
}

async function loadEvaluation() {
  els.confusionMatrixBox.innerHTML = `<div class="skeleton-block tall"></div><div class="skeleton-block"></div>`;
  els.deptBreakdownBox.innerHTML = `<div class="skeleton-block"></div><div class="skeleton-block"></div><div class="skeleton-block"></div>`;
  const resp = await fetch("/api/evaluation");
  if (resp.status === 401) return;
  const ev = await resp.json();
  state.evalLoaded = true;

  const cm = ev.confusion_matrix;
  els.confusionMatrixBox.innerHTML = `
    <div class="cm-grid">
      <div></div>
      <div class="cm-head">Tebakan: Tidak</div>
      <div class="cm-head">Tebakan: Ya</div>
      <div class="cm-head">Asli: Tidak</div>
      <div class="cm-cell hit"><strong>${cm.tn}</strong><span>Benar</span></div>
      <div class="cm-cell miss"><strong>${cm.fp}</strong><span>Salah Ya</span></div>
      <div class="cm-head">Asli: Ya</div>
      <div class="cm-cell miss"><strong>${cm.fn}</strong><span>Salah Tidak</span></div>
      <div class="cm-cell hit"><strong>${cm.tp}</strong><span>Benar</span></div>
    </div>
  `;

  els.deptBreakdownBox.innerHTML = ev.department_breakdown
    .map(
      (d) => `
      <div class="dept-bar-row">
        <div class="dept-bar-top">
          <strong>${escapeHtml(d.department_label || d.department)}</strong>
          <span>${d.count.toLocaleString("id-ID")} ulasan (${pct(d.recommended_rate)} Ya)</span>
        </div>
        <div class="dept-bar-track">
          <div class="dept-bar-fill" style="width:${(d.recommended_rate * 100).toFixed(1)}%"></div>
        </div>
      </div>
    `
    )
    .join("");

  if (els.ageBreakdownBox && Array.isArray(ev.age_breakdown)) {
    els.ageBreakdownBox.innerHTML = ev.age_breakdown
      .map(
        (a) => `
        <div class="dept-bar-row">
          <div class="dept-bar-top">
            <strong>${escapeHtml(a.segment)}</strong>
            <span>${a.count.toLocaleString("id-ID")} ulasan (${pct(a.recommended_rate)} Ya)</span>
          </div>
          <div class="dept-bar-track">
            <div class="dept-bar-fill" style="width:${(a.recommended_rate * 100).toFixed(1)}%"></div>
          </div>
        </div>
      `
      )
      .join("");
  }

  renderEvaluationCharts(ev);
}

let classRatioChartInstance = null;
let topFeaturesChartInstance = null;

function renderEvaluationCharts(ev) {
  if (typeof Chart === "undefined") return;

  if (classRatioChartInstance) classRatioChartInstance.destroy();
  if (topFeaturesChartInstance) topFeaturesChartInstance.destroy();

  classRatioChartInstance = new Chart(els.classRatioChart, {
    type: "doughnut",
    data: {
      labels: ["Direkomendasikan", "Tidak Direkomendasikan"],
      datasets: [
        {
          data: [ev.dataset.recommended_count, ev.dataset.not_recommended_count],
          backgroundColor: ["#047857", "#dc2626"],
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "62%",
      plugins: {
        legend: {
          position: "bottom",
          labels: { boxWidth: 12, padding: 14 },
        },
      },
    },
  });

  const posTop = (ev.top_features?.positive || []).slice(0, 7);
  const negTop = (ev.top_features?.negative || []).slice(0, 7).reverse();
  const combined = [...posTop, ...negTop];

  topFeaturesChartInstance = new Chart(els.topFeaturesChart, {
    type: "bar",
    data: {
      labels: combined.map((item) => item.term),
      datasets: [
        {
          label: "Bobot Koefisien",
          data: combined.map((item) => item.weight),
          backgroundColor: combined.map((item) => (item.weight >= 0 ? "#047857" : "#dc2626")),
          borderRadius: 4,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: {
          grid: { color: "#e2e8f0" },
        },
        y: {
          grid: { display: false },
        },
      },
    },
  });
}

async function loadDatasetSamples() {
  els.sampleGrid.innerHTML = `<div class="skeleton-block tall"></div><div class="skeleton-block tall"></div>`;
  const params = new URLSearchParams({
    limit: String(state.dataset.limit),
    offset: String(state.dataset.offset),
  });
  if (els.filterDepartment.value) params.set("department", els.filterDepartment.value);
  if (els.filterLabel.value !== "") params.set("recommended", els.filterLabel.value);
  if (els.filterSearch.value.trim()) params.set("search", els.filterSearch.value.trim());

  const resp = await fetch(`/api/dataset/samples?${params.toString()}`);
  if (resp.status === 401) return;
  const data = await resp.json();
  state.dataset.total = data.total;
  state.dataset.loaded = true;

  const start = data.total === 0 ? 0 : data.offset + 1;
  const end = Math.min(data.offset + data.items.length, data.total);
  els.datasetCountInfo.textContent = `${start}–${end} dari ${data.total.toLocaleString("id-ID")} ulasan`;
  els.pageIndicator.textContent = `Hal ${Math.floor(data.offset / data.limit) + 1}`;
  els.prevPageBtn.disabled = data.offset === 0;
  els.nextPageBtn.disabled = data.offset + data.limit >= data.total;

  els.sampleGrid.innerHTML = data.items
    .map(
      (row, idx) => `
      <div class="sample-item">
        <div class="sample-head">
          <span>${escapeHtml(row.department_label)} · ${escapeHtml(row.class_label)}</span>
          <span class="badge-pill ${row.recommended_ind === 1 ? "pos" : "neg"}">
            ${row.recommended_ind === 1 ? "Direkomendasikan" : "Tidak"} · ${row.rating}★
          </span>
        </div>
        <strong>${escapeHtml(row.title || "(Tanpa judul)")}</strong>
        <p class="sample-excerpt">${escapeHtml(row.review_text)}</p>
        <div class="sample-foot">
          <span>Usia ${row.age} thn · ${row.positive_feedback_count} vote</span>
          <button type="button" class="btn-chip use-sample-btn" data-idx="${idx}">Uji Ulasan</button>
        </div>
      </div>
    `
    )
    .join("");

  els.sampleGrid.querySelectorAll(".use-sample-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = data.items[Number(btn.dataset.idx)];
      applyInputToForm(row, {
        groundTruth: { recommended_ind: row.recommended_ind, rating: row.rating },
      });
      switchPage("predict");
      runPrediction(false);
    });
  });
}

async function enterApp(user) {
  state.user = user;
  els.landingScreen.hidden = true;
  els.authScreen.hidden = true;
  els.appShell.hidden = false;
  els.sidebarUserName.textContent = user.full_name;
  els.sidebarUserHandle.textContent = `@${user.username}`;
  els.welcomeText.textContent = `Halo ${user.full_name}, berikut ringkasan performa model AI saat ini.`;
  switchPage("dashboard");

  const resp = await fetch("/api/metadata");
  if (!resp.ok) {
    showAuthScreen("Gagal memuat model.");
    return;
  }
  state.metadata = await resp.json();
  state.taxonomyMap = {};
  state.metadata.taxonomy.forEach((item) => {
    state.taxonomyMap[item.value] = item.departments;
  });

  els.dashAcc.textContent = pct(state.metadata.metrics.accuracy);
  els.dashAuc.textContent = state.metadata.metrics.roc_auc.toFixed(4);
  els.dashRows.textContent = state.metadata.dataset_rows.toLocaleString("id-ID");

  populateSelects();
  syncDepartmentAndClass("Dresses", "Dresses");

  // Reset form hasil saat user baru masuk
  els.resultEmpty.hidden = false;
  els.resultBody.hidden = true;
  els.titleInput.value = "";
  els.reviewInput.value = "";
  els.ageInput.value = 28;
  els.feedbackInput.value = 2;
  clearFieldErrors();
  updateReviewCounter();

  await fetchHistory();
}

async function handleLogin(e) {
  e.preventDefault();
  els.authError.hidden = true;
  els.authInfo.hidden = true;

  const username = els.loginUsername.value.trim();
  const password = els.loginPassword.value;
  if (!username || !password) {
    els.authError.textContent = "Username dan password wajib diisi.";
    els.authError.hidden = false;
    return;
  }

  els.loginSubmitBtn.disabled = true;
  if (els.printEvalBtn) {
    els.printEvalBtn.addEventListener("click", () => window.print());
  }

  try {
    const resp = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.detail || "Login gagal.");
    await enterApp(data.user);
  } catch (err) {
    els.authError.textContent = err.message;
    els.authError.hidden = false;
  } finally {
    els.loginSubmitBtn.disabled = false;
  }
}

async function handleRegister(e) {
  e.preventDefault();
  els.authError.hidden = true;
  els.authInfo.hidden = true;

  const full_name = els.regFullName.value.trim();
  const username = els.regUsername.value.trim();
  const password = els.regPassword.value;

  if (username.length < 3 || password.length < 6) {
    els.authError.textContent = "Username min. 3 karakter dan password min. 6 karakter.";
    els.authError.hidden = false;
    return;
  }

  els.registerSubmitBtn.disabled = true;
  if (els.printEvalBtn) {
    els.printEvalBtn.addEventListener("click", () => window.print());
  }

  try {
    const resp = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name, username, password }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.detail || "Pendaftaran gagal.");
    await enterApp(data.user);
  } catch (err) {
    els.authError.textContent = err.message;
    els.authError.hidden = false;
  } finally {
    els.registerSubmitBtn.disabled = false;
  }
}

async function handleLogout() {
  await fetch("/api/auth/logout", { method: "POST" });
  els.loginPassword.value = "";
  showAuthScreen("Anda telah keluar dari sistem.");
}

async function init() {
  if (els.mobileMenuBtn && els.sidebar && els.drawerBackdrop) {
    els.mobileMenuBtn.addEventListener("click", () => {
      els.sidebar.classList.add("is-open");
      els.drawerBackdrop.hidden = false;
    });
    els.drawerBackdrop.addEventListener("click", () => {
      els.sidebar.classList.remove("is-open");
      els.drawerBackdrop.hidden = true;
    });
  }

  els.landingLoginBtn.addEventListener("click", () => showAuthScreen("", "login"));
  els.landingRegisterBtn.addEventListener("click", () => showAuthScreen("", "register"));
  els.landingStartBtn.addEventListener("click", () => showAuthScreen("", "login"));
  els.authBackBtn.addEventListener("click", showLandingScreen);

  els.authTabLogin.addEventListener("click", () => setAuthMode("login"));
  els.authTabRegister.addEventListener("click", () => setAuthMode("register"));
  els.loginForm.addEventListener("submit", handleLogin);
  els.registerForm.addEventListener("submit", handleRegister);
  els.logoutBtn.addEventListener("click", handleLogout);

  document.querySelectorAll(".demo-fill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setAuthMode("login");
      els.loginUsername.value = btn.dataset.user;
      els.loginPassword.value = btn.dataset.pass;
      els.loginForm.requestSubmit();
    });
  });

  els.sideLinks.forEach((btn) => {
    btn.addEventListener("click", () => switchPage(btn.dataset.page));
  });
  els.goPredictBtn.addEventListener("click", () => switchPage("predict"));
  els.goHistoryBtn.addEventListener("click", () => switchPage("history"));
  els.openHistoryFromResult.addEventListener("click", () => switchPage("history"));

  els.divisionSelect.addEventListener("change", () => {
    state.groundTruth = null;
    syncDepartmentAndClass(els.departmentSelect.value, els.classSelect.value);
  });
  els.departmentSelect.addEventListener("change", () => {
    state.groundTruth = null;
    syncClassOnly();
  });

  els.reviewInput.addEventListener("input", () => {
    state.groundTruth = null;
    updateReviewCounter();
  });
  els.titleInput.addEventListener("input", () => {
    state.groundTruth = null;
  });

  els.predictForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runPrediction(true);
  });

  els.historyTableBody.addEventListener("click", async (e) => {
    const delBtn = e.target.closest(".del-hist-btn");
    if (delBtn) {
      const id = Number(delBtn.dataset.id);
      const resp = await fetch(`/api/history/${id}`, { method: "DELETE" });
      if (resp.ok) {
        state.history = state.history.filter((x) => x.id !== id);
        renderHistoryViews();
        showToast("Item riwayat dihapus.");
      }
      return;
    }

    const reloadBtn = e.target.closest(".reload-hist-btn");
    if (reloadBtn) {
      const entry = state.history[Number(reloadBtn.dataset.idx)];
      if (entry) {
        applyInputToForm(entry);
        switchPage("predict");
        await runPrediction(false);
      }
    }
  });

  els.exportHistoryCsvBtn.addEventListener("click", () => {
    if (!state.history.length) return;
    const csvCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const headers = [
      "Waktu",
      "Division",
      "Department",
      "Class",
      "Usia",
      "Positive Feedback Count",
      "Judul Ulasan",
      "Isi Ulasan",
      "Status Prediksi",
      "Keyakinan (%)",
    ];
    const rows = state.history.map((item) => [
      formatTime(item.created_at),
      item.division_name,
      item.department_name,
      item.class_name,
      item.age,
      item.positive_feedback_count,
      item.title || "",
      item.review_text || "",
      item.prediction === 1 ? "Direkomendasikan" : "Tidak Direkomendasikan",
      (item.confidence * 100).toFixed(1),
    ]);
    const csvContent =
      "\uFEFF" + [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "riwayat-prediksi-ulasmode.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Riwayat berhasil diunduh ke CSV.");
  });

  if (els.historySearchInput) {
    els.historySearchInput.addEventListener("input", renderHistoryViews);
  }
  if (els.historyStatusFilter) {
    els.historyStatusFilter.addEventListener("change", renderHistoryViews);
  }

  let batchResults = [];
  if (els.batchTemplateBtn) {
    els.batchTemplateBtn.addEventListener("click", () => {
      const sample = [
        "age,positive_feedback_count,division_name,department_name,class_name,title,review_text",
        '28,2,General,Dresses,Dresses,"Nyaman dipakai","Bahannya lembut dan pas di badan."',
        '35,4,General,Tops,Blouses,"Kekecilan","Bahan tipis dan terlalu sempit, mau dikembalikan."',
      ].join("\r\n");
      const blob = new Blob(["\uFEFF" + sample], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "template-prediksi-ulasmode.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Template CSV berhasil diunduh.");
    });
  }

  function parseCsvRows(text) {
    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) return [];
    const splitLine = (line) => {
      const out = [];
      let cur = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = !inQuotes;
        } else if (ch === "," && !inQuotes) {
          out.push(cur.trim());
          cur = "";
        } else {
          cur += ch;
        }
      }
      out.push(cur.trim());
      return out;
    };
    const headers = splitLine(lines[0]).map((h) => h.toLowerCase());
    return lines.slice(1).map((line) => {
      const vals = splitLine(line);
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = vals[i] ?? "";
      });
      return obj;
    });
  }

  if (els.batchRunBtn) {
    els.batchRunBtn.addEventListener("click", async () => {
      const file = els.batchCsvInput?.files?.[0];
      if (!file) {
        showToast("Pilih file CSV terlebih dahulu.", "error");
        return;
      }
      const text = await file.text();
      const rows = parseCsvRows(text);
      if (!rows.length) {
        showToast("File CSV kosong atau format tidak sesuai.", "error");
        return;
      }

      els.batchRunBtn.disabled = true;
      els.batchRunBtn.textContent = "Memproses…";
      batchResults = [];
      let pos = 0;
      let neg = 0;

      for (const r of rows) {
        const payload = {
          age: Number.parseInt(r.age, 10) || 28,
          positive_feedback_count: Number.parseInt(r.positive_feedback_count, 10) || 0,
          division_name: r.division_name || "General",
          department_name: r.department_name || "Dresses",
          class_name: r.class_name || "Dresses",
          title: r.title || "",
          review_text: r.review_text || "",
          save_history: false,
        };
        if (els.printEvalBtn) {
    els.printEvalBtn.addEventListener("click", () => window.print());
  }

  try {
          const resp = await fetch("/api/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (resp.ok) {
            const res = await resp.json();
            if (res.prediction === 1) pos++;
            else neg++;
            batchResults.push({
              ...payload,
              status: res.label_id,
              confidence_pct: (res.confidence * 100).toFixed(1),
            });
          }
        } catch {
          // Lewati baris gagal
        }
      }

      els.batchRunBtn.disabled = false;
      els.batchRunBtn.textContent = "Proses CSV";
      els.batchTotalCount.textContent = String(batchResults.length);
      els.batchPosCount.textContent = `${pos} (${batchResults.length ? ((pos / batchResults.length) * 100).toFixed(1) : 0}%)`;
      els.batchNegCount.textContent = `${neg} (${batchResults.length ? ((neg / batchResults.length) * 100).toFixed(1) : 0}%)`;
      els.batchSummary.hidden = false;
      showToast(`Prediksi massal selesai (${batchResults.length} baris).`);
    });
  }

  if (els.batchDownloadBtn) {
    els.batchDownloadBtn.addEventListener("click", () => {
      if (!batchResults.length) return;
      const csvCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
      const headers = ["age", "positive_feedback_count", "division_name", "department_name", "class_name", "title", "review_text", "status_prediksi", "keyakinan_persen"];
      const lines = batchResults.map((r) => [r.age, r.positive_feedback_count, r.division_name, r.department_name, r.class_name, r.title, r.review_text, r.status, r.confidence_pct]);
      const csv = "\uFEFF" + [headers, ...lines].map((row) => row.map(csvCell).join(",")).join("\r\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "hasil-prediksi-massal-ulasmode.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Hasil prediksi massal berhasil diunduh.");
    });
  }

  els.clearHistoryBtn.addEventListener("click", async () => {
    const resp = await fetch("/api/history", { method: "DELETE" });
    if (resp.ok) {
      state.history = [];
      renderHistoryViews();
      showToast("Semua riwayat berhasil dihapus.");
    }
  });

  let timer = null;
  const reloadSamples = () => {
    state.dataset.offset = 0;
    loadDatasetSamples();
  };
  els.filterDepartment.addEventListener("change", reloadSamples);
  els.filterLabel.addEventListener("change", reloadSamples);
  els.filterSearch.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(reloadSamples, 250);
  });
  els.prevPageBtn.addEventListener("click", () => {
    state.dataset.offset = Math.max(0, state.dataset.offset - state.dataset.limit);
    loadDatasetSamples();
  });
  els.nextPageBtn.addEventListener("click", () => {
    if (state.dataset.offset + state.dataset.limit < state.dataset.total) {
      state.dataset.offset += state.dataset.limit;
      loadDatasetSamples();
    }
  });

  if (els.printEvalBtn) {
    els.printEvalBtn.addEventListener("click", () => window.print());
  }

  try {
    const resp = await fetch("/api/auth/me");
    if (resp.ok) {
      const data = await resp.json();
      await enterApp(data.user);
      return;
    }
  } catch {
    // Belum login
  }
  showLandingScreen();
}

init();
