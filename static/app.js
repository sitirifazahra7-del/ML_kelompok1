const state = {
  user: null,
  metadata: null,
  taxonomyMap: {},
  groundTruth: null,
  activePage: "dashboard",
  dashboardRecent: [],
  history: [],
  historyTotal: 0,
  historyStats: {
    total: 0,
    recommended_count: 0,
    not_recommended_count: 0,
    recommended_rate: 0,
    avg_confidence: 0,
  },
  dataset: {
    offset: 0,
    limit: 8,
    total: 0,
    loaded: false,
  },
  evalLoaded: false,
  adminMonitorLoaded: false,
  adminUsers: [],
  adminPreds: {
    items: [],
    offset: 0,
    limit: 15,
    total: 0,
  },
  resetPwTarget: null,
};

const els = {
  landingScreen: document.getElementById("landingScreen"),
  landingGuestActions: document.getElementById("landingGuestActions"),
  landingUserActions: document.getElementById("landingUserActions"),
  landingUserGreeting: document.getElementById("landingUserGreeting"),
  landingOpenAppBtn: document.getElementById("landingOpenAppBtn"),
  landingLogoutBtn: document.getElementById("landingLogoutBtn"),
  landingLoginBtn: document.getElementById("landingLoginBtn"),
  landingRegisterBtn: document.getElementById("landingRegisterBtn"),
  landingStartBtn: document.getElementById("landingStartBtn"),
  landingQuickDemoBtn: document.getElementById("landingQuickDemoBtn"),
  landingSampleTabs: document.querySelectorAll(".preview-tab"),
  landingDeptSelect: document.getElementById("landingDeptSelect"),
  landingDemoForm: document.getElementById("landingDemoForm"),
  landingReviewInput: document.getElementById("landingReviewInput"),
  landingDemoCat: document.getElementById("landingDemoCat"),
  landingDemoRunBtn: document.getElementById("landingDemoRunBtn"),
  landingPreviewScoreLabel: document.getElementById("landingPreviewScoreLabel"),
  landingPreviewVerdict: document.getElementById("landingPreviewVerdict"),
  landingPreviewProb: document.getElementById("landingPreviewProb"),
  landingPreviewQuote: document.getElementById("landingPreviewQuote"),
  landingPreviewSub: document.getElementById("landingPreviewSub"),

  authScreen: document.getElementById("authScreen"),
  authBackBtn: document.getElementById("authBackBtn"),
  authHeading: document.getElementById("authHeading"),
  authTabLogin: document.getElementById("authTabLogin"),
  authTabRegister: document.getElementById("authTabRegister"),
  loginForm: document.getElementById("loginForm"),
  registerForm: document.getElementById("registerForm"),
  loginUsername: document.getElementById("loginUsername"),
  loginPassword: document.getElementById("loginPassword"),
  toggleLoginPw: document.getElementById("toggleLoginPw"),
  regFullName: document.getElementById("regFullName"),
  regUsername: document.getElementById("regUsername"),
  regPassword: document.getElementById("regPassword"),
  toggleRegPw: document.getElementById("toggleRegPw"),
  authInfo: document.getElementById("authInfo"),
  authError: document.getElementById("authError"),
  loginSubmitBtn: document.getElementById("loginSubmitBtn"),
  registerSubmitBtn: document.getElementById("registerSubmitBtn"),

  appShell: document.getElementById("appShell"),
  mainContent: document.getElementById("mainContent"),
  sideLinks: document.querySelectorAll("#sideNav .side-link"),
  pages: document.querySelectorAll(".page-section"),
  navHistoryCount: document.getElementById("navHistoryCount"),
  sidebarBrandLink: document.getElementById("sidebarBrandLink"),
  sidebarRoleSubtitle: document.getElementById("sidebarRoleSubtitle"),
  openProfileBtn: document.getElementById("openProfileBtn"),
  sidebarAvatar: document.getElementById("sidebarAvatar"),
  sidebarUserName: document.getElementById("sidebarUserName"),
  sidebarUserHandle: document.getElementById("sidebarUserHandle"),
  goLandingBtn: document.getElementById("goLandingBtn"),
  logoutBtn: document.getElementById("logoutBtn"),

  mobileMenuBtn: document.getElementById("mobileMenuBtn"),
  mobilePageTitle: document.getElementById("mobilePageTitle"),
  mobileNavDrawer: document.getElementById("mobileNavDrawer"),
  mobileDrawerCloseBtn: document.getElementById("mobileDrawerCloseBtn"),
  mobileSideNav: document.getElementById("mobileSideNav"),
  mobileOpenProfileBtn: document.getElementById("mobileOpenProfileBtn"),
  mobileAvatar: document.getElementById("mobileAvatar"),
  mobileUserName: document.getElementById("mobileUserName"),
  mobileUserHandle: document.getElementById("mobileUserHandle"),
  mobileGoLandingBtn: document.getElementById("mobileGoLandingBtn"),
  mobileLogoutBtn: document.getElementById("mobileLogoutBtn"),

  dashBannerKicker: document.getElementById("dashBannerKicker"),
  dashPageTitle: document.getElementById("dashPageTitle"),
  welcomeText: document.getElementById("welcomeText"),
  goPredictBtn: document.getElementById("goPredictBtn"),
  goDataEvalBtn: document.getElementById("goDataEvalBtn"),
  goAdminSimQuickBtn: document.getElementById("goAdminSimQuickBtn"),
  userDashboardView: document.getElementById("userDashboardView"),
  dashUserTotal: document.getElementById("dashUserTotal"),
  dashUserRecRate: document.getElementById("dashUserRecRate"),
  dashUserRecSub: document.getElementById("dashUserRecSub"),
  dashUserAvgConf: document.getElementById("dashUserAvgConf"),
  dashUserModelFootnote: document.getElementById("dashUserModelFootnote"),
  dashRecentEmpty: document.getElementById("dashRecentEmpty"),
  dashRecentWrap: document.getElementById("dashRecentWrap"),
  dashRecentBody: document.getElementById("dashRecentBody"),
  dashChartEmpty: document.getElementById("dashChartEmpty"),
  dashChartWrap: document.getElementById("dashChartWrap"),
  dashHistoryChart: document.getElementById("dashHistoryChart"),
  goHistoryBtn: document.getElementById("goHistoryBtn"),

  adminDashboardView: document.getElementById("adminDashboardView"),
  dashAdminUsersTotal: document.getElementById("dashAdminUsersTotal"),
  dashAdminUsersSub: document.getElementById("dashAdminUsersSub"),
  dashAdminPredTotal: document.getElementById("dashAdminPredTotal"),
  dashAdminPredSub: document.getElementById("dashAdminPredSub"),
  dashAdminRecRate: document.getElementById("dashAdminRecRate"),
  dashAdminConfSub: document.getElementById("dashAdminConfSub"),
  dashAdminModelAcc: document.getElementById("dashAdminModelAcc"),
  dashAdminModelSub: document.getElementById("dashAdminModelSub"),
  dashAdminRecentEmpty: document.getElementById("dashAdminRecentEmpty"),
  dashAdminRecentWrap: document.getElementById("dashAdminRecentWrap"),
  dashAdminRecentBody: document.getElementById("dashAdminRecentBody"),
  goAdminMonitorBtn: document.getElementById("goAdminMonitorBtn"),
  dashAdminChartEmpty: document.getElementById("dashAdminChartEmpty"),
  dashAdminChartWrap: document.getElementById("dashAdminChartWrap"),
  dashAdminTrafficChart: document.getElementById("dashAdminTrafficChart"),
  dashAdminPipelineSpecs: document.getElementById("dashAdminPipelineSpecs"),

  presetButtons: document.getElementById("presetButtons"),
  randomSampleBtn: document.getElementById("randomSampleBtn"),
  resetPredictBtn: document.getElementById("resetPredictBtn"),
  phraseHelperButtons: document.getElementById("phraseHelperButtons"),
  contextFieldsDrawer: document.getElementById("contextFieldsDrawer"),
  contextSummaryBadge: document.getElementById("contextSummaryBadge"),
  saveHistoryCheck: document.getElementById("saveHistoryCheck"),
  divisionSelect: document.getElementById("divisionSelect"),
  departmentSelect: document.getElementById("departmentSelect"),
  classSelect: document.getElementById("classSelect"),
  ageInput: document.getElementById("ageInput"),
  titleInput: document.getElementById("titleInput"),
  reviewInput: document.getElementById("reviewInput"),
  reviewCounter: document.getElementById("reviewCounter"),
  formError: document.getElementById("formError"),
  predictForm: document.getElementById("predictForm"),
  predictBtn: document.getElementById("predictBtn"),

  resultMetaBar: document.getElementById("resultMetaBar"),
  groundTruthBanner: document.getElementById("groundTruthBanner"),
  resultEmpty: document.getElementById("resultEmpty"),
  resultBody: document.getElementById("resultBody"),
  verdictBox: document.getElementById("verdictBox"),
  verdictConfidenceChip: document.getElementById("verdictConfidenceChip"),
  verdictBadgeIcon: document.getElementById("verdictBadgeIcon"),
  verdictStatus: document.getElementById("verdictStatus"),
  verdictPct: document.getElementById("verdictPct"),
  verdictSentence: document.getElementById("verdictSentence"),
  probBarFill: document.getElementById("probBarFill"),
  prob0Val: document.getElementById("prob0Val"),
  prob1Val: document.getElementById("prob1Val"),
  oovBanner: document.getElementById("oovBanner"),
  aspectInsightsBox: document.getElementById("aspectInsightsBox"),
  aspectInsightsList: document.getElementById("aspectInsightsList"),
  highlightedTitleRow: document.getElementById("highlightedTitleRow"),
  highlightedTitle: document.getElementById("highlightedTitle"),
  highlightedReview: document.getElementById("highlightedReview"),
  techDiagLine: document.getElementById("techDiagLine"),
  translatedPreviewBox: document.getElementById("translatedPreviewBox"),
  translatedPreviewText: document.getElementById("translatedPreviewText"),
  featureContribBox: document.getElementById("featureContribBox"),
  featureContribGrid: document.getElementById("featureContribGrid"),
  driverListsBox: document.getElementById("driverListsBox"),
  topPosDriversList: document.getElementById("topPosDriversList"),
  topNegDriversList: document.getElementById("topNegDriversList"),
  styleAdviceBox: document.getElementById("styleAdviceBox"),
  styleAdviceTitle: document.getElementById("styleAdviceTitle"),
  styleAdviceText: document.getElementById("styleAdviceText"),
  savedConfirm: document.getElementById("savedConfirm"),
  openHistoryFromResult: document.getElementById("openHistoryFromResult"),

  refreshHistoryBtn: document.getElementById("refreshHistoryBtn"),
  exportHistoryCsvBtn: document.getElementById("exportHistoryCsvBtn"),
  clearHistoryBtn: document.getElementById("clearHistoryBtn"),
  historySearchInput: document.getElementById("historySearchInput"),
  historyStatusFilter: document.getElementById("historyStatusFilter"),
  historyDeptFilter: document.getElementById("historyDeptFilter"),
  historyMobileSort: document.getElementById("historyMobileSort"),
  historyEmptyNone: document.getElementById("historyEmptyNone"),
  historyEmptyFiltered: document.getElementById("historyEmptyFiltered"),
  resetHistoryFilterBtn: document.getElementById("resetHistoryFilterBtn"),
  historyTableWrap: document.getElementById("historyTableWrap"),
  historyTable: document.getElementById("historyTable"),
  historyTableBody: document.getElementById("historyTableBody"),
  historySortStatus: document.getElementById("historySortStatus"),
  historyMoreRow: document.getElementById("historyMoreRow"),
  loadMoreHistoryBtn: document.getElementById("loadMoreHistoryBtn"),
  historyCountSummary: document.getElementById("historyCountSummary"),

  evalTabBtn: document.getElementById("evalTabBtn"),
  datasetTabBtn: document.getElementById("datasetTabBtn"),
  evalTabPanel: document.getElementById("evalTabPanel"),
  datasetTabPanel: document.getElementById("datasetTabPanel"),
  openAdminSimBtn: document.getElementById("openAdminSimBtn"),
  printEvalBtn: document.getElementById("printEvalBtn"),
  evalAcc: document.getElementById("evalAcc"),
  evalAuc: document.getElementById("evalAuc"),
  evalMacroF1: document.getElementById("evalMacroF1"),
  evalPrAuc: document.getElementById("evalPrAuc"),
  evalPrAucSub: document.getElementById("evalPrAucSub"),
  evalPerClassBody: document.getElementById("evalPerClassBody"),
  evalPipelineSpecs: document.getElementById("evalPipelineSpecs"),
  confusionMatrixBox: document.getElementById("confusionMatrixBox"),
  deptBreakdownBox: document.getElementById("deptBreakdownBox"),
  ageBreakdownBox: document.getElementById("ageBreakdownBox"),
  classRatioChart: document.getElementById("classRatioChart"),
  topFeaturesChart: document.getElementById("topFeaturesChart"),
  filterDivision: document.getElementById("filterDivision"),
  filterDepartment: document.getElementById("filterDepartment"),
  filterClass: document.getElementById("filterClass"),
  filterLabel: document.getElementById("filterLabel"),
  filterSearch: document.getElementById("filterSearch"),
  adminRandomSampleBtn: document.getElementById("adminRandomSampleBtn"),
  datasetCountInfo: document.getElementById("datasetCountInfo"),
  sampleGrid: document.getElementById("sampleGrid"),
  prevPageBtn: document.getElementById("prevPageBtn"),
  nextPageBtn: document.getElementById("nextPageBtn"),
  pageIndicator: document.getElementById("pageIndicator"),

  adminUsersTabBtn: document.getElementById("adminUsersTabBtn"),
  adminAuditTabBtn: document.getElementById("adminAuditTabBtn"),
  adminUsersTabPanel: document.getElementById("adminUsersTabPanel"),
  adminAuditTabPanel: document.getElementById("adminAuditTabPanel"),
  openCreateUserBtn: document.getElementById("openCreateUserBtn"),
  refreshAdminMonitorBtn: document.getElementById("refreshAdminMonitorBtn"),
  adminUsersCountInfo: document.getElementById("adminUsersCountInfo"),
  adminUsersEmpty: document.getElementById("adminUsersEmpty"),
  adminUsersWrap: document.getElementById("adminUsersWrap"),
  adminUsersBody: document.getElementById("adminUsersBody"),
  adminPredUserFilter: document.getElementById("adminPredUserFilter"),
  adminPredStatusFilter: document.getElementById("adminPredStatusFilter"),
  adminPredSearch: document.getElementById("adminPredSearch"),
  exportAdminCsvBtn: document.getElementById("exportAdminCsvBtn"),
  adminPredCountInfo: document.getElementById("adminPredCountInfo"),
  adminPredEmpty: document.getElementById("adminPredEmpty"),
  adminPredWrap: document.getElementById("adminPredWrap"),
  adminPredBody: document.getElementById("adminPredBody"),
  adminPredPrevBtn: document.getElementById("adminPredPrevBtn"),
  adminPredNextBtn: document.getElementById("adminPredNextBtn"),
  adminPredPageIndicator: document.getElementById("adminPredPageIndicator"),

  aboutDatasetRows: document.getElementById("aboutDatasetRows"),
  aboutModelType: document.getElementById("aboutModelType"),
  aboutVocabSize: document.getElementById("aboutVocabSize"),
  aboutTotalFeatures: document.getElementById("aboutTotalFeatures"),

  confirmDialog: document.getElementById("confirmDialog"),
  confirmTitle: document.getElementById("confirmTitle"),
  confirmMessage: document.getElementById("confirmMessage"),
  confirmOkBtn: document.getElementById("confirmOkBtn"),

  detailDialog: document.getElementById("detailDialog"),
  detailTitle: document.getElementById("detailTitle"),
  detailBody: document.getElementById("detailBody"),
  detailCloseBtn: document.getElementById("detailCloseBtn"),
  detailRerunBtn: document.getElementById("detailRerunBtn"),

  adminSampleDialog: document.getElementById("adminSampleDialog"),
  adminSampleTitle: document.getElementById("adminSampleTitle"),
  adminSampleBody: document.getElementById("adminSampleBody"),
  adminSampleCloseBtn: document.getElementById("adminSampleCloseBtn"),

  adminSimDialog: document.getElementById("adminSimDialog"),
  adminSimCloseBtn: document.getElementById("adminSimCloseBtn"),
  adminSimCancelBtn: document.getElementById("adminSimCancelBtn"),
  adminSimForm: document.getElementById("adminSimForm"),
  simDepartmentSelect: document.getElementById("simDepartmentSelect"),
  simClassSelect: document.getElementById("simClassSelect"),
  simDivisionSelect: document.getElementById("simDivisionSelect"),
  simAgeInput: document.getElementById("simAgeInput"),
  simFeedbackInput: document.getElementById("simFeedbackInput"),
  simReviewInput: document.getElementById("simReviewInput"),
  adminSimError: document.getElementById("adminSimError"),
  adminSimResultBox: document.getElementById("adminSimResultBox"),
  adminSimSubmitBtn: document.getElementById("adminSimSubmitBtn"),

  profileDialog: document.getElementById("profileDialog"),
  profileCloseBtn: document.getElementById("profileCloseBtn"),
  profileNameForm: document.getElementById("profileNameForm"),
  profileFullNameInput: document.getElementById("profileFullNameInput"),
  profileNameError: document.getElementById("profileNameError"),
  saveProfileNameBtn: document.getElementById("saveProfileNameBtn"),
  profilePwForm: document.getElementById("profilePwForm"),
  profilePwUsernameMirror: document.getElementById("profilePwUsernameMirror"),
  profileCurPw: document.getElementById("profileCurPw"),
  profileNewPw: document.getElementById("profileNewPw"),
  profilePwError: document.getElementById("profilePwError"),
  saveProfilePwBtn: document.getElementById("saveProfilePwBtn"),

  createUserDialog: document.getElementById("createUserDialog"),
  createUserCloseBtn: document.getElementById("createUserCloseBtn"),
  createUserCancelBtn: document.getElementById("createUserCancelBtn"),
  createUserForm: document.getElementById("createUserForm"),
  newUserFullName: document.getElementById("newUserFullName"),
  newUserUsername: document.getElementById("newUserUsername"),
  newUserPassword: document.getElementById("newUserPassword"),
  newUserRole: document.getElementById("newUserRole"),
  createUserError: document.getElementById("createUserError"),
  createUserSubmitBtn: document.getElementById("createUserSubmitBtn"),

  resetPwDialog: document.getElementById("resetPwDialog"),
  resetPwCloseBtn: document.getElementById("resetPwCloseBtn"),
  resetPwCancelBtn: document.getElementById("resetPwCancelBtn"),
  resetPwForm: document.getElementById("resetPwForm"),
  resetPwUsernameMirror: document.getElementById("resetPwUsernameMirror"),
  resetPwDesc: document.getElementById("resetPwDesc"),
  resetPwInput: document.getElementById("resetPwInput"),
  resetPwError: document.getElementById("resetPwError"),
  resetPwSubmitBtn: document.getElementById("resetPwSubmitBtn"),

  toastContainer: document.getElementById("toastContainer"),
  liveAnnouncer: document.getElementById("liveAnnouncer"),
};

let dashHistoryChartInstance = null;
let dashAdminTrafficChartInstance = null;
let classRatioChartInstance = null;
let topFeaturesChartInstance = null;
let detailRerunEntry = null;
let confirmResolver = null;
let sortTableFn = null;

const PAGE_TITLES = {
  dashboard: "Dashboard",
  predict: "Cek Prediksi",
  history: "Riwayat Prediksi",
  data: "Data & Evaluasi",
  "admin-users": "Monitor & Pengguna",
  about: "Tentang Model",
};

const LANDING_SAMPLES = {
  pos: {
    dept: "Dresses",
    clsName: "Dresses",
    catText: "Gaun & Dress · Reguler",
    review: "Bahannya lembut, nyaman dipakai seharian, dan ukurannya pas di badan.",
    quoteHtml:
      '“Bahannya <mark class="hl-token pos">lembut</mark>, <mark class="hl-token pos">nyaman dipakai</mark> seharian, dan ukurannya <mark class="hl-token pos">pas di badan</mark>.”',
    scoreLabel: "Skor Direkomendasikan",
    verdict: "Direkomendasikan",
    sub: "Material nyaman dan potongan pas menjadi pendorong utama rekomendasi.",
    probText: "94,2%",
    cls: "pos",
  },
  neg: {
    dept: "Dresses",
    clsName: "Dresses",
    catText: "Gaun & Dress · Reguler",
    review:
      "Kecewa banget, ukurannya kekecilan di resleting. Bahannya terasa tipis dan mau saya kembalikan.",
    quoteHtml:
      '“<mark class="hl-token neg">Kecewa banget</mark>, ukurannya <mark class="hl-token neg">kekecilan</mark> di resleting. Bahannya <mark class="hl-token neg">terasa tipis</mark> dan mau saya <mark class="hl-token neg">kembalikan</mark>.”',
    scoreLabel: "Keyakinan Tidak Direkomendasikan",
    verdict: "Tidak Direkomendasikan",
    sub: "Terdeteksi keluhan ukuran sempit, material tipis, serta sinyal pengembalian.",
    probText: "89,6%",
    cls: "neg",
  },
  work: {
    dept: "Tops",
    clsName: "Blouses",
    catText: "Atasan & Blus · Petite",
    review: "Blusnya cantik banget, kainnya halus dan jahitan rapi. Cocok untuk ke kantor.",
    quoteHtml:
      '“<mark class="hl-token pos">Blusnya cantik banget</mark>, <mark class="hl-token pos">kainnya halus</mark> dan <mark class="hl-token pos">jahitan rapi</mark>. Cocok untuk ke kantor.”',
    scoreLabel: "Skor Direkomendasikan",
    verdict: "Direkomendasikan",
    sub: "Apresiasi tinggi terhadap kualitas jahitan dan potongan busana.",
    probText: "96,8%",
    cls: "pos",
  },
};

function fmtNum(val, digits = 1) {
  return Number(val || 0).toFixed(digits).replace(".", ",");
}

function pct(val, digits = 1) {
  return `${(Number(val || 0) * 100).toFixed(digits).replace(".", ",")}%`;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

function formatTime(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return String(iso);
  }
}

function extractApiError(data, fallback = "Terjadi kesalahan pada permintaan.") {
  if (!data) return fallback;
  if (typeof data.detail === "string" && data.detail.trim()) return data.detail;
  if (Array.isArray(data.detail) && data.detail.length) {
    return data.detail
      .map((item) => {
        if (typeof item === "string") return item;
        const loc = Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : "";
        const msg = item.msg || "Input tidak valid";
        return loc ? `${loc}: ${msg}` : msg;
      })
      .join("; ");
  }
  return fallback;
}

function announce(message) {
  if (!els.liveAnnouncer) return;
  els.liveAnnouncer.textContent = "";
  setTimeout(() => {
    els.liveAnnouncer.textContent = message;
  }, 40);
}

function showToast(message, type = "success") {
  if (!els.toastContainer) return;
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  const span = document.createElement("span");
  span.textContent = message;

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "toast-close";
  closeBtn.setAttribute("aria-label", "Tutup notifikasi");
  closeBtn.textContent = "✕";

  toast.append(span, closeBtn);
  els.toastContainer.appendChild(toast);
  announce(message);

  let removed = false;
  const dismiss = () => {
    if (removed) return;
    removed = true;
    toast.remove();
  };

  closeBtn.addEventListener("click", dismiss);
  setTimeout(() => {
    if (!toast.contains(document.activeElement)) dismiss();
  }, 3800);
}

async function apiFetch(url, options = {}, { redirectOn401 = true } = {}) {
  const resp = await fetch(url, options);
  if (resp.status === 401 && redirectOn401) {
    showAuthScreen("Sesi Anda telah berakhir. Silakan masuk kembali.");
    throw new Error("Sesi tidak valid atau sudah berakhir.");
  }
  const contentType = resp.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await resp.json() : null;
  if (!resp.ok) {
    throw new Error(extractApiError(data, `Permintaan gagal (${resp.status}).`));
  }
  return data;
}

/* NATIVE DIALOGS + FALLBACK */
function setupDialogLightDismissFallback() {
  if ("closedBy" in HTMLDialogElement.prototype) return;
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = outside(e, dialog);
    });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e, dialog)) dialog.close();
    });
  });
}

function askConfirm({ title, message, confirmLabel = "Ya, Lanjutkan", isDanger = true }) {
  return new Promise((resolve) => {
    confirmResolver = resolve;
    els.confirmTitle.textContent = title;
    els.confirmMessage.textContent = message;
    els.confirmOkBtn.textContent = confirmLabel;
    els.confirmOkBtn.className = isDanger ? "btn-danger" : "btn-primary";
    els.confirmDialog.returnValue = "";
    els.confirmDialog.showModal();
  });
}

/* MOBILE NAVIGATION DRAWER */
function setupMobileDrawer() {
  const drawer = els.mobileNavDrawer;
  const openBtn = els.mobileMenuBtn;
  const closeBtn = els.mobileDrawerCloseBtn;
  if (!drawer || !openBtn || !closeBtn) return;

  const scroller = drawer.querySelector(".drawer-scroller");
  const sheet = drawer.querySelector(".drawer-sheet");
  if (!scroller || !sheet) return;

  const openDrawer = async () => {
    drawer.showModal();
    if (!CSS.supports("scroll-initial-target", "nearest")) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
    scroller.scrollTo({ left: 0, behavior: "auto" });
  };

  const closeDrawer = () => {
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
  };

  if (!CSS.supports("animation-timeline: scroll()")) {
    scroller.addEventListener("scroll", () => {
      const w = sheet.offsetWidth || 1;
      const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / w));
      drawer.style.setProperty("--drawer-backdrop", String(ratio));
    });
  }

  const visibleThreshold = 1 / Math.max(window.innerWidth, 320);
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      if (entry.intersectionRatio < visibleThreshold && drawer.open) {
        drawer.close();
        openBtn.setAttribute("aria-expanded", "false");
      } else if (entry.intersectionRatio >= 0.99 && drawer.open) {
        openBtn.setAttribute("aria-expanded", "true");
      }
    },
    { root: drawer, threshold: [visibleThreshold, 1] }
  );
  observer.observe(sheet);

  openBtn.addEventListener("click", openDrawer);
  closeBtn.addEventListener("click", closeDrawer);
  drawer.addEventListener("click", (e) => {
    if (!sheet.contains(e.target)) closeDrawer();
  });
  drawer.addEventListener("cancel", (e) => {
    if (e.cancelable) {
      e.preventDefault();
      closeDrawer();
    }
  });

  drawer._closeDrawer = closeDrawer;
}

/* LANDING STUDIO TESTER */
function renderLandingResult(data, reviewText) {
  const isPos = data.prediction === 1;
  const shownProb = isPos ? data.probabilities.recommended : data.probabilities.not_recommended;
  els.landingPreviewScoreLabel.textContent = isPos
    ? "Skor Direkomendasikan"
    : "Keyakinan Tidak Direkomendasikan";
  els.landingPreviewVerdict.textContent = isPos ? "Direkomendasikan" : "Tidak Direkomendasikan";
  els.landingPreviewVerdict.className = `studio-verdict ${isPos ? "pos" : "neg"}`;
  els.landingPreviewProb.textContent = pct(shownProb);
  els.landingPreviewProb.className = `studio-score-num num-tabular ${isPos ? "pos" : "neg"}`;

  const hlTerms = data.summary?.highlight_terms || [];
  els.landingPreviewQuote.innerHTML = `“${buildHighlightedTextHtml(reviewText, hlTerms)}”`;

  const aspects = data.summary?.aspect_insights || [];
  if (aspects.length) {
    els.landingPreviewSub.textContent = `${aspects[0].aspect}: ${aspects[0].detail}.`;
  } else {
    els.landingPreviewSub.textContent = isPos
      ? "Sinyal ulasan menunjukkan kepuasan terhadap produk ini."
      : "Terdeteksi keluhan yang perlu diperhatikan sebelum membeli.";
  }
}

function updateLandingSample(key) {
  const sample = LANDING_SAMPLES[key] || LANDING_SAMPLES.pos;
  els.landingSampleTabs.forEach((tab) => {
    const active = tab.dataset.sample === key;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  if (els.landingDeptSelect) els.landingDeptSelect.value = sample.dept;
  if (els.landingReviewInput) els.landingReviewInput.value = sample.review;
  if (els.landingDemoCat) els.landingDemoCat.textContent = sample.catText;

  els.landingPreviewScoreLabel.textContent = sample.scoreLabel;
  els.landingPreviewVerdict.textContent = sample.verdict;
  els.landingPreviewVerdict.className = `studio-verdict ${sample.cls}`;
  els.landingPreviewProb.textContent = sample.probText;
  els.landingPreviewProb.className = `studio-score-num num-tabular ${sample.cls}`;
  els.landingPreviewQuote.innerHTML = sample.quoteHtml;
  els.landingPreviewSub.textContent = sample.sub;
}

async function runLandingDemo(e) {
  e.preventDefault();
  const text = (els.landingReviewInput?.value || "").trim();
  if (text.length < 3) {
    showToast("Tulis minimal 3 karakter ulasan untuk dianalisis.", "error");
    els.landingReviewInput?.focus();
    return;
  }

  const opt = els.landingDeptSelect?.selectedOptions?.[0];
  const dept = els.landingDeptSelect?.value || "Dresses";
  const clsName = opt?.dataset?.cls || "Dresses";
  els.landingDemoCat.textContent = `${opt?.textContent?.trim() || dept} · Reguler`;

  els.landingDemoRunBtn.disabled = true;
  try {
    const res = await apiFetch(
      "/api/demo/predict",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: 28,
          positive_feedback_count: 0,
          division_name: "General",
          department_name: dept,
          class_name: clsName,
          title: "",
          review_text: text,
          save_history: false,
        }),
      },
      { redirectOn401: false }
    );
    renderLandingResult(res, text);
  } catch (err) {
    showToast(err.message, "error");
  } finally {
    els.landingDemoRunBtn.disabled = false;
  }
}

function showLandingScreen() {
  const loggedIn = Boolean(state.user);
  els.landingGuestActions.hidden = loggedIn;
  els.landingUserActions.hidden = !loggedIn;
  if (loggedIn) {
    els.landingUserGreeting.textContent = state.user.full_name;
    els.landingStartBtn.textContent =
      state.user.role === "admin" ? "Buka Panel Admin" : "Lanjutkan ke Workspace";
    els.landingQuickDemoBtn.hidden = true;
  } else {
    els.landingStartBtn.textContent = "Masuk ke Workspace";
    els.landingQuickDemoBtn.hidden = false;
  }

  els.appShell.hidden = true;
  els.authScreen.hidden = true;
  els.landingScreen.hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });
  document.title = "Veloura — Analisis Ulasan Busana Wanita";
}

function resetClientSessionState() {
  state.user = null;
  state.metadata = null;
  state.taxonomyMap = {};
  state.groundTruth = null;
  state.dashboardRecent = [];
  state.history = [];
  state.historyTotal = 0;
  state.historyStats = {
    total: 0,
    recommended_count: 0,
    not_recommended_count: 0,
    recommended_rate: 0,
    avg_confidence: 0,
  };
  state.dataset = { offset: 0, limit: 8, total: 0, loaded: false };
  state.evalLoaded = false;
  state.adminMonitorLoaded = false;
  state.adminUsers = [];
  state.adminPreds = { items: [], offset: 0, limit: 15, total: 0 };

  if (els.liveAnnouncer) els.liveAnnouncer.textContent = "";

  [
    els.loginUsername,
    els.loginPassword,
    els.historySearchInput,
    els.historyStatusFilter,
    els.historyDeptFilter,
    els.filterDivision,
    els.filterDepartment,
    els.filterClass,
    els.filterLabel,
    els.filterSearch,
    els.adminPredUserFilter,
    els.adminPredStatusFilter,
    els.adminPredSearch,
    els.regFullName,
    els.regUsername,
    els.regPassword,
  ].forEach((el) => {
    if (el) el.value = "";
  });

  if (dashHistoryChartInstance) {
    dashHistoryChartInstance.destroy();
    dashHistoryChartInstance = null;
  }
  if (dashAdminTrafficChartInstance) {
    dashAdminTrafficChartInstance.destroy();
    dashAdminTrafficChartInstance = null;
  }
  if (classRatioChartInstance) {
    classRatioChartInstance.destroy();
    classRatioChartInstance = null;
  }
  if (topFeaturesChartInstance) {
    topFeaturesChartInstance.destroy();
    topFeaturesChartInstance = null;
  }
}

function setAuthMode(mode) {
  const isLogin = mode === "login";
  els.authTabLogin.classList.toggle("is-active", isLogin);
  els.authTabLogin.setAttribute("aria-selected", String(isLogin));
  els.authTabRegister.classList.toggle("is-active", !isLogin);
  els.authTabRegister.setAttribute("aria-selected", String(!isLogin));
  els.loginForm.hidden = !isLogin;
  els.registerForm.hidden = isLogin;
  els.authHeading.textContent = isLogin ? "Masuk ke Workspace" : "Buat Akun Baru";
  els.authError.hidden = true;
}

function showAuthScreen(infoMessage = "", mode = "login") {
  resetClientSessionState();
  els.landingScreen.hidden = true;
  els.appShell.hidden = true;
  els.authScreen.hidden = false;
  setAuthMode(mode);
  if (infoMessage) {
    els.authInfo.textContent = infoMessage;
    els.authInfo.hidden = false;
  } else {
    els.authInfo.hidden = true;
  }
  window.scrollTo({ top: 0, behavior: "instant" });
  document.title = mode === "register" ? "Daftar Akun | Veloura" : "Masuk | Veloura";
}

/* VALIDATION & PASSWORD TOGGLE */
function setFieldError(input, message = "") {
  const errId = input?.dataset?.error;
  const errEl = errId ? document.getElementById(errId) : null;
  if (!input || !errEl) return;

  if (message) {
    input.setAttribute("aria-invalid", "true");
    input.classList.add("user-invalid-fallback");
    errEl.textContent = message;
    errEl.hidden = false;
    const described = (input.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errId);
    described.push(errId);
    input.setAttribute("aria-describedby", described.join(" "));
  } else {
    input.setAttribute("aria-invalid", "false");
    input.classList.remove("user-invalid-fallback");
    errEl.textContent = "";
    errEl.hidden = true;
    const described = (input.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errId);
    if (described.length) input.setAttribute("aria-describedby", described.join(" "));
    else input.removeAttribute("aria-describedby");
  }
}

function setupPasswordToggle(btn, input) {
  if (!btn || !input) return;
  btn.addEventListener("click", () => {
    const shown = input.type === "text";
    input.type = shown ? "password" : "text";
    btn.setAttribute("aria-pressed", String(!shown));
    btn.setAttribute("aria-label", shown ? "Tampilkan kata sandi" : "Sembunyikan kata sandi");
  });
}

/* ROLE VISIBILITY, BADGES & ROUTING */
function updateHistoryBadge(count) {
  const text = String(count || 0);
  if (els.navHistoryCount) els.navHistoryCount.textContent = text;
  if (els.mobileSideNav) {
    const mobBadge = els.mobileSideNav.querySelector('[data-page="history"] .nav-count');
    if (mobBadge) mobBadge.textContent = text;
  }
}

function canAccessPage(pageName) {
  const role = state.user?.role;
  if (role === "admin") {
    return ["dashboard", "data", "admin-users", "about"].includes(pageName);
  }
  if (role === "user") {
    return ["dashboard", "predict", "history", "about"].includes(pageName);
  }
  return false;
}

function syncMobileNavFromDesktop() {
  if (!els.mobileSideNav) return;
  els.mobileSideNav.innerHTML = "";
  els.sideLinks.forEach((btn) => {
    if (btn.hidden) return;
    const clone = btn.cloneNode(true);
    clone.removeAttribute("id");
    const clonedBadge = clone.querySelector("#navHistoryCount");
    if (clonedBadge) clonedBadge.removeAttribute("id");
    clone.addEventListener("click", () => {
      switchPage(clone.dataset.page);
      if (els.mobileNavDrawer?._closeDrawer) els.mobileNavDrawer._closeDrawer();
    });
    els.mobileSideNav.appendChild(clone);
  });
}

function applyRoleVisibility(role) {
  const isAdmin = role === "admin";
  els.sideLinks.forEach((btn) => {
    const page = btn.dataset.page;
    btn.hidden = isAdmin
      ? page === "predict" || page === "history"
      : page === "data" || page === "admin-users";
  });

  if (els.sidebarRoleSubtitle) {
    els.sidebarRoleSubtitle.textContent = isAdmin ? "Panel Administrator" : "Workspace Pembeli";
  }
  els.dashBannerKicker.textContent = isAdmin ? "Kendali Sistem" : "Ringkasan Akun";
  els.dashPageTitle.textContent = isAdmin ? "Dashboard Admin" : "Dashboard";

  els.goPredictBtn.hidden = isAdmin;
  els.goDataEvalBtn.hidden = !isAdmin;
  els.goAdminSimQuickBtn.hidden = !isAdmin;
  els.userDashboardView.hidden = isAdmin;
  els.adminDashboardView.hidden = !isAdmin;

  syncMobileNavFromDesktop();
}

function switchPage(pageName, { updateHash = true } = {}) {
  if (!canAccessPage(pageName)) {
    showToast(
      state.user?.role === "admin"
        ? "Akun admin berfokus pada Dashboard Admin, Evaluasi Model, Monitor Pengguna, dan Tentang Model."
        : "Menu tersebut khusus untuk akun Administrator.",
      "error"
    );
    return;
  }

  state.activePage = pageName;
  els.sideLinks.forEach((btn) => {
    const active = btn.dataset.page === pageName;
    btn.classList.toggle("is-active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });

  if (els.mobileSideNav) {
    els.mobileSideNav.querySelectorAll(".side-link").forEach((btn) => {
      const active = btn.dataset.page === pageName;
      btn.classList.toggle("is-active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
  }

  els.pages.forEach((sec) => {
    sec.hidden = sec.id !== `page-${pageName}`;
  });

  const label = PAGE_TITLES[pageName] || "Veloura";
  if (els.mobilePageTitle) els.mobilePageTitle.textContent = label;
  document.title = `${label} | Veloura`;

  if (updateHash && window.location.hash !== `#${pageName}`) {
    history.replaceState(null, "", `#${pageName}`);
  }
  window.scrollTo({ top: 0, behavior: "instant" });

  if (pageName === "dashboard" && state.user?.role === "admin") {
    loadAdminOverview();
  } else if (pageName === "data") {
    if (!state.evalLoaded) loadEvaluation();
    if (!state.dataset.loaded) loadDatasetSamples();
  } else if (pageName === "admin-users") {
    loadAdminMonitorPage();
  }
}

/* SUBTAB HELPER */
function setSubtabGroup(pairs, activeKey) {
  pairs.forEach(({ key, btn, panel }) => {
    const active = key === activeKey;
    if (btn) btn.setAttribute("aria-selected", String(active));
    if (panel) panel.hidden = !active;
  });
}

/* METADATA & SELECTS */
function populateSelects() {
  const divs = state.metadata.taxonomy;
  const divOptions = divs
    .map((d) => `<option value="${escapeHtml(d.value)}">${escapeHtml(d.label)}</option>`)
    .join("");

  els.divisionSelect.innerHTML = divOptions;
  if (els.simDivisionSelect) els.simDivisionSelect.innerHTML = divOptions;
  els.filterDivision.innerHTML = `<option value="">Semua Ukuran</option>${divOptions}`;

  const deptSet = new Set();
  const classSet = new Set();
  divs.forEach((d) =>
    Object.entries(d.departments).forEach(([dept, classes]) => {
      deptSet.add(dept);
      classes.forEach((c) => classSet.add(c.value));
    })
  );

  const deptLabels = state.metadata.department_labels || {};
  const classLabels = state.metadata.class_labels || {};
  const sortedDepts = Array.from(deptSet).sort();
  const sortedClasses = Array.from(classSet).sort();

  const deptOptionsHtml =
    `<option value="">Semua Kategori</option>` +
    sortedDepts
      .map((dept) => `<option value="${escapeHtml(dept)}">${escapeHtml(deptLabels[dept] || dept)}</option>`)
      .join("");

  els.filterDepartment.innerHTML = deptOptionsHtml;
  if (els.historyDeptFilter) els.historyDeptFilter.innerHTML = deptOptionsHtml;

  if (els.filterClass) {
    els.filterClass.innerHTML =
      `<option value="">Semua Jenis</option>` +
      sortedClasses
        .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(classLabels[c] || c)}</option>`)
        .join("");
  }

  renderPresetsAndHelpers();
  syncSimDepartmentAndClass("Dresses", "Dresses");
}

function renderPresetsAndHelpers() {
  const presets = state.metadata?.presets || [];
  if (els.presetButtons) {
    els.presetButtons.innerHTML = presets
      .map(
        (p, idx) =>
          `<button type="button" class="btn-chip preset-btn" data-idx="${idx}">${escapeHtml(p.label)}</button>`
      )
      .join("");
  }

  const helpers = state.metadata?.phrase_helpers || [];
  if (els.phraseHelperButtons) {
    els.phraseHelperButtons.innerHTML = helpers
      .map(
        (h, idx) =>
          `<button type="button" class="btn-chip phrase-btn" data-idx="${idx}">${escapeHtml(h.label)}</button>`
      )
      .join("");
  }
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

function syncSimDepartmentAndClass(preferredDept = null, preferredClass = null) {
  if (!els.simDivisionSelect || !els.simDepartmentSelect || !els.simClassSelect) return;
  const divVal = els.simDivisionSelect.value;
  const deptsObj = state.taxonomyMap[divVal] || {};
  const deptKeys = Object.keys(deptsObj);
  const deptLabels = state.metadata?.department_labels || {};

  els.simDepartmentSelect.innerHTML = deptKeys
    .map((dept) => `<option value="${escapeHtml(dept)}">${escapeHtml(deptLabels[dept] || dept)}</option>`)
    .join("");
  if (preferredDept && deptKeys.includes(preferredDept)) {
    els.simDepartmentSelect.value = preferredDept;
  }
  syncSimClassOnly(preferredClass);
}

function syncSimClassOnly(preferredClass = null) {
  if (!els.simDivisionSelect || !els.simDepartmentSelect || !els.simClassSelect) return;
  const classes = state.taxonomyMap[els.simDivisionSelect.value]?.[els.simDepartmentSelect.value] || [];
  els.simClassSelect.innerHTML = classes
    .map((c) => `<option value="${escapeHtml(c.value)}">${escapeHtml(c.label)}</option>`)
    .join("");
  if (preferredClass && classes.some((c) => c.value === preferredClass)) {
    els.simClassSelect.value = preferredClass;
  }
}

function updateContextSummaryBadge() {
  if (!els.contextSummaryBadge) return;
  const ageVal = Number.parseInt(els.ageInput.value, 10) || 28;
  els.contextSummaryBadge.textContent =
    ageVal === 28 ? "(Default: 28 thn)" : `(Aktif: ${ageVal} thn)`;
}

function updateReviewCounter() {
  const text = els.reviewInput.value.trim();
  const words = text ? text.split(/\s+/).length : 0;
  els.reviewCounter.textContent = `${words} kata`;
}

function clearPredictErrors() {
  setFieldError(els.ageInput, "");
  setFieldError(els.reviewInput, "");
  els.formError.hidden = true;
}

function applyInputToForm(data, { groundTruth = null } = {}) {
  state.groundTruth = groundTruth;
  els.divisionSelect.value = data.division_name;
  syncDepartmentAndClass(data.department_name, data.class_name);
  els.ageInput.value = data.age;
  els.titleInput.value = data.title || "";
  els.reviewInput.value = data.review_text || "";
  clearPredictErrors();
  updateContextSummaryBadge();
  updateReviewCounter();
}

function resetPredictForm() {
  state.groundTruth = null;
  if (state.metadata?.taxonomy?.length) {
    els.divisionSelect.value = state.metadata.taxonomy[0].value;
    syncDepartmentAndClass("Dresses", "Dresses");
  }
  els.ageInput.value = 28;
  els.titleInput.value = "";
  els.reviewInput.value = "";
  els.saveHistoryCheck.checked = true;
  if (els.contextFieldsDrawer) els.contextFieldsDrawer.open = false;
  clearPredictErrors();
  updateContextSummaryBadge();
  updateReviewCounter();
  els.resultEmpty.hidden = false;
  els.resultBody.hidden = true;
}

/* PREDICTION EXPLANATION */
function buildHighlightedTextHtml(text, highlightTerms) {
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

function buildDriverItemsHtml(drivers, emptyLabel) {
  const visibleDrivers = (drivers || []).filter(
    (d) => d.feature !== "num__Positive Feedback Count"
  );
  if (!visibleDrivers.length) {
    return `<li><span>${escapeHtml(emptyLabel)}</span><strong>—</strong></li>`;
  }
  return visibleDrivers
    .slice(0, 4)
    .map((d) => {
      const sign = d.contribution >= 0 ? "+" : "";
      const label = d.feature === "num__Age" ? "Usia Pembeli" : d.label;
      return `<li><span>${escapeHtml(label)}</span><strong>${sign}${fmtNum(d.contribution, 2)}</strong></li>`;
    })
    .join("");
}

function buildContributionBarsHtml(summary) {
  const items = [
    { label: "Teks Ulasan", val: Number(summary.text_net_contribution || 0) },
    { label: "Kategori", val: Number(summary.category_net_contribution || 0) },
    { label: "Usia Pembeli", val: Number(summary.numeric_net_contribution || 0) },
  ];
  const maxAbs = Math.max(1.0, ...items.map((x) => Math.abs(x.val)));

  return items
    .map((it) => {
      const cls = it.val >= 0 ? "pos" : "neg";
      const sign = it.val >= 0 ? "+" : "";
      const widthPct = Math.max(6, Math.min(100, (Math.abs(it.val) / maxAbs) * 100));
      return `
        <div class="contrib-bar-row">
          <span class="contrib-bar-label">${escapeHtml(it.label)}</span>
          <div class="contrib-bar-track" aria-hidden="true">
            <div class="contrib-bar-fill ${cls}" style="width:${widthPct.toFixed(1)}%"></div>
          </div>
          <strong class="contrib-bar-val ${cls}">${sign}${fmtNum(it.val, 2)}</strong>
        </div>
      `;
    })
    .join("");
}

function renderContextualAdvice(isRecommended, department, aspects) {
  if (!els.styleAdviceBox) return;
  const deptStyling = {
    Dresses: "Cocok dipadukan dengan aksesori minimalis, heels netral, atau cardigan ringan agar siluet gaun tetap bersih.",
    Tops: "Padukan dengan bawahan potongan high-waist atau celana bahan polos untuk tampilan kasual hingga semi-formal.",
    Bottoms: "Seimbangkan dengan atasan berpotongan rapi atau kemeja ringan yang dimasukkan ke pinggang.",
    Jackets: "Efektif digunakan sebagai luaran berlapis di atas atasan polos untuk menegaskan struktur bahu.",
    Intimate: "Rawat dengan pencucian lembut dan suhu rendah untuk menjaga elastisitas serta kelembutan seratnya.",
    Trend: "Jadikan fokus utama padu-padan dengan item pendamping berwarna netral.",
  };

  if (isRecommended) {
    els.styleAdviceTitle.textContent = "Catatan Kurasi & Padu-Padan";
    els.styleAdviceText.textContent =
      deptStyling[department] ||
      "Produk mendapat sinyal kepuasan positif sehingga siap direkomendasikan pada etalase koleksi.";
  } else {
    els.styleAdviceTitle.textContent = "Rekomendasi Tindak Lanjut";
    const hasFitIssue = aspects.some((a) => a.aspect === "Ukuran & Potongan" && a.sentiment === "neg");
    const hasFabricIssue = aspects.some((a) => a.aspect === "Bahan & Tekstur" && a.sentiment === "neg");
    if (hasFitIssue && hasFabricIssue) {
      els.styleAdviceText.textContent =
        "Perjelas panduan ukuran lingkar dada/pinggang di deskripsi produk serta evaluasi ketebalan dan kenyamanan bahan agar menekan risiko pengembalian.";
    } else if (hasFitIssue) {
      els.styleAdviceText.textContent =
        "Sediakan catatan ukuran nyata (disarankan naik atau turun 1 ukuran) pada halaman produk karena pembeli memberi sinyal potongan kurang pas.";
    } else if (hasFabricIssue) {
      els.styleAdviceText.textContent =
        "Tinjau ulang pemilihan material atau cantumkan keterangan sifat kain (ketebalan, butuh dalaman/furing) secara transparan.";
    } else {
      els.styleAdviceText.textContent =
        "Periksa kualitas akhir produk dan ekspektasi pembeli karena ulasan cenderung tidak merekomendasikan pembelian.";
    }
  }
  els.styleAdviceBox.hidden = false;
}

function renderPrediction(res, savedToDb, { titleText = "", reviewText = "" } = {}) {
  els.resultEmpty.hidden = true;
  els.resultBody.hidden = false;

  if (els.resultMetaBar) {
    const deptText =
      state.metadata?.department_labels?.[els.departmentSelect.value] || els.departmentSelect.value;
    const clsText =
      state.metadata?.class_labels?.[els.classSelect.value] || els.classSelect.value;
    const divText =
      state.metadata?.division_labels?.[els.divisionSelect.value] || els.divisionSelect.value;
    els.resultMetaBar.textContent = `${deptText} · ${clsText} · ${divText} · Usia ${els.ageInput.value} thn`;
    els.resultMetaBar.hidden = false;
  }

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
  els.verdictBadgeIcon.textContent = isPos ? "✓" : "!";
  els.verdictConfidenceChip.textContent = res.confidence_level || "Terukur";
  els.verdictStatus.textContent = isPos ? "Direkomendasikan" : "Tidak Direkomendasikan";
  els.verdictPct.textContent = pct(shownProb);

  els.verdictSentence.textContent = isPos
    ? "Sinyal ulasan dan kategori produk menunjukkan kecenderungan kepuasan yang layak direkomendasikan."
    : "Terdeteksi keluhan utama pada ulasan sehingga model menilai produk cenderung tidak direkomendasikan.";

  els.probBarFill.style.width = `${(p1 * 100).toFixed(1)}%`;
  els.prob0Val.textContent = pct(p0);
  els.prob1Val.textContent = pct(p1);

  els.oovBanner.hidden = !res.diagnostics.oov_warning;

  const aspects = res.summary?.aspect_insights || [];
  if (aspects.length && els.aspectInsightsBox && els.aspectInsightsList) {
    els.aspectInsightsList.innerHTML = aspects
      .map(
        (a) => `
          <li class="aspect-item">
            <span class="aspect-badge ${a.sentiment}">${escapeHtml(a.aspect)}</span>
            <span class="aspect-detail">${escapeHtml(a.detail)}</span>
          </li>
        `
      )
      .join("");
    els.aspectInsightsBox.hidden = false;
  } else if (els.aspectInsightsBox) {
    els.aspectInsightsBox.hidden = true;
  }

  const cleanTitle = (titleText ?? els.titleInput.value).trim();
  const cleanReview = (reviewText ?? els.reviewInput.value).trim();
  const hlTerms = res.summary?.highlight_terms || [];

  if (cleanTitle) {
    els.highlightedTitleRow.hidden = false;
    els.highlightedTitle.innerHTML = buildHighlightedTextHtml(cleanTitle, hlTerms);
  } else {
    els.highlightedTitleRow.hidden = true;
  }
  els.highlightedReview.innerHTML = buildHighlightedTextHtml(
    cleanReview || res.full_review,
    hlTerms
  );

  renderContextualAdvice(isPos, els.departmentSelect.value, aspects);

  if (els.techDiagLine) {
    const signLogit = res.diagnostics.log_odds >= 0 ? "+" : "";
    els.techDiagLine.innerHTML = `
      <span>Skor Log-Odds: <strong>${signLogit}${fmtNum(res.diagnostics.log_odds, 4)}</strong></span>
      <span>Kosakata TF-IDF cocok: <strong>${res.diagnostics.matched_vocab_tokens} token</strong></span>
    `;
  }

  if (res.translated_from_id && res.model_input_review) {
    els.translatedPreviewBox.hidden = false;
    els.translatedPreviewText.textContent = res.model_input_review;
  } else {
    els.translatedPreviewBox.hidden = true;
  }

  els.featureContribGrid.innerHTML = buildContributionBarsHtml(res.summary);
  els.featureContribBox.hidden = false;

  if (res.explanation) {
    els.topPosDriversList.innerHTML = buildDriverItemsHtml(
      res.explanation.positive,
      "Tidak ada pendorong positif signifikan"
    );
    els.topNegDriversList.innerHTML = buildDriverItemsHtml(
      res.explanation.negative,
      "Tidak ada pendorong negatif signifikan"
    );
    els.driverListsBox.hidden = false;
  } else {
    els.driverListsBox.hidden = true;
  }

  els.savedConfirm.hidden = !savedToDb;
}

/* USER DASHBOARD & HISTORY */
function formatDeptClassLabel(item) {
  const deptLabels = state.metadata?.department_labels || {};
  const clsLabels = state.metadata?.class_labels || {};
  const dept = deptLabels[item.department_name] || item.department_name;
  const cls = clsLabels[item.class_name] || item.class_name;
  return `${dept} · ${cls}`;
}

function statusBadgeHtml(isPos, posText = "Direkomendasikan", negText = "Tidak") {
  const cls = isPos ? "pos" : "neg";
  const icon = isPos ? "✓" : "!";
  const label = isPos ? posText : negText;
  return `<span class="badge-pill ${cls}"><span aria-hidden="true">${icon}</span><span>${escapeHtml(label)}</span></span>`;
}

function renderUserDashboard() {
  const stats = state.historyStats;
  const totalCount = stats.total || 0;
  updateHistoryBadge(totalCount);

  if (state.user?.role === "user") {
    els.dashUserTotal.textContent = totalCount.toLocaleString("id-ID");
    els.dashUserRecRate.textContent = totalCount ? pct(stats.recommended_rate) : "—";
    els.dashUserRecSub.textContent = totalCount
      ? `${stats.recommended_count} Ya · ${stats.not_recommended_count} Tidak`
      : "Dari riwayat tersimpan";
    els.dashUserAvgConf.textContent = totalCount ? pct(stats.avg_confidence) : "—";
  }

  const clsLabels = state.metadata?.class_labels || {};
  const recent = state.dashboardRecent || [];
  if (!recent.length) {
    els.dashRecentEmpty.hidden = false;
    els.dashRecentWrap.hidden = true;
  } else {
    els.dashRecentEmpty.hidden = true;
    els.dashRecentWrap.hidden = false;
    els.dashRecentBody.innerHTML = recent
      .slice(0, 5)
      .map((item) => {
        const isPos = item.prediction === 1;
        const snippet = item.title || item.review_text;
        return `
          <tr>
            <td data-label="Waktu" class="td-nowrap">${escapeHtml(formatTime(item.created_at))}</td>
            <td data-label="Jenis">${escapeHtml(clsLabels[item.class_name] || item.class_name)}</td>
            <td data-label="Ulasan" class="td-snippet">
              <button type="button" class="table-title-btn open-dash-detail-btn" data-id="${item.id}">${escapeHtml(snippet)}</button>
            </td>
            <td data-label="Keputusan">${statusBadgeHtml(isPos)}</td>
            <td data-label="Keyakinan">${pct(item.confidence)}</td>
          </tr>
        `;
      })
      .join("");
  }

  renderUserHistoryChart(stats);
}

function renderUserHistoryTable() {
  const totalUnfiltered = state.historyStats?.total || 0;
  const hasFilters =
    Boolean(els.historySearchInput?.value.trim()) ||
    els.historyStatusFilter?.value !== "" ||
    Boolean(els.historyDeptFilter?.value);

  els.exportHistoryCsvBtn.hidden = totalUnfiltered === 0;
  els.clearHistoryBtn.hidden = totalUnfiltered === 0;

  if (totalUnfiltered === 0) {
    els.historyEmptyNone.hidden = false;
    els.historyEmptyFiltered.hidden = true;
    els.historyTableWrap.hidden = true;
    els.historyMoreRow.hidden = true;
    return;
  }

  els.historyEmptyNone.hidden = true;
  if (!state.history.length && hasFilters) {
    els.historyEmptyFiltered.hidden = false;
    els.historyTableWrap.hidden = true;
    els.historyMoreRow.hidden = true;
    return;
  }

  els.historyEmptyFiltered.hidden = true;
  els.historyTableWrap.hidden = false;
  els.historyTable.querySelectorAll("thead th").forEach((th) => th.removeAttribute("aria-sort"));

  els.historyTableBody.innerHTML = state.history
    .map((item) => {
      const isPos = item.prediction === 1;
      const snippet = item.title || item.review_text;
      const catText = formatDeptClassLabel(item);
      const ts = Date.parse(item.created_at) || item.id;
      return `
        <tr>
          <td data-label="Waktu" class="td-nowrap" data-value="${ts}">${escapeHtml(formatTime(item.created_at))}</td>
          <td data-label="Kategori" data-value="${escapeHtml(catText)}">${escapeHtml(catText)}</td>
          <td data-label="Ulasan" class="td-snippet">${escapeHtml(snippet)}</td>
          <td data-label="Usia" class="td-nowrap" data-value="${item.age}">${item.age} thn</td>
          <td data-label="Keputusan" data-value="${isPos ? "Direkomendasikan" : "Tidak"}">${statusBadgeHtml(isPos)}</td>
          <td data-label="Keyakinan" data-value="${item.confidence}">${pct(item.confidence)}</td>
          <td data-label="Aksi">
            <div class="row-actions">
              <button type="button" class="btn-chip detail-hist-btn" data-id="${item.id}">Detail</button>
              <button type="button" class="btn-chip reload-hist-btn" data-id="${item.id}">Uji Ulang</button>
              <button type="button" class="btn-chip del-hist-btn" data-id="${item.id}" aria-label="Hapus riwayat ${escapeHtml(snippet)}">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  els.historyMoreRow.hidden = false;
  els.historyCountSummary.textContent = `Menampilkan ${state.history.length} dari ${state.historyTotal} hasil`;
  els.loadMoreHistoryBtn.hidden = state.history.length >= state.historyTotal;
}

function renderUserHistoryChart(stats) {
  if (!els.dashChartEmpty || !els.dashChartWrap) return;
  if (!stats.total) {
    els.dashChartEmpty.hidden = false;
    els.dashChartWrap.hidden = true;
    return;
  }
  els.dashChartEmpty.hidden = true;
  els.dashChartWrap.hidden = false;

  if (typeof Chart === "undefined") return;
  if (dashHistoryChartInstance) dashHistoryChartInstance.destroy();
  dashHistoryChartInstance = new Chart(els.dashHistoryChart, {
    type: "doughnut",
    data: {
      labels: [
        `Direkomendasikan (${stats.recommended_count})`,
        `Tidak (${stats.not_recommended_count})`,
      ],
      datasets: [
        {
          data: [stats.recommended_count, stats.not_recommended_count],
          backgroundColor: ["#0f766e", "#b91c3b"],
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "66%",
      plugins: {
        legend: { position: "bottom", labels: { boxWidth: 12, padding: 12 } },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const total = stats.total || 1;
              return `${ctx.label}: ${pct(ctx.raw / total)}`;
            },
          },
        },
      },
    },
  });
}

async function fetchHistory({ append = false, refreshDashboardRecent = false } = {}) {
  const offset = append ? state.history.length : 0;
  const params = new URLSearchParams({ limit: "50", offset: String(offset) });
  const search = els.historySearchInput?.value.trim();
  const status = els.historyStatusFilter?.value ?? "";
  const dept = els.historyDeptFilter?.value ?? "";

  if (search) params.set("search", search);
  if (status !== "") params.set("recommended", status);
  if (dept) params.set("department", dept);

  const data = await apiFetch(`/api/history?${params.toString()}`);
  state.history = append ? [...state.history, ...(data.items || [])] : data.items || [];
  state.historyTotal = Number(data.total ?? state.history.length);
  if (data.stats) state.historyStats = data.stats;

  if (refreshDashboardRecent || (!search && status === "" && !dept && !append)) {
    if (!search && status === "" && !dept && !append) {
      state.dashboardRecent = state.history.slice(0, 5);
    } else {
      const recentData = await apiFetch("/api/history?limit=5&offset=0");
      state.dashboardRecent = recentData.items || [];
      if (recentData.stats) state.historyStats = recentData.stats;
    }
  }

  renderUserDashboard();
  renderUserHistoryTable();
}

/* SORTABLE TABLE */
function setupSortableTable(table, statusEl) {
  if (!table) return null;
  const tbody = table.tBodies[0];
  const collator = new Intl.Collator("id", { numeric: true, sensitivity: "base" });

  const sortByColumn = (colIndex, forceDirection = null, headerButton = null) => {
    const th = table.tHead?.rows?.[0]?.cells?.[colIndex];
    if (!th || !tbody) return;
    const direction =
      forceDirection ||
      (th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending");

    for (const header of table.tHead.rows[0].cells) header.removeAttribute("aria-sort");
    th.setAttribute("aria-sort", direction);

    const type = th.dataset.type || "text";
    const factor = direction === "ascending" ? 1 : -1;
    const rows = [...tbody.rows];
    const valueOf = (row) =>
      row.cells[colIndex]?.dataset?.value ?? row.cells[colIndex]?.textContent.trim() ?? "";

    rows.sort((a, b) => {
      const va = valueOf(a);
      const vb = valueOf(b);
      if (type === "number") return factor * (Number(va) - Number(vb));
      return factor * collator.compare(va, vb);
    });

    const reorder = () => {
      for (const row of rows) {
        if (typeof tbody.moveBefore === "function") tbody.moveBefore(row, null);
        else tbody.appendChild(row);
      }
    };

    if (typeof table.startViewTransition === "function") {
      table.startViewTransition(reorder);
    } else {
      reorder();
    }

    if (statusEl) {
      const label = headerButton ? headerButton.textContent.trim() : th.textContent.trim();
      statusEl.textContent = `Diurutkan berdasarkan ${label}, ${
        direction === "ascending" ? "menaik" : "menurun"
      }, ${rows.length} baris`;
    }
  };

  table.addEventListener("command", (event) => {
    if (event.command === "--sort") {
      const th = event.source.closest("th");
      if (th) sortByColumn(th.cellIndex, null, event.source);
    }
  });

  if (!("commandForElement" in HTMLButtonElement.prototype)) {
    table.tHead.querySelectorAll('button[command="--sort"]').forEach((button) => {
      button.addEventListener("click", () => {
        const th = button.closest("th");
        if (th) sortByColumn(th.cellIndex, null, button);
      });
    });
  }

  return sortByColumn;
}

/* DETAIL MODAL */
function openDetailModal(entry, { allowRerun = false } = {}) {
  const divLabels = state.metadata?.division_labels || {};
  const isPos = entry.prediction === 1;

  detailRerunEntry = allowRerun ? entry : null;
  els.detailRerunBtn.hidden = !allowRerun;
  els.detailTitle.textContent = entry.title ? entry.title : "Detail Ulasan & Prediksi";

  els.detailBody.innerHTML = `
    <div class="verdict-box ${isPos ? "is-pos" : "is-neg"}">
      <div class="verdict-top-row">
        <div>
          <span class="verdict-label">Keputusan Prediksi</span>
          <div class="verdict-status-wrap">
            <span class="verdict-icon" aria-hidden="true">${isPos ? "✓" : "!"}</span>
            <span class="verdict-status">${isPos ? "Direkomendasikan" : "Tidak Direkomendasikan"}</span>
          </div>
        </div>
        <div class="verdict-score-block">
          <span class="confidence-chip">Keyakinan</span>
          <strong class="verdict-big-pct num-tabular">${pct(entry.confidence)}</strong>
        </div>
      </div>
      <div class="bar-legend num-tabular">
        <span>Tidak Direkomendasikan: <strong>${pct(entry.prob_not_recommended)}</strong></span>
        <span>Direkomendasikan: <strong>${pct(entry.prob_recommended)}</strong></span>
      </div>
    </div>
    <div class="detail-kv-grid">
      <div class="detail-kv-item">
        <span>Kategori</span>
        <strong>${escapeHtml(formatDeptClassLabel(entry))}</strong>
      </div>
      <div class="detail-kv-item">
        <span>Ukuran &amp; Profil</span>
        <strong class="num-tabular">${escapeHtml(divLabels[entry.division_name] || entry.division_name)} · Usia ${entry.age} thn${
    entry.username ? ` · ${entry.positive_feedback_count} vote` : ""
  }</strong>
      </div>
      ${
        entry.username
          ? `<div class="detail-kv-item"><span>Pengguna</span><strong>${escapeHtml(entry.full_name || entry.username)} (@${escapeHtml(
              entry.username
            )})</strong></div>`
          : ""
      }
      <div class="detail-kv-item">
        <span>Waktu</span>
        <strong class="num-tabular">${escapeHtml(formatTime(entry.created_at))}</strong>
      </div>
    </div>
    <div class="review-hl-box">
      ${entry.title ? `<div class="hl-title-line"><span class="hl-part-tag">Judul</span><strong>${escapeHtml(entry.title)}</strong></div>` : ""}
      <div>${escapeHtml(entry.review_text || "(Hanya judul ulasan)")}</div>
    </div>
  `;

  els.detailDialog.returnValue = "";
  els.detailDialog.showModal();
}

/* PREDICT SUBMIT */
function validatePredictInputs() {
  clearPredictErrors();
  let firstInvalid = null;

  const age = Number.parseInt(els.ageInput.value, 10);
  const title = els.titleInput.value.trim();
  const reviewText = els.reviewInput.value.trim();
  const combined = `${title} ${reviewText}`.trim();

  if (!Number.isInteger(age) || age < 15 || age > 100) {
    if (els.contextFieldsDrawer) els.contextFieldsDrawer.open = true;
    setFieldError(els.ageInput, "Usia harus bilangan bulat antara 15 hingga 100.");
    firstInvalid = firstInvalid || els.ageInput;
  }
  if (combined.length < 3) {
    setFieldError(els.reviewInput, "Tulis judul atau isi ulasan minimal 3 karakter.");
    firstInvalid = firstInvalid || els.reviewInput;
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return null;
  }

  return {
    age,
    positive_feedback_count: 0,
    division_name: els.divisionSelect.value,
    department_name: els.departmentSelect.value,
    class_name: els.classSelect.value,
    title,
    review_text: reviewText,
  };
}

async function runPrediction(saveToDb = true) {
  const payload = validatePredictInputs();
  if (!payload) return;

  payload.save_history = saveToDb;
  els.predictBtn.disabled = true;
  els.predictBtn.querySelector(".btn-label").textContent = "Menganalisis…";

  try {
    const data = await apiFetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    renderPrediction(data, Boolean(data.history_entry), {
      titleText: payload.title,
      reviewText: payload.review_text,
    });
    if (data.history_entry) {
      await fetchHistory({ refreshDashboardRecent: true });
      showToast("Prediksi selesai dan disimpan ke Riwayat.");
    } else {
      showToast("Prediksi selesai.");
    }
  } catch (err) {
    els.formError.textContent = err.message;
    els.formError.hidden = false;
  } finally {
    els.predictBtn.disabled = false;
    els.predictBtn.querySelector(".btn-label").textContent = "Analisis & Prediksi Sekarang";
  }
}

/* ADMIN OVERVIEW */
async function loadAdminOverview() {
  try {
    const data = await apiFetch("/api/admin/overview");
    const u = data.users;
    const p = data.predictions;

    els.dashAdminUsersTotal.textContent = u.total.toLocaleString("id-ID");
    els.dashAdminUsersSub.textContent = `${u.regular_users} pengguna · ${u.admins} admin · ${u.active_sessions} sesi aktif`;

    els.dashAdminPredTotal.textContent = p.total.toLocaleString("id-ID");
    els.dashAdminPredSub.textContent = p.total
      ? `${p.recommended_count} Ya · ${p.not_recommended_count} Tidak`
      : "Belum ada prediksi tersimpan";

    els.dashAdminRecRate.textContent = p.total ? pct(p.recommended_rate) : "—";
    els.dashAdminConfSub.textContent = p.total
      ? `Rata-rata keyakinan ${pct(p.avg_confidence)}`
      : "Menunggu aktivitas pengguna";

    if (state.metadata) {
      els.dashAdminModelAcc.textContent = pct(state.metadata.metrics.accuracy, 2);
      els.dashAdminModelSub.textContent = `ROC-AUC ${fmtNum(state.metadata.metrics.roc_auc, 4)} · ${state.metadata.dataset_rows.toLocaleString("id-ID")} baris`;
      els.dashAdminPipelineSpecs.innerHTML = `
        <span>Algoritma: <strong>${escapeHtml(state.metadata.model_type)}</strong></span>
        <span>Target: <strong>${escapeHtml(state.metadata.target)}</strong></span>
      `;
    }

    const recent = (data.recent_predictions || []).slice(0, 5);
    const clsLabels = state.metadata?.class_labels || {};
    if (!recent.length) {
      els.dashAdminRecentEmpty.hidden = false;
      els.dashAdminRecentWrap.hidden = true;
    } else {
      els.dashAdminRecentEmpty.hidden = true;
      els.dashAdminRecentWrap.hidden = false;
      els.dashAdminRecentBody.innerHTML = recent
        .map((item, idx) => {
          const isPos = item.prediction === 1;
          const snippet = item.title || item.review_text;
          return `
            <tr>
              <td data-label="Pengguna"><strong>@${escapeHtml(item.username)}</strong></td>
              <td data-label="Jenis">${escapeHtml(clsLabels[item.class_name] || item.class_name)}</td>
              <td data-label="Ulasan" class="td-snippet">
                <button type="button" class="table-title-btn open-admin-recent-btn" data-idx="${idx}">${escapeHtml(snippet)}</button>
              </td>
              <td data-label="Keputusan">${statusBadgeHtml(isPos)}</td>
              <td data-label="Keyakinan">${pct(item.confidence)}</td>
            </tr>
          `;
        })
        .join("");

      els.dashAdminRecentBody.querySelectorAll(".open-admin-recent-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          openDetailModal(recent[Number(btn.dataset.idx)], { allowRerun: false });
        });
      });
    }

    if (!p.total) {
      els.dashAdminChartEmpty.hidden = false;
      els.dashAdminChartWrap.hidden = true;
    } else {
      els.dashAdminChartEmpty.hidden = true;
      els.dashAdminChartWrap.hidden = false;
      if (typeof Chart !== "undefined") {
        if (dashAdminTrafficChartInstance) dashAdminTrafficChartInstance.destroy();
        dashAdminTrafficChartInstance = new Chart(els.dashAdminTrafficChart, {
          type: "doughnut",
          data: {
            labels: [
              `Direkomendasikan (${p.recommended_count})`,
              `Tidak (${p.not_recommended_count})`,
            ],
            datasets: [
              {
                data: [p.recommended_count, p.not_recommended_count],
                backgroundColor: ["#0f766e", "#b91c3b"],
                borderWidth: 0,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "66%",
            plugins: {
              legend: { position: "bottom", labels: { boxWidth: 12, padding: 12 } },
            },
          },
        });
      }
    }
  } catch (err) {
    showToast(err.message, "error");
  }
}

/* ADMIN DATA & EVALUATION */
function scaledRatePct(rate) {
  // Memetakan rentang 65%–95% ke lebar visual 15%–100% agar perbedaan antar kategori terbaca jelas
  const val = Number(rate || 0) * 100;
  return Math.max(12, Math.min(100, ((val - 65) / 30) * 85 + 15));
}

async function loadEvaluation() {
  els.confusionMatrixBox.innerHTML = `<div class="skeleton-block tall"></div><div class="skeleton-block"></div>`;
  els.deptBreakdownBox.innerHTML = `<div class="skeleton-block"></div><div class="skeleton-block"></div>`;

  try {
    const ev = await apiFetch("/api/evaluation");
    state.evalLoaded = true;

    els.evalAcc.textContent = pct(ev.metrics.accuracy, 2);
    els.evalAuc.textContent = fmtNum(ev.metrics.roc_auc, 4);
    els.evalMacroF1.textContent = pct(ev.metrics.macro_f1, 2);

    if (ev.metrics.pr_auc_positive != null && els.evalPrAuc) {
      els.evalPrAuc.textContent = `${fmtNum(ev.metrics.pr_auc_positive, 3)} / ${fmtNum(
        ev.metrics.pr_auc_negative,
        3
      )}`;
      els.evalPrAucSub.textContent = "Area kurva Precision-Recall (Kelas 1 / 0)";
    } else if (els.evalPrAuc) {
      els.evalPrAuc.textContent = pct(ev.metrics.weighted_f1, 2);
    }

    const c0 = ev.metrics.class_0;
    const c1 = ev.metrics.class_1;
    els.evalPerClassBody.innerHTML = `
      <tr>
        <td data-label="Kelas"><span class="badge-pill neg">0 · Tidak</span></td>
        <td data-label="Precision">${pct(c0.precision)}</td>
        <td data-label="Recall">${pct(c0.recall)}</td>
        <td data-label="F1-Score">${pct(c0.f1)}</td>
        <td data-label="Support">${c0.support.toLocaleString("id-ID")}</td>
      </tr>
      <tr>
        <td data-label="Kelas"><span class="badge-pill pos">1 · Direkomendasikan</span></td>
        <td data-label="Precision">${pct(c1.precision)}</td>
        <td data-label="Recall">${pct(c1.recall)}</td>
        <td data-label="F1-Score">${pct(c1.f1)}</td>
        <td data-label="Support">${c1.support.toLocaleString("id-ID")}</td>
      </tr>
    `;

    if (ev.pipeline_specs) {
      els.evalPipelineSpecs.innerHTML = `
        <span>Vocab TF-IDF: <strong class="num-tabular">${ev.pipeline_specs.vocab_size.toLocaleString("id-ID")}</strong></span>
        <span>Total Fitur: <strong class="num-tabular">${ev.pipeline_specs.total_features.toLocaleString("id-ID")}</strong></span>
        <span>Dikecualikan: <strong>${escapeHtml(ev.pipeline_specs.excluded_leakage_columns.join(", "))}</strong></span>
      `;
      if (els.aboutVocabSize) {
        els.aboutVocabSize.textContent = ev.pipeline_specs.vocab_size.toLocaleString("id-ID");
      }
      if (els.aboutTotalFeatures) {
        els.aboutTotalFeatures.textContent = ev.pipeline_specs.total_features.toLocaleString("id-ID");
      }
    }

    const cm = ev.confusion_matrix;
    const totalTest = cm.tn + cm.fp + cm.fn + cm.tp || 1;
    els.confusionMatrixBox.innerHTML = `
      <div class="cm-grid">
        <div></div>
        <div class="cm-head">Prediksi: Tidak</div>
        <div class="cm-head">Prediksi: Ya</div>
        <div class="cm-head">Asli: Tidak</div>
        <div class="cm-cell hit"><strong class="num-tabular">${cm.tn.toLocaleString("id-ID")}</strong><span>Benar (${pct(cm.tn / totalTest)})</span></div>
        <div class="cm-cell miss"><strong class="num-tabular">${cm.fp.toLocaleString("id-ID")}</strong><span>Salah Ya (${pct(cm.fp / totalTest)})</span></div>
        <div class="cm-head">Asli: Ya</div>
        <div class="cm-cell miss"><strong class="num-tabular">${cm.fn.toLocaleString("id-ID")}</strong><span>Salah Tidak (${pct(cm.fn / totalTest)})</span></div>
        <div class="cm-cell hit"><strong class="num-tabular">${cm.tp.toLocaleString("id-ID")}</strong><span>Benar (${pct(cm.tp / totalTest)})</span></div>
      </div>
    `;

    els.deptBreakdownBox.innerHTML = ev.department_breakdown
      .map(
        (d) => `
        <div class="dept-bar-row">
          <div class="dept-bar-top">
            <strong>${escapeHtml(d.department_label || d.department)}</strong>
            <span class="num-tabular">${d.count.toLocaleString("id-ID")} ulasan · <strong>${pct(d.recommended_rate)}</strong> · ${fmtNum(d.avg_age, 1)} thn</span>
          </div>
          <div class="dept-bar-track">
            <div class="dept-bar-fill" style="width:${scaledRatePct(d.recommended_rate).toFixed(1)}%"></div>
          </div>
        </div>
      `
      )
      .join("");

    els.ageBreakdownBox.innerHTML = (ev.age_breakdown || [])
      .map(
        (a) => `
        <div class="dept-bar-row">
          <div class="dept-bar-top">
            <strong>${escapeHtml(a.segment)}</strong>
            <span class="num-tabular">${a.count.toLocaleString("id-ID")} ulasan · <strong>${pct(a.recommended_rate)}</strong> Ya</span>
          </div>
          <div class="dept-bar-track">
            <div class="dept-bar-fill" style="width:${scaledRatePct(a.recommended_rate).toFixed(1)}%"></div>
          </div>
        </div>
      `
      )
      .join("");

    renderEvaluationCharts(ev);
  } catch (err) {
    els.confusionMatrixBox.innerHTML = `<div class="msg-box error">${escapeHtml(err.message)}</div>`;
    els.deptBreakdownBox.innerHTML = "";
  }
}

function renderEvaluationCharts(ev) {
  if (typeof Chart === "undefined") return;
  if (classRatioChartInstance) classRatioChartInstance.destroy();
  if (topFeaturesChartInstance) topFeaturesChartInstance.destroy();

  classRatioChartInstance = new Chart(els.classRatioChart, {
    type: "doughnut",
    data: {
      labels: [
        `Direkomendasikan (${ev.dataset.recommended_count.toLocaleString("id-ID")})`,
        `Tidak (${ev.dataset.not_recommended_count.toLocaleString("id-ID")})`,
      ],
      datasets: [
        {
          data: [ev.dataset.recommended_count, ev.dataset.not_recommended_count],
          backgroundColor: ["#0f766e", "#b91c3b"],
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "62%",
      plugins: { legend: { position: "bottom", labels: { boxWidth: 12, padding: 14 } } },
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
          backgroundColor: combined.map((item) => (item.weight >= 0 ? "#0f766e" : "#b91c3b")),
          borderRadius: 3,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: "#e5d8d3" } },
        y: { grid: { display: false }, ticks: { autoSkip: false } },
      },
    },
  });
}

async function inspectDatasetSampleAsAdmin(sampleRow) {
  els.adminSampleTitle.textContent = `Uji Silang #${sampleRow.clothing_id} (${sampleRow.department_label})`;
  els.adminSampleBody.innerHTML = `<div class="skeleton-block tall"></div><div class="skeleton-block"></div>`;
  els.adminSampleDialog.returnValue = "";
  els.adminSampleDialog.showModal();

  try {
    const sim = await apiFetch("/api/admin/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        age: sampleRow.age,
        positive_feedback_count: sampleRow.positive_feedback_count,
        division_name: sampleRow.division_name,
        department_name: sampleRow.department_name,
        class_name: sampleRow.class_name,
        title: sampleRow.title || "",
        review_text: sampleRow.review_text || "",
        save_history: false,
      }),
    });

    const isPos = sim.prediction === 1;
    const match = sampleRow.recommended_ind === sim.prediction;
    const actualText = sampleRow.recommended_ind === 1 ? "Direkomendasikan" : "Tidak Direkomendasikan";
    const hlTerms = sim.summary?.highlight_terms || [];

    els.adminSampleBody.innerHTML = `
      <div class="gt-tag ${match ? "is-match" : "is-mismatch"}">
        ${match ? "✓ Prediksi model SESUAI label asli dataset" : "! Prediksi model BERBEDA dari label asli dataset"}
        (${escapeHtml(actualText)} · ${sampleRow.rating}★)
      </div>
      <div class="verdict-box ${isPos ? "is-pos" : "is-neg"}">
        <div class="verdict-top-row">
          <div>
            <span class="verdict-label">Keputusan Model</span>
            <div class="verdict-status-wrap">
              <span class="verdict-icon" aria-hidden="true">${isPos ? "✓" : "!"}</span>
              <span class="verdict-status">${isPos ? "Direkomendasikan" : "Tidak Direkomendasikan"}</span>
            </div>
          </div>
          <div class="verdict-score-block">
            <span class="confidence-chip">${escapeHtml(sim.confidence_level)}</span>
            <strong class="verdict-big-pct num-tabular">${pct(
      isPos ? sim.probabilities.recommended : sim.probabilities.not_recommended
    )}</strong>
          </div>
        </div>
        <div class="bar-legend num-tabular">
          <span>Tidak: <strong>${pct(sim.probabilities.not_recommended)}</strong></span>
          <span>Direkomendasikan: <strong>${pct(sim.probabilities.recommended)}</strong></span>
        </div>
      </div>
      <div class="review-hl-box">
        ${
          sampleRow.title
            ? `<div class="hl-title-line"><span class="hl-part-tag">Judul</span><strong>${buildHighlightedTextHtml(
                sampleRow.title,
                hlTerms
              )}</strong></div>`
            : ""
        }
        <div>${buildHighlightedTextHtml(sampleRow.review_text, hlTerms)}</div>
      </div>
      <div class="contrib-box">
        <div class="contrib-title">Kontribusi Kelompok Fitur (Log-Odds)</div>
        <div class="contrib-bars">${buildContributionBarsHtml(sim.summary)}</div>
      </div>
      <div class="drivers-box">
        <div class="drivers-col">
          <span class="drivers-head pos">Fitur Positif</span>
          <ul class="drivers-list num-tabular">${buildDriverItemsHtml(sim.explanation?.positive, "Tidak ada")}</ul>
        </div>
        <div class="drivers-col">
          <span class="drivers-head neg">Fitur Negatif</span>
          <ul class="drivers-list num-tabular">${buildDriverItemsHtml(sim.explanation?.negative, "Tidak ada")}</ul>
        </div>
      </div>
    `;
  } catch (err) {
    els.adminSampleBody.innerHTML = `<div class="msg-box error">${escapeHtml(err.message)}</div>`;
  }
}

async function loadDatasetSamples() {
  els.sampleGrid.innerHTML = `<div class="skeleton-block tall"></div><div class="skeleton-block tall"></div>`;
  const params = new URLSearchParams({
    limit: String(state.dataset.limit),
    offset: String(state.dataset.offset),
  });
  if (els.filterDivision.value) params.set("division", els.filterDivision.value);
  if (els.filterDepartment.value) params.set("department", els.filterDepartment.value);
  if (els.filterClass?.value) params.set("class_name", els.filterClass.value);
  if (els.filterLabel.value !== "") params.set("recommended", els.filterLabel.value);
  if (els.filterSearch.value.trim()) params.set("search", els.filterSearch.value.trim());

  try {
    const data = await apiFetch(`/api/dataset/samples?${params.toString()}`);
    state.dataset.total = data.total;
    state.dataset.loaded = true;

    const start = data.total === 0 ? 0 : data.offset + 1;
    const end = Math.min(data.offset + data.items.length, data.total);
    const totalPages = Math.max(1, Math.ceil(data.total / state.dataset.limit));
    const currentPage = Math.floor(data.offset / state.dataset.limit) + 1;

    els.datasetCountInfo.textContent = `${start}–${end} dari ${data.total.toLocaleString("id-ID")} ulasan`;
    els.pageIndicator.textContent = `Hal ${currentPage} dari ${totalPages.toLocaleString("id-ID")}`;
    els.prevPageBtn.disabled = data.offset === 0;
    els.nextPageBtn.disabled = data.offset + data.limit >= data.total;

    if (!data.items.length) {
      els.sampleGrid.innerHTML = `<div class="empty-note">Tidak ada sampel ulasan dataset yang cocok dengan filter ini.</div>`;
      return;
    }

    els.sampleGrid.innerHTML = data.items
      .map(
        (row, idx) => `
        <article class="sample-item">
          <div class="sample-head">
            <span class="sample-cat">${escapeHtml(row.department_label)} · ${escapeHtml(row.class_label)}</span>
            <span class="badge-pill ${row.recommended_ind === 1 ? "pos" : "neg"}">
              ${row.recommended_ind === 1 ? "✓ Ya" : "! Tidak"} · ${row.rating}★
            </span>
          </div>
          <strong>${escapeHtml(row.title || "(Tanpa judul)")}</strong>
          <p class="sample-excerpt">${escapeHtml(row.review_text)}</p>
          <div class="sample-foot num-tabular">
            <span>Usia ${row.age} thn · ${row.positive_feedback_count} vote</span>
            <button type="button" class="btn-chip use-sample-btn" data-idx="${idx}">Uji Silang</button>
          </div>
        </article>
      `
      )
      .join("");

    els.sampleGrid.querySelectorAll(".use-sample-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const row = data.items[Number(btn.dataset.idx)];
        inspectDatasetSampleAsAdmin(row);
      });
    });
  } catch (err) {
    els.sampleGrid.innerHTML = `<div class="msg-box error">${escapeHtml(err.message)}</div>`;
  }
}

/* ADMIN MONITOR & USERS */
async function loadAdminUsers() {
  try {
    const data = await apiFetch("/api/admin/users");
    const items = data.items || [];
    state.adminUsers = items;
    els.adminUsersCountInfo.textContent = `${items.length} akun terdaftar`;

    if (els.adminPredUserFilter) {
      const currentVal = els.adminPredUserFilter.value;
      els.adminPredUserFilter.innerHTML =
        `<option value="">Semua Pengguna</option>` +
        items
          .map(
            (u) =>
              `<option value="${u.id}">${escapeHtml(u.full_name)} (@${escapeHtml(u.username)} · ${u.role})</option>`
          )
          .join("");
      if (currentVal && items.some((u) => String(u.id) === currentVal)) {
        els.adminPredUserFilter.value = currentVal;
      }
    }

    if (!items.length) {
      els.adminUsersEmpty.hidden = false;
      els.adminUsersWrap.hidden = true;
      return;
    }

    els.adminUsersEmpty.hidden = true;
    els.adminUsersWrap.hidden = false;
    els.adminUsersBody.innerHTML = items
      .map((u) => {
        const isSelf = state.user && u.id === state.user.id;
        const nextRole = u.role === "admin" ? "user" : "admin";
        return `
          <tr>
            <td data-label="Nama"><strong>${escapeHtml(u.full_name)}</strong></td>
            <td data-label="Username">@${escapeHtml(u.username)}</td>
            <td data-label="Peran"><span class="badge-pill ${u.role === "admin" ? "pos" : "neutral"}">${escapeHtml(u.role)}</span></td>
            <td data-label="Prediksi">${u.prediction_count.toLocaleString("id-ID")}</td>
            <td data-label="Aktif Terakhir" class="td-nowrap">${u.last_prediction_at ? escapeHtml(formatTime(u.last_prediction_at)) : "Belum ada"}</td>
            <td data-label="Aksi">
              ${
                isSelf
                  ? `<span class="badge-pill neutral">Akun Anda</span>`
                  : `<div class="row-actions">
                      <button type="button" class="btn-chip toggle-role-btn" data-id="${u.id}" data-user="${escapeHtml(u.username)}" data-next-role="${nextRole}">
                        Jadikan ${nextRole === "admin" ? "Admin" : "User"}
                      </button>
                      <button type="button" class="btn-chip reset-pw-btn" data-id="${u.id}" data-user="${escapeHtml(u.username)}">
                        Reset Sandi
                      </button>
                      <button type="button" class="btn-chip del-user-btn" data-id="${u.id}" data-user="${escapeHtml(u.username)}">
                        Hapus
                      </button>
                    </div>`
              }
            </td>
          </tr>
        `;
      })
      .join("");
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function loadAdminPredictions() {
  const params = new URLSearchParams({
    limit: String(state.adminPreds.limit),
    offset: String(state.adminPreds.offset),
  });
  if (els.adminPredUserFilter.value) params.set("user_id", els.adminPredUserFilter.value);
  if (els.adminPredStatusFilter.value !== "") params.set("recommended", els.adminPredStatusFilter.value);
  if (els.adminPredSearch.value.trim()) params.set("search", els.adminPredSearch.value.trim());

  try {
    const data = await apiFetch(`/api/admin/predictions?${params.toString()}`);
    const items = data.items || [];
    state.adminPreds.items = items;
    state.adminPreds.total = data.total;

    const totalPages = Math.max(1, Math.ceil(data.total / state.adminPreds.limit));
    const currentPage = Math.floor(data.offset / state.adminPreds.limit) + 1;
    els.adminPredCountInfo.textContent = `${data.total.toLocaleString("id-ID")} entri log`;
    els.adminPredPageIndicator.textContent = `Hal ${currentPage} dari ${totalPages}`;
    els.adminPredPrevBtn.disabled = data.offset === 0;
    els.adminPredNextBtn.disabled = data.offset + data.limit >= data.total;
    els.exportAdminCsvBtn.hidden = data.total === 0;

    if (!items.length) {
      els.adminPredEmpty.hidden = false;
      els.adminPredWrap.hidden = true;
      return;
    }

    els.adminPredEmpty.hidden = true;
    els.adminPredWrap.hidden = false;
    els.adminPredBody.innerHTML = items
      .map((item, idx) => {
        const isPos = item.prediction === 1;
        const snippet = item.title || item.review_text;
        return `
          <tr>
            <td data-label="Waktu" class="td-nowrap">${escapeHtml(formatTime(item.created_at))}</td>
            <td data-label="Pengguna">@${escapeHtml(item.username)}</td>
            <td data-label="Kategori">${escapeHtml(formatDeptClassLabel(item))}</td>
            <td data-label="Ulasan" class="td-snippet">${escapeHtml(snippet)}</td>
            <td data-label="Keputusan">${statusBadgeHtml(isPos)}</td>
            <td data-label="Keyakinan">${pct(item.confidence)}</td>
            <td data-label="Aksi">
              <div class="row-actions">
                <button type="button" class="btn-chip admin-pred-detail-btn" data-idx="${idx}">Detail</button>
                <button type="button" class="btn-chip admin-pred-del-btn" data-id="${item.id}">Hapus</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function loadAdminMonitorPage() {
  state.adminMonitorLoaded = true;
  await Promise.all([loadAdminUsers(), loadAdminPredictions()]);
}

/* USER PROFILE SYNC */
function updateUserIdentityUi(user) {
  state.user = user;
  const initial = (user.full_name || user.username || "U").trim().charAt(0).toUpperCase();
  els.sidebarAvatar.textContent = initial;
  els.sidebarUserName.textContent = user.full_name;
  els.sidebarUserHandle.textContent = `@${user.username}`;
  if (els.mobileAvatar) els.mobileAvatar.textContent = initial;
  if (els.mobileUserName) els.mobileUserName.textContent = user.full_name;
  if (els.mobileUserHandle) els.mobileUserHandle.textContent = `@${user.username}`;

  els.welcomeText.textContent =
    user.role === "admin"
      ? `Halo ${user.full_name}, pantau aktivitas pengguna, tinjau evaluasi model, dan kelola akun sistem.`
      : `Halo ${user.full_name}, uji ulasan busana wanita dan pantau riwayat analisis Anda.`;
}

/* ENTER APP & AUTH */
async function enterApp(user, preferredPage = null) {
  els.landingScreen.hidden = true;
  els.authScreen.hidden = true;
  els.appShell.hidden = false;

  updateUserIdentityUi(user);
  applyRoleVisibility(user.role);

  try {
    state.metadata = await apiFetch("/api/metadata");
  } catch (err) {
    showAuthScreen(err.message || "Gagal memuat metadata model.");
    return;
  }

  state.taxonomyMap = {};
  state.metadata.taxonomy.forEach((item) => {
    state.taxonomyMap[item.value] = item.departments;
  });

  if (els.dashUserModelFootnote) {
    els.dashUserModelFootnote.textContent = `Akurasi uji model: ${pct(state.metadata.metrics.accuracy, 2)}`;
  }
  if (els.aboutDatasetRows) {
    els.aboutDatasetRows.textContent = state.metadata.dataset_rows.toLocaleString("id-ID");
  }
  if (els.aboutModelType) {
    els.aboutModelType.textContent = state.metadata.model_type;
  }

  populateSelects();
  resetPredictForm();

  if (user.role === "user") {
    await fetchHistory({ refreshDashboardRecent: true });
  } else {
    state.dashboardRecent = [];
    state.history = [];
    state.historyTotal = 0;
    updateHistoryBadge(0);
  }

  const hashPage = window.location.hash.replace("#", "").trim();
  const initialPage =
    preferredPage && canAccessPage(preferredPage)
      ? preferredPage
      : hashPage && canAccessPage(hashPage)
        ? hashPage
        : "dashboard";
  switchPage(initialPage);
}

async function loginWithCredentials(username, password) {
  const data = await apiFetch(
    "/api/auth/login",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    },
    { redirectOn401: false }
  );
  await enterApp(data.user);
}

async function handleLogin(e) {
  e.preventDefault();
  els.authError.hidden = true;
  els.authInfo.hidden = true;
  setFieldError(els.loginUsername, "");
  setFieldError(els.loginPassword, "");

  const username = els.loginUsername.value.trim();
  const password = els.loginPassword.value;
  let firstInvalid = null;

  if (!username) {
    setFieldError(els.loginUsername, "Username wajib diisi.");
    firstInvalid = firstInvalid || els.loginUsername;
  }
  if (!password) {
    setFieldError(els.loginPassword, "Kata sandi wajib diisi.");
    firstInvalid = firstInvalid || els.loginPassword;
  }
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  els.loginSubmitBtn.disabled = true;
  try {
    await loginWithCredentials(username, password);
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
  setFieldError(els.regFullName, "");
  setFieldError(els.regUsername, "");
  setFieldError(els.regPassword, "");

  const full_name = els.regFullName.value.trim();
  const username = els.regUsername.value.trim();
  const password = els.regPassword.value;
  let firstInvalid = null;

  if (!full_name) {
    setFieldError(els.regFullName, "Nama lengkap wajib diisi.");
    firstInvalid = firstInvalid || els.regFullName;
  }
  if (username.length < 3 || username.length > 40 || !/^[a-zA-Z0-9_.-]+$/.test(username)) {
    setFieldError(
      els.regUsername,
      "Username harus 3–40 karakter dan hanya boleh huruf, angka, titik, _ atau -."
    );
    firstInvalid = firstInvalid || els.regUsername;
  }
  if (password.length < 6) {
    setFieldError(els.regPassword, "Kata sandi minimal harus 6 karakter.");
    firstInvalid = firstInvalid || els.regPassword;
  }
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  els.registerSubmitBtn.disabled = true;
  try {
    const data = await apiFetch(
      "/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name, username, password }),
      },
      { redirectOn401: false }
    );
    await enterApp(data.user);
  } catch (err) {
    els.authError.textContent = err.message;
    els.authError.hidden = false;
  } finally {
    els.registerSubmitBtn.disabled = false;
  }
}

async function handleLogout() {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    // Abaikan error jaringan saat logout
  }
  history.replaceState(null, "", window.location.pathname);
  showAuthScreen("Anda telah keluar dari sistem.");
}

function downloadCsvFile(filename, headers, rows) {
  const csvCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const csvContent =
    "\uFEFF" + [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/* INIT */
async function init() {
  setupDialogLightDismissFallback();
  setupMobileDrawer();
  setupPasswordToggle(els.toggleLoginPw, els.loginPassword);
  setupPasswordToggle(els.toggleRegPw, els.regPassword);
  sortTableFn = setupSortableTable(els.historyTable, els.historySortStatus);

  // Confirm Dialog
  els.confirmDialog.addEventListener("close", () => {
    const confirmed = els.confirmDialog.returnValue === "confirm";
    els.confirmDialog.returnValue = "";
    if (confirmResolver) {
      const fn = confirmResolver;
      confirmResolver = null;
      fn(confirmed);
    }
  });

  // Detail Dialog
  els.detailCloseBtn.addEventListener("click", () => els.detailDialog.close());
  els.detailDialog.addEventListener("close", () => {
    els.detailDialog.returnValue = "";
  });
  els.detailRerunBtn.addEventListener("click", async () => {
    const entry = detailRerunEntry;
    els.detailDialog.close();
    if (entry && state.user?.role === "user") {
      applyInputToForm(entry);
      switchPage("predict");
      await runPrediction(false);
    }
  });

  // Admin Sample Inspector Dialog
  els.adminSampleCloseBtn.addEventListener("click", () => els.adminSampleDialog.close());
  els.adminSampleDialog.addEventListener("close", () => {
    els.adminSampleDialog.returnValue = "";
  });

  // Admin Subtabs
  const dataTabs = [
    { key: "eval", btn: els.evalTabBtn, panel: els.evalTabPanel },
    { key: "dataset", btn: els.datasetTabBtn, panel: els.datasetTabPanel },
  ];
  els.evalTabBtn?.addEventListener("click", () => setSubtabGroup(dataTabs, "eval"));
  els.datasetTabBtn?.addEventListener("click", () => {
    setSubtabGroup(dataTabs, "dataset");
    if (!state.dataset.loaded) loadDatasetSamples();
  });

  const adminMonitorTabs = [
    { key: "users", btn: els.adminUsersTabBtn, panel: els.adminUsersTabPanel },
    { key: "audit", btn: els.adminAuditTabBtn, panel: els.adminAuditTabPanel },
  ];
  els.adminUsersTabBtn?.addEventListener("click", () => setSubtabGroup(adminMonitorTabs, "users"));
  els.adminAuditTabBtn?.addEventListener("click", () => setSubtabGroup(adminMonitorTabs, "audit"));

  // Admin Simulator Dialog
  const openAdminSimulator = () => {
    els.adminSimError.hidden = true;
    els.adminSimResultBox.hidden = true;
    els.adminSimDialog.returnValue = "";
    els.adminSimDialog.showModal();
  };
  els.openAdminSimBtn?.addEventListener("click", openAdminSimulator);
  els.goAdminSimQuickBtn?.addEventListener("click", openAdminSimulator);
  els.adminSimCloseBtn?.addEventListener("click", () => els.adminSimDialog.close());
  els.adminSimCancelBtn?.addEventListener("click", () => els.adminSimDialog.close());
  els.simDivisionSelect?.addEventListener("change", () =>
    syncSimDepartmentAndClass(els.simDepartmentSelect.value, els.simClassSelect.value)
  );
  els.simDepartmentSelect?.addEventListener("change", () => syncSimClassOnly());

  els.adminSimForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    els.adminSimError.hidden = true;
    const reviewText = els.simReviewInput.value.trim();
    const age = Number.parseInt(els.simAgeInput.value, 10);
    const feedback = Number.parseInt(els.simFeedbackInput.value, 10);

    if (
      reviewText.length < 3 ||
      !Number.isInteger(age) ||
      age < 15 ||
      age > 100 ||
      !Number.isInteger(feedback) ||
      feedback < 0
    ) {
      els.adminSimError.textContent =
        "Lengkapi teks ulasan (min. 3 karakter) serta rentang usia (15–100) & vote (>= 0).";
      els.adminSimError.hidden = false;
      return;
    }

    els.adminSimSubmitBtn.disabled = true;
    try {
      const sim = await apiFetch("/api/admin/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age,
          positive_feedback_count: feedback,
          division_name: els.simDivisionSelect.value,
          department_name: els.simDepartmentSelect.value,
          class_name: els.simClassSelect.value,
          title: "",
          review_text: reviewText,
          save_history: false,
        }),
      });
      const isPos = sim.prediction === 1;
      const shownProb = isPos ? sim.probabilities.recommended : sim.probabilities.not_recommended;
      els.adminSimResultBox.hidden = false;
      els.adminSimResultBox.innerHTML = `
        <div class="verdict-box ${isPos ? "is-pos" : "is-neg"}">
          <div class="verdict-top-row">
            <div>
              <span class="verdict-label">Simulasi Pipeline</span>
              <div class="verdict-status-wrap">
                <span class="verdict-icon" aria-hidden="true">${isPos ? "✓" : "!"}</span>
                <span class="verdict-status">${isPos ? "Direkomendasikan" : "Tidak Direkomendasikan"}</span>
              </div>
            </div>
            <div class="verdict-score-block">
              <span class="confidence-chip">${escapeHtml(sim.confidence_level)}</span>
              <strong class="verdict-big-pct num-tabular">${pct(shownProb)}</strong>
            </div>
          </div>
          <div class="bar-legend num-tabular">
            <span>Log-odds: <strong>${fmtNum(sim.diagnostics.log_odds, 4)}</strong></span>
            <span>Kosakata cocok: <strong>${sim.diagnostics.matched_vocab_tokens} token</strong></span>
          </div>
        </div>
        <div class="review-hl-box">${buildHighlightedTextHtml(reviewText, sim.summary?.highlight_terms || [])}</div>
      `;
    } catch (err) {
      els.adminSimError.textContent = err.message;
      els.adminSimError.hidden = false;
    } finally {
      els.adminSimSubmitBtn.disabled = false;
    }
  });

  // Profile Dialog (User & Admin)
  const openProfileModal = () => {
    if (!state.user) return;
    els.profileFullNameInput.value = state.user.full_name;
    if (els.profilePwUsernameMirror) els.profilePwUsernameMirror.value = state.user.username;
    els.profileCurPw.value = "";
    els.profileNewPw.value = "";
    els.profileNameError.hidden = true;
    els.profilePwError.hidden = true;
    els.profileDialog.returnValue = "";
    els.profileDialog.showModal();
  };
  els.openProfileBtn?.addEventListener("click", openProfileModal);
  els.mobileOpenProfileBtn?.addEventListener("click", () => {
    if (els.mobileNavDrawer?._closeDrawer) els.mobileNavDrawer._closeDrawer();
    openProfileModal();
  });
  els.profileCloseBtn?.addEventListener("click", () => els.profileDialog.close());

  els.profileNameForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    els.profileNameError.hidden = true;
    const fullName = els.profileFullNameInput.value.trim();
    if (fullName.length < 2) {
      els.profileNameError.textContent = "Nama tampilan minimal 2 karakter.";
      els.profileNameError.hidden = false;
      return;
    }
    els.saveProfileNameBtn.disabled = true;
    try {
      const data = await apiFetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName }),
      });
      updateUserIdentityUi(data.user);
      showToast("Nama profil berhasil diperbarui.");
    } catch (err) {
      els.profileNameError.textContent = err.message;
      els.profileNameError.hidden = false;
    } finally {
      els.saveProfileNameBtn.disabled = false;
    }
  });

  els.profilePwForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    els.profilePwError.hidden = true;
    const current_password = els.profileCurPw.value;
    const new_password = els.profileNewPw.value;
    if (!current_password || new_password.length < 6) {
      els.profilePwError.textContent = "Isi kata sandi saat ini dan kata sandi baru minimal 6 karakter.";
      els.profilePwError.hidden = false;
      return;
    }
    els.saveProfilePwBtn.disabled = true;
    try {
      await apiFetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current_password, new_password }),
      });
      els.profileCurPw.value = "";
      els.profileNewPw.value = "";
      showToast("Kata sandi akun berhasil diperbarui.");
    } catch (err) {
      els.profilePwError.textContent = err.message;
      els.profilePwError.hidden = false;
    } finally {
      els.saveProfilePwBtn.disabled = false;
    }
  });

  // Admin Create User Dialog
  els.openCreateUserBtn?.addEventListener("click", () => {
    els.newUserFullName.value = "";
    els.newUserUsername.value = "";
    els.newUserPassword.value = "";
    els.newUserRole.value = "user";
    els.createUserError.hidden = true;
    els.createUserDialog.returnValue = "";
    els.createUserDialog.showModal();
  });
  els.createUserCloseBtn?.addEventListener("click", () => els.createUserDialog.close());
  els.createUserCancelBtn?.addEventListener("click", () => els.createUserDialog.close());
  els.createUserForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    els.createUserError.hidden = true;
    const full_name = els.newUserFullName.value.trim();
    const username = els.newUserUsername.value.trim();
    const password = els.newUserPassword.value;
    const role = els.newUserRole.value;
    if (full_name.length < 2 || username.length < 3 || password.length < 6) {
      els.createUserError.textContent =
        "Nama min. 2 karakter, username min. 3 karakter, kata sandi min. 6 karakter.";
      els.createUserError.hidden = false;
      return;
    }
    els.createUserSubmitBtn.disabled = true;
    try {
      await apiFetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name, username, password, role }),
      });
      els.createUserDialog.close();
      await loadAdminMonitorPage();
      await loadAdminOverview();
      showToast(`Akun @${username} (${role}) berhasil dibuat.`);
    } catch (err) {
      els.createUserError.textContent = err.message;
      els.createUserError.hidden = false;
    } finally {
      els.createUserSubmitBtn.disabled = false;
    }
  });

  // Admin Reset Password Dialog
  els.resetPwCloseBtn?.addEventListener("click", () => els.resetPwDialog.close());
  els.resetPwCancelBtn?.addEventListener("click", () => els.resetPwDialog.close());
  els.resetPwForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    els.resetPwError.hidden = true;
    const target = state.resetPwTarget;
    const new_password = els.resetPwInput.value;
    if (!target || new_password.length < 6) {
      els.resetPwError.textContent = "Kata sandi baru minimal 6 karakter.";
      els.resetPwError.hidden = false;
      return;
    }
    els.resetPwSubmitBtn.disabled = true;
    try {
      await apiFetch(`/api/admin/users/${target.id}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ new_password }),
      });
      els.resetPwDialog.close();
      showToast(`Kata sandi untuk @${target.username} telah direset.`);
    } catch (err) {
      els.resetPwError.textContent = err.message;
      els.resetPwError.hidden = false;
    } finally {
      els.resetPwSubmitBtn.disabled = false;
    }
  });

  // Landing interactions
  els.landingSampleTabs.forEach((tab) => {
    tab.addEventListener("click", () => updateLandingSample(tab.dataset.sample));
  });
  els.landingDemoForm?.addEventListener("submit", runLandingDemo);
  els.landingDeptSelect?.addEventListener("change", () => {
    const opt = els.landingDeptSelect.selectedOptions?.[0];
    if (els.landingDemoCat && opt) {
      els.landingDemoCat.textContent = `${opt.textContent.trim()} · Reguler`;
    }
  });
  els.landingLoginBtn.addEventListener("click", () => showAuthScreen("", "login"));
  els.landingRegisterBtn.addEventListener("click", () => showAuthScreen("", "register"));
  els.landingStartBtn.addEventListener("click", () => {
    if (state.user) {
      els.landingScreen.hidden = true;
      els.appShell.hidden = false;
      switchPage(state.user.role === "admin" ? "dashboard" : "predict");
    } else {
      showAuthScreen("", "login");
    }
  });
  els.landingQuickDemoBtn?.addEventListener("click", async () => {
    els.landingQuickDemoBtn.disabled = true;
    try {
      await loginWithCredentials("mahasiswa", "uasml2026");
      showToast("Masuk ke akun demo pembeli.");
    } catch (err) {
      showToast(err.message, "error");
      showAuthScreen("", "login");
    } finally {
      els.landingQuickDemoBtn.disabled = false;
    }
  });
  els.landingOpenAppBtn.addEventListener("click", () => {
    if (!state.user) return;
    els.landingScreen.hidden = true;
    els.appShell.hidden = false;
    switchPage(state.activePage || "dashboard");
  });
  els.landingLogoutBtn.addEventListener("click", handleLogout);
  els.authBackBtn.addEventListener("click", showLandingScreen);

  // Auth events
  els.authTabLogin.addEventListener("click", () => setAuthMode("login"));
  els.authTabRegister.addEventListener("click", () => setAuthMode("register"));
  els.loginForm.addEventListener("submit", handleLogin);
  els.registerForm.addEventListener("submit", handleRegister);

  [els.loginUsername, els.loginPassword, els.regFullName, els.regUsername, els.regPassword].forEach(
    (input) => {
      if (input) input.addEventListener("input", () => setFieldError(input, ""));
    }
  );
  [els.ageInput, els.reviewInput].forEach((input) => {
    if (input) {
      input.addEventListener("input", () => {
        setFieldError(input, "");
        updateContextSummaryBadge();
      });
    }
  });

  document.querySelectorAll(".demo-fill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setAuthMode("login");
      els.loginUsername.value = btn.dataset.user;
      els.loginPassword.value = btn.dataset.pass;
      els.loginForm.requestSubmit();
    });
  });

  // App navigation
  els.sideLinks.forEach((btn) => {
    btn.addEventListener("click", () => switchPage(btn.dataset.page));
  });
  els.sidebarBrandLink?.addEventListener("click", (e) => {
    e.preventDefault();
    switchPage("dashboard");
  });
  els.goLandingBtn.addEventListener("click", showLandingScreen);
  els.logoutBtn.addEventListener("click", handleLogout);
  if (els.mobileGoLandingBtn) {
    els.mobileGoLandingBtn.addEventListener("click", () => {
      if (els.mobileNavDrawer?._closeDrawer) els.mobileNavDrawer._closeDrawer();
      showLandingScreen();
    });
  }
  if (els.mobileLogoutBtn) {
    els.mobileLogoutBtn.addEventListener("click", () => {
      if (els.mobileNavDrawer?._closeDrawer) els.mobileNavDrawer._closeDrawer();
      handleLogout();
    });
  }

  window.addEventListener("hashchange", () => {
    if (!state.user) return;
    const target = window.location.hash.replace("#", "").trim();
    if (target && canAccessPage(target) && target !== state.activePage) {
      switchPage(target, { updateHash: false });
    }
  });

  els.goPredictBtn.addEventListener("click", () => switchPage("predict"));
  els.goDataEvalBtn.addEventListener("click", () => switchPage("data"));
  els.goHistoryBtn.addEventListener("click", () => switchPage("history"));
  els.goAdminMonitorBtn.addEventListener("click", () => switchPage("admin-users"));
  els.openHistoryFromResult.addEventListener("click", () => switchPage("history"));

  // Predict interactions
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

  els.presetButtons.addEventListener("click", (e) => {
    const btn = e.target.closest(".preset-btn");
    if (!btn) return;
    const preset = state.metadata?.presets?.[Number(btn.dataset.idx)];
    if (preset) applyInputToForm(preset);
  });

  els.phraseHelperButtons.addEventListener("click", (e) => {
    const btn = e.target.closest(".phrase-btn");
    if (!btn) return;
    const helper = state.metadata?.phrase_helpers?.[Number(btn.dataset.idx)];
    if (!helper) return;
    const cur = els.reviewInput.value.trim();
    els.reviewInput.value = cur ? `${cur} ${helper.text}` : helper.text;
    state.groundTruth = null;
    setFieldError(els.reviewInput, "");
    updateReviewCounter();
    els.reviewInput.focus();
  });

  els.randomSampleBtn.addEventListener("click", async () => {
    els.randomSampleBtn.disabled = true;
    try {
      const dept = els.departmentSelect.value;
      const qs = dept ? `?department=${encodeURIComponent(dept)}` : "";
      const row = await apiFetch(`/api/dataset/random${qs}`);
      applyInputToForm(row, {
        groundTruth: { recommended_ind: row.recommended_ind, rating: row.rating },
      });
      showToast("Sampel ulasan asli dimuat ke form.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      els.randomSampleBtn.disabled = false;
    }
  });

  els.resetPredictBtn.addEventListener("click", resetPredictForm);

  els.predictForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runPrediction(els.saveHistoryCheck.checked);
  });

  // Dashboard recent click
  els.dashRecentBody.addEventListener("click", (e) => {
    const btn = e.target.closest(".open-dash-detail-btn");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const entry = state.dashboardRecent.find((x) => x.id === id) || state.history.find((x) => x.id === id);
    if (entry) openDetailModal(entry, { allowRerun: true });
  });

  // History actions
  els.refreshHistoryBtn.addEventListener("click", async () => {
    try {
      await fetchHistory({ refreshDashboardRecent: true });
      showToast("Riwayat diperbarui.");
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  els.resetHistoryFilterBtn.addEventListener("click", async () => {
    els.historySearchInput.value = "";
    els.historyStatusFilter.value = "";
    els.historyDeptFilter.value = "";
    await fetchHistory();
  });

  els.loadMoreHistoryBtn.addEventListener("click", async () => {
    try {
      await fetchHistory({ append: true });
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  let histTimer = null;
  els.historySearchInput.addEventListener("input", () => {
    clearTimeout(histTimer);
    histTimer = setTimeout(() => fetchHistory(), 250);
  });
  els.historyStatusFilter.addEventListener("change", () => fetchHistory());
  els.historyDeptFilter.addEventListener("change", () => fetchHistory());

  els.historyMobileSort?.addEventListener("change", () => {
    if (!sortTableFn) return;
    const [colStr, dir] = (els.historyMobileSort.value || "0:descending").split(":");
    sortTableFn(Number(colStr), dir);
  });

  els.historyTableBody.addEventListener("click", async (e) => {
    const detailBtn = e.target.closest(".detail-hist-btn");
    if (detailBtn) {
      const id = Number(detailBtn.dataset.id);
      const entry = state.history.find((x) => x.id === id);
      if (entry) openDetailModal(entry, { allowRerun: true });
      return;
    }

    const delBtn = e.target.closest(".del-hist-btn");
    if (delBtn) {
      const id = Number(delBtn.dataset.id);
      try {
        await apiFetch(`/api/history/${id}`, { method: "DELETE" });
        await fetchHistory({ refreshDashboardRecent: true });
        showToast("Item riwayat dihapus.");
      } catch (err) {
        showToast(err.message, "error");
      }
      return;
    }

    const reloadBtn = e.target.closest(".reload-hist-btn");
    if (reloadBtn) {
      const id = Number(reloadBtn.dataset.id);
      const entry = state.history.find((x) => x.id === id);
      if (entry) {
        applyInputToForm(entry);
        switchPage("predict");
        await runPrediction(false);
      }
    }
  });

  els.exportHistoryCsvBtn.addEventListener("click", async () => {
    try {
      const allData = await apiFetch("/api/history?limit=200&offset=0");
      const list = allData.items || [];
      if (!list.length) return;
      downloadCsvFile(
        "riwayat-prediksi-veloura.csv",
        [
          "Waktu",
          "Division",
          "Department",
          "Class",
          "Usia",
          "Judul Ulasan",
          "Isi Ulasan",
          "Status Prediksi",
          "Keyakinan (%)",
        ],
        list.map((item) => [
          formatTime(item.created_at),
          item.division_name,
          item.department_name,
          item.class_name,
          item.age,
          item.title || "",
          item.review_text || "",
          item.prediction === 1 ? "Direkomendasikan" : "Tidak Direkomendasikan",
          fmtNum(item.confidence * 100, 1),
        ])
      );
      showToast(`${list.length} riwayat berhasil diunduh ke CSV.`);
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  els.clearHistoryBtn.addEventListener("click", async () => {
    const ok = await askConfirm({
      title: "Hapus Semua Riwayat?",
      message: `Seluruh ${state.historyStats.total} riwayat prediksi di akun Anda akan dihapus permanen dan tidak bisa dikembalikan.`,
      confirmLabel: "Hapus Semua",
      isDanger: true,
    });
    if (!ok) return;
    try {
      await apiFetch("/api/history", { method: "DELETE" });
      await fetchHistory({ refreshDashboardRecent: true });
      showToast("Semua riwayat berhasil dihapus.");
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  // Admin Dataset Explorer
  let datasetTimer = null;
  const reloadSamples = () => {
    state.dataset.offset = 0;
    loadDatasetSamples();
  };
  els.filterDivision.addEventListener("change", reloadSamples);
  els.filterDepartment.addEventListener("change", reloadSamples);
  els.filterClass?.addEventListener("change", reloadSamples);
  els.filterLabel.addEventListener("change", reloadSamples);
  els.filterSearch.addEventListener("input", () => {
    clearTimeout(datasetTimer);
    datasetTimer = setTimeout(reloadSamples, 250);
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
  els.adminRandomSampleBtn.addEventListener("click", async () => {
    els.adminRandomSampleBtn.disabled = true;
    try {
      const dept = els.filterDepartment.value;
      const lbl = els.filterLabel.value;
      const params = new URLSearchParams();
      if (dept) params.set("department", dept);
      if (lbl !== "") params.set("recommended", lbl);
      const qs = params.toString() ? `?${params.toString()}` : "";
      const row = await apiFetch(`/api/dataset/random${qs}`);
      inspectDatasetSampleAsAdmin(row);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      els.adminRandomSampleBtn.disabled = false;
    }
  });

  els.printEvalBtn.addEventListener("click", () => window.print());

  // Admin Monitor & Users
  els.refreshAdminMonitorBtn.addEventListener("click", async () => {
    await loadAdminMonitorPage();
    showToast("Data monitor admin diperbarui.");
  });

  els.adminUsersBody.addEventListener("click", async (e) => {
    const roleBtn = e.target.closest(".toggle-role-btn");
    if (roleBtn) {
      const id = Number(roleBtn.dataset.id);
      const username = roleBtn.dataset.user;
      const nextRole = roleBtn.dataset.nextRole;
      const ok = await askConfirm({
        title: "Ubah Peran Pengguna?",
        message: `Ubah peran akun @${username} menjadi "${nextRole}"?`,
        confirmLabel: `Jadikan ${nextRole}`,
        isDanger: false,
      });
      if (!ok) return;
      try {
        await apiFetch(`/api/admin/users/${id}/role`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: nextRole }),
        });
        await loadAdminMonitorPage();
        await loadAdminOverview();
        showToast(`Peran @${username} diubah menjadi ${nextRole}.`);
      } catch (err) {
        showToast(err.message, "error");
      }
      return;
    }

    const resetBtn = e.target.closest(".reset-pw-btn");
    if (resetBtn) {
      state.resetPwTarget = { id: Number(resetBtn.dataset.id), username: resetBtn.dataset.user };
      if (els.resetPwUsernameMirror) els.resetPwUsernameMirror.value = state.resetPwTarget.username;
      els.resetPwDesc.textContent = `Tetapkan kata sandi baru untuk akun @${state.resetPwTarget.username}.`;
      els.resetPwInput.value = "";
      els.resetPwError.hidden = true;
      els.resetPwDialog.returnValue = "";
      els.resetPwDialog.showModal();
      return;
    }

    const delBtn = e.target.closest(".del-user-btn");
    if (delBtn) {
      const id = Number(delBtn.dataset.id);
      const username = delBtn.dataset.user;
      const ok = await askConfirm({
        title: `Hapus Akun @${username}?`,
        message: `Akun @${username} beserta seluruh sesi dan riwayat prediksinya akan dihapus permanen.`,
        confirmLabel: "Hapus Akun",
        isDanger: true,
      });
      if (!ok) return;
      try {
        await apiFetch(`/api/admin/users/${id}`, { method: "DELETE" });
        await loadAdminMonitorPage();
        await loadAdminOverview();
        showToast(`Akun @${username} telah dihapus.`);
      } catch (err) {
        showToast(err.message, "error");
      }
    }
  });

  let adminPredTimer = null;
  const reloadAdminPreds = () => {
    state.adminPreds.offset = 0;
    loadAdminPredictions();
  };
  els.adminPredUserFilter.addEventListener("change", reloadAdminPreds);
  els.adminPredStatusFilter.addEventListener("change", reloadAdminPreds);
  els.adminPredSearch.addEventListener("input", () => {
    clearTimeout(adminPredTimer);
    adminPredTimer = setTimeout(reloadAdminPreds, 250);
  });
  els.adminPredPrevBtn.addEventListener("click", () => {
    state.adminPreds.offset = Math.max(0, state.adminPreds.offset - state.adminPreds.limit);
    loadAdminPredictions();
  });
  els.adminPredNextBtn.addEventListener("click", () => {
    if (state.adminPreds.offset + state.adminPreds.limit < state.adminPreds.total) {
      state.adminPreds.offset += state.adminPreds.limit;
      loadAdminPredictions();
    }
  });

  els.adminPredBody.addEventListener("click", async (e) => {
    const detailBtn = e.target.closest(".admin-pred-detail-btn");
    if (detailBtn) {
      const entry = state.adminPreds.items[Number(detailBtn.dataset.idx)];
      if (entry) openDetailModal(entry, { allowRerun: false });
      return;
    }

    const delBtn = e.target.closest(".admin-pred-del-btn");
    if (delBtn) {
      const id = Number(delBtn.dataset.id);
      const ok = await askConfirm({
        title: "Hapus Log Prediksi?",
        message: "Entri log prediksi ini akan dihapus permanen dari database.",
        confirmLabel: "Hapus Log",
        isDanger: true,
      });
      if (!ok) return;
      try {
        await apiFetch(`/api/admin/predictions/${id}`, { method: "DELETE" });
        await loadAdminMonitorPage();
        await loadAdminOverview();
        showToast("Log prediksi dihapus.");
      } catch (err) {
        showToast(err.message, "error");
      }
    }
  });

  els.exportAdminCsvBtn.addEventListener("click", async () => {
    try {
      const data = await apiFetch("/api/admin/predictions?limit=200&offset=0");
      const list = data.items || [];
      if (!list.length) return;
      downloadCsvFile(
        "audit-prediksi-veloura.csv",
        [
          "Waktu",
          "Username",
          "Nama",
          "Department",
          "Class",
          "Usia",
          "Vote",
          "Judul",
          "Ulasan",
          "Prediksi",
          "Keyakinan (%)",
        ],
        list.map((item) => [
          formatTime(item.created_at),
          item.username,
          item.full_name,
          item.department_name,
          item.class_name,
          item.age,
          item.positive_feedback_count,
          item.title || "",
          item.review_text || "",
          item.prediction === 1 ? "Direkomendasikan" : "Tidak Direkomendasikan",
          fmtNum(item.confidence * 100, 1),
        ])
      );
      showToast(`${list.length} entri audit diunduh ke CSV.`);
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  // Session check (returns 200 even when guest so console has zero 401 errors)
  try {
    const data = await apiFetch("/api/auth/session", {}, { redirectOn401: false });
    if (data?.authenticated && data?.user) {
      await enterApp(data.user);
      return;
    }
  } catch {
    // Fallback to guest landing view
  }
  showLandingScreen();
}

init();
