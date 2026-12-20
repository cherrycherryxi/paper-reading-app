const AUTH_TOKEN_KEY = "paper-reading-auth-token-v1";
const DEFAULT_BOOK_COVER_URL = "./assets/default-book-cover.jpeg?v=20260519g";
const QUOTE_IMAGE_MAX_PX = 1800;
// 分辨率保持 1800px（OCR 靠分辨率认字，见 ui-redesign「enough resolution」回归）；
// 质量从 0.92 降到 0.80 以缩小上传体积（584KB→~350KB），手机上传慢时快速识别更快。
// 降质量只增轻微压缩噪声、不损文字锐度，对百度 OCR 安全（历史 OCR 故障均为「图太大」）。
const QUOTE_IMAGE_QUALITY = 0.80;

const initialState = {
  books: [],
  sessions: [],
  quotes: [],
  chatHistories: {},
  chatContexts: {},
  connections: [],
  customQuoteTags: [],
  memories: [],
};

const statusMap = {
  reading: "阅读中",
  wishlist: "想读",
  paused: "暂停",
  finished: "已读完",
};

const ocrStatusMap = {
  pending: "识别中",
  done: "识别完成",
  failed: "识别失败",
};

const bookStatusOrder = {
  reading: 0,
  finished: 1,
  wishlist: 2,
  paused: 3,
};

const quoteKindMap = {
  quote: "摘抄",
  note: "笔记",
  question: "问题",
};

const quoteCoverMarkMap = {
  quote: "“",
  note: "✎",
  question: "?",
};

const quoteCoverLabelMap = {
  quote: "原文摘抄",
  note: "我的笔记",
  question: "我的问题",
};

const els = {
  bookForm: document.querySelector("#bookForm"),
  sessionForm: document.querySelector("#sessionForm"),
  quoteForm: document.querySelector("#quoteForm"),
  registerForm: document.querySelector("#registerForm"),
  loginForm: document.querySelector("#loginForm"),
  forgotPasswordBtn: document.querySelector("#forgotPasswordBtn"),
  forgotPasswordDialog: document.querySelector("#forgotPasswordDialog"),
  forgotPasswordForm: document.querySelector("#forgotPasswordForm"),
  forgotPasswordCancelBtn: document.querySelector("#forgotPasswordCancelBtn"),
  resetPasswordDialog: document.querySelector("#resetPasswordDialog"),
  resetPasswordForm: document.querySelector("#resetPasswordForm"),
  resetPasswordToken: document.querySelector("#resetPasswordToken"),
  resetPasswordCancelBtn: document.querySelector("#resetPasswordCancelBtn"),
  quoteTypeChips: document.querySelector("#quoteTypeChips"),
  quoteSearch: document.querySelector("#quoteSearch"),
  statusFilterChips: document.querySelector("#statusFilterChips"),
  tagFilterStrip: document.querySelector("#tagFilterStrip"),
  tagFilterDialog: document.querySelector("#tagFilterDialog"),
  tagFilterSearchInput: document.querySelector("#tagFilterSearchInput"),
  tagFilterDialogList: document.querySelector("#tagFilterDialogList"),
  tagFilterDialogEmpty: document.querySelector("#tagFilterDialogEmpty"),
  booksSearchInput: document.querySelector("#booksSearchInput"),
  clearBookFiltersBtn: document.querySelector("#clearBookFiltersBtn"),
  clearSessionFiltersBtn: document.querySelector("#clearSessionFiltersBtn"),
  clearQuoteFiltersBtn: document.querySelector("#clearQuoteFiltersBtn"),
  clearConnectionFiltersBtn: document.querySelector("#clearConnectionFiltersBtn"),
  booksResultCount: document.querySelector("#booksResultCount"),
  importInput: document.querySelector("#importInput"),
  importResultDialog: document.querySelector("#importResultDialog"),
  importResultList: document.querySelector("#importResultList"),
  importResultOkBtn: document.querySelector("#importResultOkBtn"),
  importExcelInput: document.querySelector("#importExcelInput"),
  importDoubanInput: document.querySelector("#importDoubanInput"),
  shelfOcrInput: document.querySelector("#shelfOcrInput"),
  shelfOcrDialog: document.querySelector("#shelfOcrDialog"),
  shelfOcrList: document.querySelector("#shelfOcrList"),
  shelfOcrSummary: document.querySelector("#shelfOcrSummary"),
  shelfOcrStatus: document.querySelector("#shelfOcrStatus"),
  shelfOcrConfirmBtn: document.querySelector("#shelfOcrConfirmBtn"),
  importExcelBooksBtn: document.querySelector("#importExcelBooksBtn"),
  importExcelDialog: document.querySelector("#importExcelDialog"),
  downloadExcelTemplateBtn: document.querySelector("#downloadExcelTemplateBtn"),
  chooseExcelFileBtn: document.querySelector("#chooseExcelFileBtn"),
  importExcelCancelBtn: document.querySelector("#importExcelCancelBtn"),
  exportButton: document.querySelector("#exportButton"),
  clearLogsBtn: document.querySelector("#clearLogsBtn"),
  logoutBtn: document.querySelector("#logoutBtn"),
  logoutAllBtn: document.querySelector("#logoutAllBtn"),
  planSummary: document.querySelector("#planSummary"),
  exportAccountBtn: document.querySelector("#exportAccountBtn"),
  deleteAccountBtn: document.querySelector("#deleteAccountBtn"),
  memoryForm: document.querySelector("#memoryForm"),
  memoriesList: document.querySelector("#memoriesList"),
  booksList: document.querySelector("#booksList"),
  timeline: document.querySelector("#timeline"),
  sessionSearch: document.querySelector("#sessionSearch"),
  sessionStats: document.querySelector("#sessionStats"),
  quotesList: document.querySelector("#quotesList"),
  logsList: document.querySelector("#modelLogsList"),
  meSummary: document.querySelector("#meSummary"),
  readingInsightsStatus: document.querySelector("#readingInsightsStatus"),
  refreshReadingInsightsBtn: document.querySelector("#refreshReadingInsightsBtn"),
  shareReadingInsightsBtn: document.querySelector("#shareReadingInsightsBtn"),
  meMemoryCount: document.querySelector("#meMemoryCount"),
  meMemoryPreview: document.querySelector("#meMemoryPreview"),
  meImportExcelBtn: document.querySelector("#meImportExcelBtn"),
  meAvatarBtn: document.querySelector("#meAvatarBtn"),
  meAvatarDot: document.querySelector("#meAvatarDot"),
  meDrawer: document.querySelector("#meDrawer"),
  meDrawerOverlay: document.querySelector("#meDrawerOverlay"),
  profileStatusPill: document.querySelector("#profileStatusPill"),
  readingCompletionRate: document.querySelector("#readingCompletionRate"),
  readingCompletionBar: document.querySelector("#readingCompletionBar"),
  authPanel: document.querySelector("#authPanel"),
  userPanel: document.querySelector("#userPanel"),
  currentUsername: document.querySelector("#currentUsername"),
  currentUserMeta: document.querySelector("#currentUserMeta"),
  sessionBookSelect: document.querySelector("#sessionBookSelect"),
  quoteBookSelect: document.querySelector("#quoteBookSelect"),
  quoteContent: document.querySelector("#quoteContent"),
  bookImageInput: document.querySelector("#bookImageInput"),
  bookOcrButton: document.querySelector("#bookOcrButton"),
  bookImageStatus: document.querySelector("#bookImageStatus"),
  bookImagePreview: document.querySelector("#bookImagePreview"),
  bookPreviewImg: document.querySelector("#bookPreviewImg"),
  bookEditDialog: document.querySelector("#bookEditDialog"),
  bookEditForm: document.querySelector("#bookEditForm"),
  bookEditDialogTitle: document.querySelector("#bookEditDialogTitle"),
  bookEditImageInput: document.querySelector("#bookEditImageInput"),
  bookEditImageStatus: document.querySelector("#bookEditImageStatus"),
  bookEditImagePreview: document.querySelector("#bookEditImagePreview"),
  bookEditPreviewImg: document.querySelector("#bookEditPreviewImg"),
  bookDetailDialog: document.querySelector("#bookDetailDialog"),
  bookDetailTitle: document.querySelector("#bookDetailTitle"),
  bookDetailMeta: document.querySelector("#bookDetailMeta"),
  bookDetailTags: document.querySelector("#bookDetailTags"),
  bookDetailIntro: document.querySelector("#bookDetailIntro"),
  bookDetailSessionsSummary: document.querySelector("#bookDetailSessionsSummary"),
  bookDetailSessions: document.querySelector("#bookDetailSessions"),
  bookDetailQuotes: document.querySelector("#bookDetailQuotes"),
  organizeDialog: document.querySelector("#organizeDialog"),
  organizeDialogMeta: document.querySelector("#organizeDialogMeta"),
  organizeRawText: document.querySelector("#organizeRawText"),
  organizeSubmitBtn: document.querySelector("#organizeSubmitBtn"),
  organizeTabPaste: document.querySelector("#organizeTabPaste"),
  organizeTabPhoto: document.querySelector("#organizeTabPhoto"),
  organizePastePane: document.querySelector("#organizePastePane"),
  organizePhotoPane: document.querySelector("#organizePhotoPane"),
  organizePhotoPreview: document.querySelector("#organizePhotoPreview"),
  organizePhotoImg: document.querySelector("#organizePhotoImg"),
  organizePickPhotoBtn: document.querySelector("#organizePickPhotoBtn"),
  candidatesDialog: document.querySelector("#candidatesDialog"),
  candidatesDialogMeta: document.querySelector("#candidatesDialogMeta"),
  candidatesList: document.querySelector("#candidatesList"),
  quoteImageInput: document.querySelector("#quoteImageInput"),
  quoteImageInput2: document.querySelector("#quoteImageInput2"),
  quoteFirstImageControl: document.querySelector("#quoteFirstImageControl"),
  quoteFirstImageLabel: document.querySelector("#quoteFirstImageLabel"),
  quoteSecondImageControl: document.querySelector("#quoteSecondImageControl"),
  quoteSecondImageLabel: document.querySelector("#quoteSecondImageLabel"),
  quoteCropActions: document.querySelector("#quoteCropActions"),
  quoteCropFirstButton: document.querySelector("#quoteCropFirstButton"),
  quoteCropSecondButton: document.querySelector("#quoteCropSecondButton"),
  quoteImagePreview: document.querySelector("#quoteImagePreview"),
  quotePreviewImg: document.querySelector("#quotePreviewImg"),
  quoteCropDialog: document.querySelector("#quoteCropDialog"),
  quoteCropImage: document.querySelector("#quoteCropImage"),
  quoteCropFrame: document.querySelector("#quoteCropFrame"),
  quoteCropStage: document.querySelector("#quoteCropStage"),
  quoteCropResetButton: document.querySelector("#quoteCropResetButton"),
  quoteCropCancelButton: document.querySelector("#quoteCropCancelButton"),
  quoteCropApplyButton: document.querySelector("#quoteCropApplyButton"),
  ocrButton: document.querySelector("#ocrButton"),
  aiOcrButton: document.querySelector("#aiOcrButton"),
  ocrStatus: document.querySelector("#ocrStatus"),
  ocrLineSelector: document.querySelector("#ocrLineSelector"),
  heroBooks: document.querySelector("#heroBooks"),
  heroMinutes: document.querySelector("#heroMinutes"),
  heroQuotes: document.querySelector("#heroQuotes"),
  toast: document.querySelector("#toast"),
  deleteBookDialog: document.querySelector("#deleteBookDialog"),
  deleteBookMessage: document.querySelector("#deleteBookMessage"),
  deleteBookConfirmBtn: document.querySelector("#deleteBookConfirmBtn"),
  deleteBookCancelBtn: document.querySelector("#deleteBookCancelBtn"),
  confirmDialog: document.querySelector("#confirmDialog"),
  confirmDialogMessage: document.querySelector("#confirmDialogMessage"),
  confirmDialogConfirmBtn: document.querySelector("#confirmDialogConfirmBtn"),
  confirmDialogCancelBtn: document.querySelector("#confirmDialogCancelBtn"),
  confirmDialogInputWrap: document.querySelector("#confirmDialogInputWrap"),
  confirmDialogInput: document.querySelector("#confirmDialogInput"),
  quoteDiscardDialog: document.querySelector("#quoteDiscardDialog"),
  quoteDiscardSaveBtn: document.querySelector("#quoteDiscardSaveBtn"),
  quoteDiscardContinueBtn: document.querySelector("#quoteDiscardContinueBtn"),
  quoteDiscardExitBtn: document.querySelector("#quoteDiscardExitBtn"),
  quoteManageTagsBtn: document.querySelector("#quoteManageTagsBtn"),
  manageTagsDialog: document.querySelector("#manageTagsDialog"),
  manageTagsList: document.querySelector("#manageTagsList"),
  bookDialog: document.querySelector("#bookDialog"),
  sessionDialog: document.querySelector("#sessionDialog"),
  quoteDialog: document.querySelector("#quoteDialog"),
  quoteCancelBtn: document.querySelector("#quoteCancelBtn"),
  openBookDialogBtn: document.querySelector("#openBookDialogBtn"),
  sampleBanner: document.querySelector("#sampleBanner"),
  sampleBannerText: document.querySelector("#sampleBanner .sample-banner-text"),
  demoLoginBtn: document.querySelector("#demoLoginBtn"),
  clearSampleBtn: document.querySelector("#clearSampleBtn"),
  openSessionDialogBtn: document.querySelector("#openSessionDialogBtn"),
  openQuoteDialogBtn: document.querySelector("#openQuoteDialogBtn"),
  openConnectionDialogBtn: document.querySelector("#openConnectionDialogBtn"),
  connectionDialog: document.querySelector("#connectionDialog"),
  connectionForm: document.querySelector("#connectionForm"),
  connectionsList: document.querySelector("#connectionsList"),
  connectionSearch: document.querySelector("#connectionSearch"),
  connectionKindChips: document.querySelector("#connectionKindChips"),
  quoteDetailChatBtn: document.querySelector("#quoteDetailChatBtn"),
  quoteDetailConnectBtn: document.querySelector("#quoteDetailConnectBtn"),
  mobileTabs: document.querySelectorAll(".mobile-tab"),
};

let authToken = localStorage.getItem(AUTH_TOKEN_KEY) || "";
let currentUser = null;
let sessionLoadPending = false;
let sessionNeedsRetry = false;
let state = structuredClone(initialState);
// OPT-029 Layer B / E35: optimistic-locking token for the user's state. Set
// from every server response that carries `stateVersion` (see apiFetch) and
// echoed back on PUT /api/state so the server can reject a stale overwrite.
let stateVersion = "";
let readingInsightNarratives = null;
let readingInsightNarrativeKey = "";
let readingInsightsLoading = false;
let pendingBookImage = null;
let pendingBookEditImage = null;
// AI 起草的读后感原文（OPT-101）。保存时拿它和 textarea 里的文本比对：一字未改才算
// AI 来源（book.reviewIsAi），用户改过就算自己写的——展示时要与手写读后感区分。
let pendingAiReview = null;
let pendingQuoteImage = null;
let pendingQuoteImage2 = null;
let secondPageOcrRetry = null;
let quoteCropState = null;
let lastQuoteBookId = "";
// Whether the open quote dialog is for a brand-new quote (vs editing an
// existing one). OCR assigns the draft a real id mid-session, so existingId
// alone can't tell "new" from "edit" — track it explicitly so we still
// remember the book for the next 新增 (see addQuote / lastQuoteBookId).
let quoteDialogIsNew = false;
// 快速/AI OCR 会在服务端立即创建并落库一张 quote（AI 路径靠它做异步轮询回填）。若用户
// 识别后直接「取消」，这张卡片不应残留——记下「本次为新建卡片由 OCR 临时创建的 id」，
// 对话框未保存就关闭时静默删除它（见 addQuote 清空 / quoteDialog close 监听）。
let ocrProvisionalQuoteId = "";
let selectedQuoteTags = [];
const DEFAULT_QUOTE_TAGS = ["金句", "人物", "结构", "哲学", "启发", "情节", "叙事"];
// AI 读后感字数拆成两个数：给模型的「目标篇幅」与分享图「硬截断上限」。模型会略微超写，
// 上限必须比目标高、留余量，否则写满目标就在分享图里被切尾（OPT-108 曾把两者合成同一个
// 200，模型写到 207 就被切尾——这是问题根源）。书卡画布高度按行数动态计算，加长不溢版。
const BOOK_REVIEW_TARGET_CHARS = 200;   // 提示词目标：填满书卡又不啰嗦
const BOOK_REVIEW_MAX_CHARS = 260;      // 分享图硬截断上限：比目标高，容忍模型超写、避免切尾
// AI 起草且未经改动的读后感，展示时必须与手写读后感区分（OPT-101）。书详情页与分享卡共用同一措辞。
const REVIEW_AI_LABEL = "AI 根据笔记整理";
let toastTimer = null;
let selectedStatusFilter = "all";
let selectedTagFilter = "";
let searchQuery = "";
let _renderBooksId = 0;
// OPT-147: 保持首屏有限，避免书单增长时一次性创建全部书卡和事件监听器。
const BOOK_LIST_PAGE_SIZE = 24;
let _bookDetailCurrentId = "";
let _organizeCurrentBookId = "";
let _candidatesCurrentBookId = "";
let searchDebounceTimer = null;
let sessionSearchDebounceTimer = null;
let quoteSearchDebounceTimer = null;
let ocrRefreshTimer = null;
let remoteLogs = [];
// OPT-076: 时间线分页展示上限（无搜索时），点「加载更多」递增；模块级以在重渲间保留展开状态。
const SESSION_PAGE_SIZE = 10;
let sessionDisplayLimit = SESSION_PAGE_SIZE;
const TAG_FILTER_VISIBLE_LIMIT = 3;

function isTabActive(tabName) {
  return document.querySelector(`.layout [data-tab-section="${tabName}"]`)?.classList.contains("tab-active") || false;
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function getBackendBaseUrl() {
  return String(window.PAPER_READING_APP_CONFIG?.backendBaseUrl || "").replace(/\/$/, "");
}

function buildApiUrl(path) {
  return `${getBackendBaseUrl()}${path}`;
}

function resolveImageUrl(url) {
  if (!url) return "";
  // Relative path
  if (url.startsWith("/media/") || url.startsWith("/uploads/")) {
    return getBackendBaseUrl() + url;
  }
  // Absolute URL with possibly stale domain (e.g. old ngrok) — extract path from /media/ or /uploads/
  const pathMatch = url.match(/(\/(?:media|uploads)\/.+)$/);
  if (pathMatch) {
    return getBackendBaseUrl() + pathMatch[1];
  }
  return url;
}

// 书单等列表用的封面缩略图路径：把 /media|/uploads 下的图片映射到同目录的 .thumb.jpg
// （由 scripts/generate_thumbnails.py 用 sips 预生成，~30KB，避免书单一次性拉几十 MB 原图）。
// 非上传图（默认封面、data URI、外链）或已是缩略图则原样返回；缩略图不存在时前端 onerror 退回原图。
function thumbPath(url) {
  if (typeof url !== "string" || !url) return url;
  if (!/\/(?:media|uploads)\//.test(url)) return url;
  if (/\.thumb\.jpg(\?|$)/i.test(url)) return url;
  const [path, query] = url.split("?");
  return path.replace(/\.[^./]+$/, "") + ".thumb.jpg" + (query ? "?" + query : "");
}

function bindBookCoverImageFallback(card) {
  const cover = card.querySelector(".book-card-cover");
  const img = cover?.querySelector("img");
  if (!cover || !img) return;

  img.addEventListener("load", () => {
    if (img.naturalWidth > img.naturalHeight * 1.2) {
      cover.classList.add("is-landscape-cover");
    } else {
      cover.classList.remove("is-landscape-cover");
    }
  });
  img.addEventListener("error", () => {
    // 1) 缩略图缺失/加载失败 → 先退回原图（data-full 仅在有真实缩略图时才写）
    const full = img.dataset.full || "";
    if (full && img.dataset.triedFull !== "true") {
      img.dataset.triedFull = "true";
      img.src = full;
      return;
    }
    // 2) 原图也失败 → 默认封面
    if (img.dataset.fallbackApplied === "true") return;
    img.dataset.fallbackApplied = "true";
    cover.classList.add("has-default-cover");
    cover.classList.remove("is-landscape-cover");
    img.src = DEFAULT_BOOK_COVER_URL;
  });
  if (img.complete && img.naturalWidth > 0) {
    img.dispatchEvent(new Event("load"));
  }
}

function normalizeChatContext(context = null, fallbackBookId = "") {
  if (context && typeof context === "object") {
    if (context.type === "book") {
      const bookId = String(context.bookId || "").trim();
      return bookId ? { type: "book", bookId } : { type: "global" };
    }
    if (context.type === "quote") {
      const bookId = String(context.bookId || "").trim();
      const quoteId = String(context.quoteId || "").trim();
      if (quoteId) return bookId ? { type: "quote", bookId, quoteId } : { type: "quote", quoteId };
      if (bookId) return { type: "book", bookId };
    }
    if (context.type === "global") {
      return { type: "global" };
    }
  }
  const bookId = String(fallbackBookId || "").trim();
  return bookId ? { type: "book", bookId } : { type: "global" };
}

function chatContextHistoryKey(context) {
  const normalized = normalizeChatContext(context);
  if (normalized.type === "book") return `book:${normalized.bookId}`;
  if (normalized.type === "quote") return `quote:${normalized.quoteId}`;
  return "global";
}

function contextFromHistoryKey(historyKey, quotes = []) {
  const key = String(historyKey || "").trim();
  if (!key || key === "__general__" || key === "global") return { type: "global" };
  if (key.startsWith("book:")) return normalizeChatContext({ type: "book", bookId: key.slice(5) });
  if (key.startsWith("quote:")) {
    const quoteId = key.slice(6);
    const bookId = (Array.isArray(quotes) ? quotes : []).find((quote) => quote?.id === quoteId)?.bookId || "";
    return normalizeChatContext({ type: "quote", bookId, quoteId });
  }
  return normalizeChatContext({ type: "book", bookId: key });
}

function normalizeChatState(rawState = {}) {
  const sourceHistories = rawState.chatHistories && typeof rawState.chatHistories === "object"
    ? rawState.chatHistories
    : {};
  const rawContexts = rawState.chatContexts && typeof rawState.chatContexts === "object"
    ? rawState.chatContexts
    : {};
  const chatHistories = {};
  const chatContexts = {};
  Object.entries(sourceHistories).forEach(([key, value]) => {
    if (!Array.isArray(value)) return;
    const context = rawContexts[key] && typeof rawContexts[key] === "object"
      ? normalizeChatContext(rawContexts[key])
      : contextFromHistoryKey(key, rawState.quotes);
    const historyKey = chatContextHistoryKey(context);
    if (!chatHistories[historyKey]) {
      chatHistories[historyKey] = value;
      chatContexts[historyKey] = context;
    }
  });
  Object.entries(rawContexts).forEach(([key, value]) => {
    if (!value || typeof value !== "object") return;
    const context = normalizeChatContext(value);
    const historyKey = chatContextHistoryKey(context);
    if (chatHistories[historyKey]) chatContexts[historyKey] = context;
  });
  return { chatHistories, chatContexts };
}

function normalizeConnection(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) return null;
  const id = String(item.id || "").trim();
  const sourceType = String(item.sourceType || "").trim();
  const targetType = String(item.targetType || "").trim();
  const sourceId = String(item.sourceId || "").trim();
  const targetId = String(item.targetId || "").trim();
  if (!id || !["book", "quote"].includes(sourceType) || !["book", "quote"].includes(targetType) || !sourceId || !targetId) return null;
  const connection = {
    id, sourceType, sourceId, targetType, targetId,
    kind: String(item.kind || ""),
    thought: String(item.thought || ""),
    tags: Array.isArray(item.tags) ? item.tags.filter((tag) => typeof tag === "string" && tag.trim()).map((tag) => tag.trim()) : [],
    createdAt: String(item.createdAt || ""),
  };
  if (Object.prototype.hasOwnProperty.call(item, "isSample")) connection.isSample = Boolean(item.isSample);
  return connection;
}

function normalizeStateShape(rawState) {
  const base = rawState || structuredClone(initialState);
  const chat = normalizeChatState(base);
  return {
    ...base,
    books: Array.isArray(base.books) ? base.books.map(repairBookReadingDates) : [],
    sessions: Array.isArray(base.sessions) ? base.sessions : [],
    quotes: Array.isArray(base.quotes) ? base.quotes : [],
    connections: Array.isArray(base.connections) ? base.connections.map(normalizeConnection).filter(Boolean) : [],
    chatHistories: chat.chatHistories,
    chatContexts: chat.chatContexts,
    customQuoteTags: Array.isArray(base.customQuoteTags) ? base.customQuoteTags : [],
    memories: Array.isArray(base.memories) ? base.memories : [],
  };
}

function renderMemories() {
  if (!els.memoriesList) return;
  const memories = Array.isArray(state.memories) ? state.memories : [];
  els.memoriesList.innerHTML = memories.length
    ? memories.map((memory) => `<li data-memory-id="${escapeHtml(memory.id)}"><strong>${escapeHtml(memory.kind)}</strong> ${escapeHtml(memory.content)} <button type="button" class="button button-ghost button-small" data-edit-memory="${escapeHtml(memory.id)}">编辑</button> <button type="button" class="button button-ghost button-small danger-text" data-delete-memory="${escapeHtml(memory.id)}">删除</button></li>`).join("")
    : "<li class=\"me-memory-empty\">还没有长期记忆。只保存你亲自确认的偏好、观点和目标。</li>";
}

async function saveMemory(formData) {
  const content = String(formData.get("content") || "").trim();
  if (!content) return showToast("请写下要确认的阅读记忆");
  const id = String(formData.get("id") || "");
  const now = new Date().toISOString();
  const memory = { id: id || `memory-${Date.now()}-${Math.random().toString(16).slice(2)}`, kind: String(formData.get("kind") || "preference"), content, sourceContext: { type: "global" }, status: "confirmed", createdAt: now, updatedAt: now };
  const memories = [...(state.memories || []).filter((item) => item.id !== id), memory];
  try {
    await confirmStateSave({ memories });
    els.memoryForm?.reset();
    renderMemories();
    renderSummary();
  } catch (error) {
    showToast(error.message);
  }
}

// iOS suspends a backgrounded tab and drops its sockets, so any in-flight
// request dies. The rejection surfaces only after the user returns, when the
// page is visible again — so the page's *current* visibility tells us nothing.
// Stamping each hide lets apiFetch ask "did we go away while this was open?".
let lastHiddenAt = 0;
if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") lastHiddenAt = Date.now();
  });
}

async function apiFetch(path, options = {}, requiresAuth = true) {
  const startedAt = Date.now();
  const headers = {
    ...(options.headers || {}),
  };

  const requestToken = requiresAuth ? authToken : "";
  if (requestToken) headers.Authorization = `Bearer ${requestToken}`;

  let response;
  try {
    response = await fetch(buildApiUrl(path), {
      ...options,
      headers,
    });
  } catch (error) {
    // A fetch rejects for two very different reasons, and they need different
    // advice. Switching apps mid-request is the common one on a phone: iOS
    // suspends the tab and drops the socket, so a request that was actually
    // running server-side (a 20s shelf scan) lands here. Telling that user the
    // backend is down — and to go run a dev script — is nonsense.
    // Note we can't test visibilityState here: iOS suspends JS too, so this
    // handler only runs once the user is back and the page is visible again.
    // What matters is whether the page went away *while the request was open*.
    // >= : Date.now() has millisecond resolution, and a hide can land in the very
    // same millisecond the request started; a strict > would miss those.
    if (lastHiddenAt >= startedAt) {
      throw new Error("请求被中断（切到其他应用时页面被系统暂停），请回到本页重试");
    }
    throw new Error("网络请求失败，请检查网络后重试");
  }

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    // 401 means the session has expired — surface a clear message and reset auth state
    if (response.status === 401 && requestToken && requestToken === authToken) {
      setAuthToken("");
      sessionNeedsRetry = false;
      currentUser = null;
      showToast("登录已过期，请重新登录");
      dispatchUserChange();
    }
    if (response.status === 429 && data?.message) {
      const err = new Error(data.message);
      err.code = "rate_limited";
      err.retryAfter = Number(data.retry_after_seconds) || 0;
      err.usage = data.usage || null;
      throw err;
    }
    // OPT-029 Layer B / E35: a 409 means another tab/device saved a newer
    // version. Carry the server's current state + version so the caller can
    // reconcile instead of silently clobbering it.
    if (response.status === 409 && data?.error === "state_conflict") {
      const err = new Error(data.message || "状态冲突");
      err.code = "state_conflict";
      err.state = data.state;
      err.stateVersion = typeof data.stateVersion === "string" ? data.stateVersion : "";
      throw err;
    }
    throw new Error(data?.error || `HTTP ${response.status}`);
  }
  // Central capture: any successful response carrying a fresh state version
  // keeps our optimistic-locking token current, so the next PUT won't 409.
  if (data && typeof data.stateVersion === "string" && requestToken === (requiresAuth ? authToken : "")) {
    stateVersion = data.stateVersion;
  }
  return data;
}

function dispatchUserChange() {
  // Flip `body.is-admin` so admin-only sections (model logs panel etc.)
  // appear for accounts listed in backend ADMIN_USERNAMES. Server-side
  // /debug/* endpoints are separately gated by ADMIN_TOKEN; /api/model-logs
  // already scopes results to the logged-in user, so CSS-only gating here
  // is for UX clarity, not data isolation.
  if (typeof document !== "undefined" && document.body) {
    document.body.classList.toggle("is-admin", currentUser?.is_admin === true);
  }
  window.dispatchEvent(new CustomEvent("paper-reading-user-changed"));
}

/**
 * Run an async save operation while disabling the submit button and showing a
 * "保存中…" label. Restores the button text on completion regardless of outcome.
 * @param {HTMLButtonElement|null} btn - The submit button to disable
 * @param {string} savingLabel - Text shown while saving (default "保存中…")
 * @param {() => Promise<void>} fn  - The async operation
 */
async function withSavingState(btn, savingLabel = "保存中…", fn) {
  if (!btn) return fn();
  // Re-entrancy guard: a disabled button means a save is already in flight.
  // A disabled submit button does NOT block a second form submit via the Enter
  // key, so without this guard a double-submit can run two overlapping
  // withSavingState calls — the second captures the live "保存中…" text as its
  // "original" and restores to it, wedging the button permanently.
  if (btn.disabled) return;
  // Capture the true idle label once (from the HTML default) and reuse it, so
  // restore can never get stuck on a transient label.
  if (!btn.dataset.idleLabel) btn.dataset.idleLabel = btn.textContent;
  btn.disabled = true;
  btn.textContent = savingLabel;
  try {
    await fn();
  } finally {
    btn.disabled = false;
    btn.textContent = btn.dataset.idleLabel;
  }
}

function submitDialogSave(form, save) {
  const button = form.querySelector('[type="submit"]');
  const dialog = form.closest("dialog");
  if (dialog?.dataset.saving === "true") return;
  const values = new FormData(form);
  return runDialogSave(dialog, form, button, "保存中…", () => save(values));
}

function runDialogSave(dialog, scope, button, label, save) {
  if (dialog?.dataset.saving === "true") return;
  return withSavingState(button, label, async () => {
    if (dialog) dialog.dataset.saving = "true";
    const controls = Array.from(scope.querySelectorAll("input, select, textarea, button"))
      .filter((control) => control !== button && !control.disabled);
    const blockCancel = (event) => event.preventDefault();
    dialog?.addEventListener("cancel", blockCancel);
    controls.forEach((control) => { control.disabled = true; });
    try {
      await save();
    } finally {
      controls.forEach((control) => { control.disabled = false; });
      dialog?.removeEventListener("cancel", blockCancel);
      if (dialog) delete dialog.dataset.saving;
    }
  });
}

function showToast(message) {
  els.toast.textContent = message;
  // A modal <dialog> (showModal) renders in the browser top layer, above ALL
  // z-indexed content. A body-level toast would be painted behind it and only
  // become visible after the dialog closes. So host the toast inside the
  // topmost open dialog when one is open; otherwise keep it on <body>.
  const openDialogs = document.querySelectorAll("dialog[open]");
  const host = openDialogs.length ? openDialogs[openDialogs.length - 1] : document.body;
  if (els.toast.parentNode !== host) host.appendChild(els.toast);
  els.toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    els.toast.classList.remove("visible");
  }, 2200);
}

function formatDate(dateString) {
  if (!dateString) return "未记录";
  return new Date(dateString).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// OPT-074: book startedAt/finishedAt are stored as ISO strings; <input type="date">
// works with "YYYY-MM-DD". These two helpers convert between the two, using local
// date components so the day the user picked is preserved across time zones.
function isoToDateInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function dateInputToIso(value) {
  const v = String(value || "").trim();
  if (!v) return null;
  const d = new Date(`${v}T12:00:00`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function todayLocalDateInput() {
  return new Intl.DateTimeFormat("sv").format(new Date());
}

function normalizeTags(raw) {
  return String(raw || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

// picker 的自定义标签候选**只用全局自定义库**（state.customQuoteTags / 本机镜像）。库里的词
// 只能经标签输入框按 Enter 亲手敲入：AI OCR 自动生成的标签、别的来源的标签永远进不了库。
// OPT-078：标签现在跨设备同步——权威来源是 state.customQuoteTags（随 syncState 持久化、
// 进导出包）；localStorage 仅作离线/迁移镜像（登出时也能记住本机敲过的标签）。
// 2026-09-05 按书过滤（用户反馈《见树又见林》敲的词在下一本书的推荐里冒出来）：推荐区只展示
// 当前书**实际用过**的手敲词——按该书摘抄卡 tags 反推后再 ∩ 库。库外杂标签依旧天然进不来。
const CUSTOM_QUOTE_TAGS_LS_KEY = "quote-custom-tags";
function _readLocalCustomQuoteTags() {
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOM_QUOTE_TAGS_LS_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((t) => typeof t === "string" && t.trim()) : [];
  } catch { return []; }
}
function getCustomQuoteTags() {
  // 已登录：state 为权威；未登录：回退本机镜像。
  if (currentUser?.id) return Array.isArray(state.customQuoteTags) ? state.customQuoteTags : [];
  return _readLocalCustomQuoteTags();
}
function saveCustomQuoteTags(tags) {
  const clean = [...new Set((tags || []).filter((t) => typeof t === "string" && t.trim()).map((t) => t.trim()))];
  try { localStorage.setItem(CUSTOM_QUOTE_TAGS_LS_KEY, JSON.stringify(clean)); } catch { /* 隐私模式等，忽略 */ }
  if (currentUser?.id) {
    state.customQuoteTags = clean;
    syncState().catch(() => {}); // 落库失败不阻塞 UI；下次编辑/同步会重试
  }
}
// 迁移：把本机 localStorage 里的老标签一次性并入 state（union，加成语义幂等）。
// 加成语义：标签只增不删，union 永远正确；迁移后 state 已含全部，重复调用无副作用。
function migrateLocalCustomTagsIntoState() {
  if (!currentUser?.id) return;
  const local = _readLocalCustomQuoteTags();
  if (!local.length) return;
  const current = Array.isArray(state.customQuoteTags) ? state.customQuoteTags : [];
  const merged = [...new Set([...current, ...local])];
  if (merged.length !== current.length) {
    state.customQuoteTags = merged;
    syncState().catch(() => {});
  }
}
function _syncQuoteTagsInput() {
  const hidden = document.getElementById("quoteTagsHidden");
  if (hidden) hidden.value = selectedQuoteTags.join(", ");
}
// 当前书在表单里选定的书（新增/编辑摘抄时 [name="bookId"] 已填）。返回 Set：这本书所有卡片
// （quote/note/question 一视同仁）上出现过的标签。仅用作推荐过滤条件，绝不直接当作推荐来源。
function quoteTagsUsedByBook(bookId) {
  const used = new Set();
  if (!bookId) return used;
  (Array.isArray(state.quotes) ? state.quotes : []).forEach((quote) => {
    if (quote.bookId !== bookId || !Array.isArray(quote.tags)) return;
    quote.tags.forEach((tag) => { const t = String(tag || "").trim(); if (t) used.add(t); });
  });
  return used;
}

// 管理自定义标签对话框的列表渲染。只移出「推荐库」，已打在卡片上的词不受影响
// （它们仍会以 selected-only 形态出现在对应书的编辑里，用户可自行去掉）。
function renderManageTagsList() {
  const list = document.getElementById("manageTagsList");
  const empty = document.getElementById("manageTagsEmpty");
  if (!list) return;
  const tags = getCustomQuoteTags();
  if (empty) empty.hidden = tags.length > 0;
  list.innerHTML = tags
    .map((t) =>
      `<li class="manage-tags-item"><span class="manage-tags-item__name">${escapeHtml(t)}</span>` +
      `<button type="button" class="manage-tags-item__delete" data-delete-custom-tag="${escapeHtml(t)}">删除</button></li>`
    )
    .join("");
}

let customQuoteTagDeletePending = false;
async function handleCustomQuoteTagDelete(event) {
  const btn = event.target?.closest?.("[data-delete-custom-tag]");
  const tag = btn?.dataset.deleteCustomTag;
  if (!tag || customQuoteTagDeletePending) return;

  const tags = getCustomQuoteTags();
  if (!tags.includes(tag)) return;
  const nextTags = tags.filter((t) => t !== tag);
  const userId = currentUser?.id;
  customQuoteTagDeletePending = true;
  btn.disabled = true;
  try {
    if (userId) {
      // Keep both the visible tags and the local mirror intact until the server replies.
      const result = await persistStateSnapshot({ ...state, customQuoteTags: nextTags });
      if (currentUser?.id !== userId) return;
      // On conflict persistence already adopted the server copy. Mirror it too,
      // so a stale local list cannot reintroduce tags during the next login.
      try {
        localStorage.setItem(CUSTOM_QUOTE_TAGS_LS_KEY, JSON.stringify(getCustomQuoteTags()));
      } catch { /* The server remains authoritative. */ }
      renderManageTagsList();
      renderQuoteTagPicker(selectedQuoteTags);
      if (result?.saved !== true || getCustomQuoteTags().includes(tag)) {
        showToast("未确认移除标签，已显示服务器上的最新标签，请核对");
        return;
      }
    } else {
      localStorage.setItem(CUSTOM_QUOTE_TAGS_LS_KEY, JSON.stringify(nextTags));
      renderManageTagsList();
      renderQuoteTagPicker(selectedQuoteTags);
    }
    showToast(`已把「${tag}」移出推荐，已打的卡片不受影响`);
  } catch {
    if (currentUser?.id === userId) showToast("未能确认移除标签，请重试");
  } finally {
    btn.disabled = false;
    customQuoteTagDeletePending = false;
  }
}

function renderQuoteTagPicker(initialTags) {
  selectedQuoteTags = [...(initialTags || [])];
  _syncQuoteTagsInput();
  const container = document.getElementById("quoteTagChips");
  const manageBtn = document.getElementById("quoteManageTagsBtn");
  const customTags = getCustomQuoteTags();
  if (manageBtn) manageBtn.hidden = !customTags.length; // 库为空时不需要管理入口
  if (!container) return;
  // 按书过滤自定义词：已选定书 → 只推荐这本书实际用过的手敲词；尚未选书（表单 bookId 空）→
  // 给全量库兜底，选定书（combobox onPick）后自动收窄。默认 7 个词是产品级通用标签，不过滤。
  const bookId = String(els.quoteForm?.querySelector?.('[name="bookId"]')?.value || "").trim();
  const bookUsed = quoteTagsUsedByBook(bookId);
  const customCandidates = bookId ? customTags.filter((tag) => bookUsed.has(tag)) : customTags;
  const pickerTags = [...new Set([...DEFAULT_QUOTE_TAGS, ...customCandidates])];
  const selectedOnlyTags = selectedQuoteTags.filter((tag) => !pickerTags.includes(tag));
  container.innerHTML = [
    ...pickerTags.map((t) =>
      `<button type="button" class="tag-chip-pick${selectedQuoteTags.includes(t) ? " tag-chip-pick--active" : ""}" data-pick-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`
    ),
    ...selectedOnlyTags.map((t) =>
      `<button type="button" class="tag-chip-pick tag-chip-pick--active tag-chip-pick--selected-only" data-selected-only-tag="true" data-pick-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`
    ),
  ].join("");
}

// Excel serial 25569 == 1970-01-01 (1900 date system, including the 1900 leap-year
// bug). A serial like 46055 is 2026-02-02. We re-anchor at local noon so the shown
// calendar day is stable across time zones (matches dateInputToIso).
function excelSerialToIso(serial) {
  const n = Number(serial);
  if (!Number.isFinite(n) || n <= 0 || n >= 100000) return null;
  const utc = new Date(Math.round((n - 25569) * 86400000));
  if (Number.isNaN(utc.getTime())) return null;
  const y = utc.getUTCFullYear();
  const m = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const day = String(utc.getUTCDate()).padStart(2, "0");
  const anchored = new Date(`${y}-${m}-${day}T12:00:00`);
  return Number.isNaN(anchored.getTime()) ? null : anchored.toISOString();
}

function parseExcelDateToIso(raw) {
  if (raw === null || raw === undefined) return null;
  const text = String(raw).trim();
  if (!text) return null;
  // Excel often stores dates as serial day-numbers. These MUST be converted
  // explicitly — `new Date("46055")` would mis-read the serial as the YEAR 46055
  // and silently store a date ~44000 years in the future (bug-342).
  if (/^\d+(\.\d+)?$/.test(text)) {
    const serial = Number(text);
    if (serial >= 20000 && serial < 80000) return excelSerialToIso(serial);
  }
  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return null;
  if (date.getFullYear() > 9999) return null; // guard the year-only mis-parse
  return date.toISOString();
}

// Repair dates already corrupted by the old parseExcelDateToIso: an Excel serial
// mis-parsed as `new Date("46055")` became the literal (local) year 46055. The
// impossible year IS the original serial, so convert it back to the real date.
function repairBogusExcelDate(val) {
  if (!val) return val;
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  const localYear = d.getFullYear();
  if (localYear <= 9999) return val;
  return excelSerialToIso(localYear) || val;
}

function repairBookReadingDates(book) {
  if (!book || typeof book !== "object") return book;
  let repaired = book;
  for (const field of ["startedAt", "finishedAt", "lastReadAt"]) {
    const fixed = repairBogusExcelDate(book[field]);
    if (fixed !== book[field]) {
      if (repaired === book) repaired = { ...book };
      repaired[field] = fixed;
    }
  }
  // bug-346: a start date later than the finish date is impossible. startedAt is
  // the auto-derived field (saveSession/saveBookEdit fill it from "now"/session
  // date), so when it lands after a known finishedAt it was fabricated wrongly —
  // clear it rather than show 开始 > 读完.
  if (repaired.startedAt && repaired.finishedAt && repaired.startedAt > repaired.finishedAt) {
    if (repaired === book) repaired = { ...book };
    repaired.startedAt = null;
  }
  return repaired;
}

function getRowField(row, keys) {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== "") {
      return row[key];
    }
  }
  return "";
}

function normalizeBookStatus(raw, startedAt, finishedAt) {
  const value = String(raw || "").trim().toLowerCase();
  if (value.includes("finished") || value.includes("已读完")) return "finished";
  if (value.includes("reading") || value.includes("阅读中")) return "reading";
  if (value.includes("paused") || value.includes("暂停")) return "paused";
  if (value.includes("wishlist") || value.includes("想读")) return "wishlist";
  if (finishedAt) return "finished";
  if (startedAt) return "reading";
  return "wishlist";
}

function normalizeOcrText(text) {
  return String(text || "")
    .trim()
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/([\u4e00-\u9fff])[ \t]+([\u4e00-\u9fff])/g, "$1$2")
    .replace(/\s+([，。！？；：、）】》」』])/g, "$1")
    .replace(/([（【《「『])\s+/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .trim();
}

function endsWithSentencePunctuation(text) {
  // 句末标点才算「句子完整结束」。句中标点（，、；：）不算——照片常把
  // 段中一句裁到两页，末行以句中标点或光秃秃收尾时应与下一页无缝相接。
  return /[。！？….!?]$/.test(String(text || "").trimEnd());
}

function isStalePendingOcr(quote, now = Date.now()) {
  if (quote?.ocrStatus !== "pending") return false;
  const startedAt = Date.parse(quote.ocrUpdatedAt || quote.ocrRequestedAt || quote.createdAt || "");
  return Number.isFinite(startedAt) && now - startedAt > 10 * 60 * 1000;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Strip leading/trailing 《》 so storage is always bare title
function normalizeBookTitle(raw) {
  return String(raw).trim().replace(/^《+|》+$/g, "").trim();
}

const authorNationalityLabels = [
  "中国", "中", "美国", "美", "英国", "英", "法国", "法", "德国", "德", "日本", "日",
  "俄国", "俄罗斯", "俄", "意大利", "意", "西班牙", "西", "葡萄牙", "葡", "加拿大", "加",
  "澳大利亚", "澳", "奥地利", "奥", "瑞士", "瑞典", "瑞", "挪威", "挪", "丹麦", "丹",
  "芬兰", "芬", "荷兰", "荷", "比利时", "比", "爱尔兰", "爱", "希腊", "希", "印度", "印",
  "韩国", "韩", "German", "Germany", "American", "USA", "US", "U.S.", "British", "Britain",
  "English", "French", "France", "Japanese", "Russian", "Italian", "Spanish", "Canadian",
  "Australian", "Austrian", "Swiss", "Swedish", "Norwegian", "Danish", "Finnish", "Dutch",
  "Belgian", "Irish", "Greek", "Indian", "Korean",
];

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const authorNationalityPattern = authorNationalityLabels
  .slice()
  .sort((a, b) => b.length - a.length)
  .map(escapeRegExp)
  .join("|");

function stripAuthorNationality(raw) {
  let value = String(raw || "")
    .trim()
    // 「作者：」/「著者」 are field labels that ride along from scraped pages
    // (豆瓣 spells it 著者), not part of the name.
    // The label must be followed by a colon or whitespace, otherwise a real name
    // that merely starts with those characters (编者按) gets its head bitten off.
    .replace(/^\s*(?:作者|著者|编者|译者)\s*(?:[:：]\s*|\s+)/i, "");
  if (!value) return "";

  let previous = "";
  while (value && value !== previous) {
    previous = value;
    value = value
      // A bracket at the head of an author already says "this is the nationality"
      // — its content need not be on any list. The old whitelist silently kept
      // 「[阿根廷]」「[哥伦比亚]」「[苏]」「[南非]」… glued to the name, and a
      // whitelist of countries can never be complete for a shelf of world lit.
      // Capped at 6 chars so a bracketed *name* can't be eaten.
      // 〔〕 (six-corner brackets) are as common as [] and 【】 on Chinese covers.
      .replace(/^[\s]*[\[【〔(（]\s*[^\]】〕)）]{1,6}\s*[\]】〕)）]\s*/, "")
      .replace(new RegExp(`^(?:${authorNationalityPattern})(?:籍|国)?[\\s,，.．:：\\-—]+`, "i"), "")
      .replace(new RegExp(`^(?:中国|美国|英国|法国|德国|日本|俄国|俄罗斯|意大利|西班牙|加拿大|澳大利亚|奥地利|瑞士|瑞典|挪威|丹麦|芬兰|荷兰|比利时|爱尔兰|希腊|印度|韩国)`, "i"), "")
      .trim();
  }
  return value;
}

function normalizeBookAuthorForMatch(raw) {
  return stripAuthorNationality(raw)
    .replace(/\s*(?:著|撰|编著|编|译)\s*$/g, "")
    .replace(/[\s·・.．,，、:：;；\-—_'"“”‘’`]/g, "")
    .toLowerCase();
}

// An edition suffix marks a reprint of the same book, so it must not keep
// 「神经科学——探索脑（第4版）」 apart from 「神经科学——探索脑」. Deliberately narrow:
// it matches 版 only. Volume markers (第N部/卷/册, 上/下, I/II, a trailing digit)
// name *different* books — 花朵与探险 vs 花朵与探险2, 第二性 I vs II — and must survive.
const BOOK_EDITION_SUFFIX_RE = /[\s(（\[【]*(?:原书)?第?\s*[0-9一二三四五六七八九十]+\s*版(?:本)?[\s)）\]】]*$/;

function stripBookEditionSuffix(raw) {
  let value = String(raw || "").trim();
  let previous = "";
  while (value && value !== previous) {
    previous = value;
    value = value.replace(BOOK_EDITION_SUFFIX_RE, "").trim();
  }
  return value || String(raw || "").trim();
}

// Separators between a main title and its subtitle are a typography choice, not
// part of the name: 「羊道·春牧场」「羊道 春牧场」「羊道:春牧场」are one book, and
// OCR/Excel/豆瓣 each pick a different one. Dropping them stops the same book
// from being added once per punctuation style (OPT-118 real-shelf finding).
function normalizeBookTitleForMatch(title) {
  return stripBookEditionSuffix(normalizeBookTitle(title)).replace(/[\s·・:：]+/g, "").toLowerCase();
}

// Name parts of an author, kept separate (unlike normalizeBookAuthorForMatch,
// which joins them) so abbreviations can be compared part-by-part.
function bookAuthorTokens(raw) {
  return stripAuthorNationality(raw)
    .replace(/\s*(?:著|撰|编著|编|译)\s*$/g, "")
    .split(/[\s·・.．,，、:：;；\-—_'"“”‘’`]+/)
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
}

// Translated foreign names get abbreviated in the wild — 「[英] 哈耶克」,
// 「弗里德里希·哈耶克」and 「弗里德里希·奥古斯特·冯·哈耶克」are one person, and a
// shelf photo, an Excel sheet and 豆瓣 will each give a different one. Treat two
// authors as the same person when every name part of the shorter one appears in
// the longer. Requiring *every* part keeps genuinely different people apart:
// 余华/泰戈尔 share nothing, and 弗吉尼亚·伍尔夫/伦纳德·伍尔夫 share only 伍尔夫.
function authorsAreCompatible(authorA, authorB) {
  const aa = normalizeBookAuthorForMatch(authorA);
  const ab = normalizeBookAuthorForMatch(authorB);
  if (!aa || !ab) return true; // unspecified acts as a wildcard
  if (aa === ab) return true;
  const ta = bookAuthorTokens(authorA);
  const tb = bookAuthorTokens(authorB);
  if (!ta.length || !tb.length) return false;
  const [shorter, longer] = ta.length <= tb.length ? [ta, tb] : [tb, ta];
  if (shorter.every((token) => longer.includes(token))) return true;
  // Chinese publishing abbreviates a translated name segment by segment, keeping
  // each segment's first character: 豪·路·博尔赫斯 = 豪尔赫·路易斯·博尔赫斯,
  // 尼·奥斯特洛夫斯基 = 尼古拉·奥斯特洛夫斯基. Requiring the same segment count *and*
  // every segment to be a prefix keeps different people apart — 弗吉尼亚·伍尔夫 and
  // 伦纳德·伍尔夫 share a segment count but 弗吉尼亚 does not prefix 伦纳德.
  // Needs ≥2 segments: the convention only exists for multi-part translated names.
  // A one-segment Chinese name is whole, so 金 must not prefix its way into 金庸.
  if (ta.length === tb.length && ta.length >= 2) {
    return ta.every((x, i) => tb[i].startsWith(x) || x.startsWith(tb[i]));
  }
  return false;
}

// The part after a colon is a subtitle, not part of the name: a shelf photo reads
// the full cover 「重走：在公路、河流和驿道上寻找西南联大」while the library holds
// just 「重走」. Only ：/: count as subtitle markers — 「·」 separates a series from
// its volume, and 羊道·春牧场 / 羊道·深山夏牧场 must stay different books.
function bookMainTitleForMatch(title) {
  const bare = normalizeBookTitle(title);
  return normalizeBookTitleForMatch(bare.split(/[：:]/)[0] || bare);
}

// Same title, or one side carries a subtitle the other omits. Comparing each
// main title against the *whole* other title (rather than main-vs-main) keeps
// same-series volumes apart: 明朝那些事儿：第一部 / 第二部 share a main title but
// neither equals the other in full, so they stay distinct.
function titlesAreSame(titleA, titleB) {
  const ta = normalizeBookTitleForMatch(titleA);
  const tb = normalizeBookTitleForMatch(titleB);
  if (!ta || !tb) return false;
  if (ta === tb) return true;
  return bookMainTitleForMatch(titleA) === tb || bookMainTitleForMatch(titleB) === ta;
}

// Two books are the same when titles match and authors are compatible.
// An empty author means "unspecified" and acts as a wildcard, so adding a
// title-only book still matches an existing same-title book that has an author.
function isSameBook(titleA, authorA, titleB, authorB) {
  if (!titlesAreSame(titleA, titleB)) return false;
  return authorsAreCompatible(authorA, authorB);
}

function findDuplicateBook(title, author, books = state.books) {
  if (!normalizeBookTitleForMatch(title)) return null;
  return books.find((book) => isSameBook(title, author, book.title, book.author || "")) || null;
}

// Wrap with book-title marks for display; strip any existing marks first
function formatBookTitle(title) {
  const bare = String(title || "").replace(/^《+|》+$/g, "").trim();
  return escapeHtml(bare);
}

function getProgress(book, currentPage = book.currentPage || 0) {
  if (!book.totalPages) return null;
  return Math.max(0, Math.min(100, Math.round((currentPage / book.totalPages) * 100)));
}

function buildRenderCache() {
  const quoteCountMap = new Map();
  const firstQuoteImageMap = new Map();
  const maxQuotePageMap = new Map();

  for (const q of state.quotes) {
    if (isRegularQuote(q)) {
      quoteCountMap.set(q.bookId, (quoteCountMap.get(q.bookId) || 0) + 1);
      const page = Number(q.page);
      if (Number.isFinite(page) && page > 0) {
        maxQuotePageMap.set(q.bookId, Math.max(maxQuotePageMap.get(q.bookId) || 0, page));
      }
    }
    if (q.imageUrl && !firstQuoteImageMap.has(q.bookId)) firstQuoteImageMap.set(q.bookId, q.imageUrl);
  }
  return { quoteCountMap, firstQuoteImageMap, maxQuotePageMap };
}

function getBookSessions(bookId) {
  return state.sessions.filter((item) => item.bookId === bookId);
}

function isRegularQuote(item) {
  return item?.kind !== "question";
}

function getQuoteCount(bookId) {
  return state.quotes.filter((item) => item.bookId === bookId && isRegularQuote(item)).length;
}

function getConnectionCount(itemId) {
  return (state.connections || []).filter((c) => c.sourceId === itemId || c.targetId === itemId).length;
}

function getBookConnections(bookId) {
  const quoteIds = new Set(state.quotes.filter((quote) => quote.bookId === bookId).map((quote) => quote.id));
  return (state.connections || []).filter((connection) =>
    connection.sourceId === bookId || connection.targetId === bookId ||
    quoteIds.has(connection.sourceId) || quoteIds.has(connection.targetId)
  );
}

function getQuoteChatCount(quoteId) {
  const history = state.chatHistories?.[`quote:${quoteId}`] || [];
  return history.filter((m) => m.role === "user").length;
}

function resolveConnectionSide(type, id) {
  if (type === "book") {
    const book = state.books.find((b) => b.id === id);
    return book ? { label: formatBookTitle(book.title), sub: book.author || "" } : { label: "（已删除）", sub: "" };
  }
  const quote = state.quotes.find((q) => q.id === id);
  if (!quote) return { label: "（已删除）", sub: "" };
  const book = state.books.find((b) => b.id === quote.bookId);
  const _qt = quote.content || quote.ocrText || "";
  return { label: `"${_qt.slice(0, 36)}${_qt.length > 36 ? "…" : ""}"`, sub: book ? formatBookTitle(book.title) : "" };
}

const KIND_LABELS = { "异曲同工": "异曲同工", "引用": "引用", "对比": "对比", "影响": "影响", "延伸": "延伸" };

function buildConnectionCard(conn) {
  const src = resolveConnectionSide(conn.sourceType, conn.sourceId);
  const tgt = resolveConnectionSide(conn.targetType, conn.targetId);
  const kindLabel = KIND_LABELS[conn.kind] || conn.kind;
  const tagsHtml = (Array.isArray(conn.tags) ? conn.tags : []).map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("");
  return `<div class="connection-card" data-conn-id="${escapeHtml(conn.id)}">
    <div class="connection-card-header">
      <span class="connection-kind-badge" data-kind="${escapeHtml(conn.kind)}">${escapeHtml(kindLabel)}</span>
      <div class="conn-card-actions">
        <button class="conn-share-btn button-icon" type="button" aria-label="生成分享图" data-conn-id="${escapeHtml(conn.id)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>
        </button>
        <button class="conn-edit-btn button-icon" type="button" aria-label="编辑关联" data-conn-id="${escapeHtml(conn.id)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="conn-delete-btn button-icon" type="button" aria-label="删除关联" data-conn-id="${escapeHtml(conn.id)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>
    </div>
    <div class="connection-sides">
      <div class="connection-side conn-nav-side" data-nav-type="${escapeHtml(conn.sourceType)}" data-nav-id="${escapeHtml(conn.sourceId)}">
        <div class="connection-side-label">${escapeHtml(src.label)}</div>
        ${src.sub ? `<div class="connection-side-sub">${escapeHtml(src.sub)}</div>` : ""}
      </div>
      <div class="connection-arrow">↔</div>
      <div class="connection-side conn-nav-side" data-nav-type="${escapeHtml(conn.targetType)}" data-nav-id="${escapeHtml(conn.targetId)}">
        <div class="connection-side-label">${escapeHtml(tgt.label)}</div>
        ${tgt.sub ? `<div class="connection-side-sub">${escapeHtml(tgt.sub)}</div>` : ""}
      </div>
    </div>
    ${conn.thought ? `<div class="connection-thought">${escapeHtml(conn.thought)}</div>` : ""}
    ${tagsHtml ? `<div class="connection-tags">${tagsHtml}</div>` : ""}
    <div class="connection-meta">${formatDate(conn.createdAt)}</div>
  </div>`;
}

let selectedConnectionKindFilter = "all";

function renderConnections() {
  connSourceBookComboWrap?._comboboxUpdate?.(state.books);
  connTargetBookComboWrap?._comboboxUpdate?.(state.books);
  connSourceQuoteComboWrap?._comboboxUpdate?.(state.quotes);
  connTargetQuoteComboWrap?._comboboxUpdate?.(state.quotes);
  if (!els.connectionsList) return;
  els.clearConnectionFiltersBtn?.classList.toggle("is-hidden", !hasActiveConnectionFilters());
  const conns = state.connections || [];
  const searchRaw = (els.connectionSearch?.value || "").trim().toLowerCase();
  let filtered = conns;
  if (selectedConnectionKindFilter && selectedConnectionKindFilter !== "all") {
    filtered = filtered.filter((c) => c.kind === selectedConnectionKindFilter);
  }
  if (searchRaw) {
    filtered = filtered.filter((c) => {
      const getSearchLabel = (type, id) => {
        if (type === "book") return state.books.find((b) => b.id === id)?.title || "";
        if (type === "quote") {
          const q = state.quotes.find((q) => q.id === id);
          const bookTitle = state.books.find((b) => b.id === q?.bookId)?.title || "";
          const excerpt = (q?.content || q?.ocrText || "").slice(0, 60);
          return bookTitle + " " + excerpt;
        }
        return "";
      };
      const haystack = [
        getSearchLabel(c.sourceType, c.sourceId),
        getSearchLabel(c.targetType, c.targetId),
        c.thought || "",
        ...(Array.isArray(c.tags) ? c.tags : []),
      ].join(" ").toLowerCase();
      return haystack.includes(searchRaw);
    });
  }
  if (!filtered.length) {
    els.connectionsList.className = "connections-list empty-state";
    els.connectionsList.innerHTML = conns.length ? "当前筛选条件下没有关联。" : "还没有记录思想碰撞，点左上角 + 开始建立联系。";
    return;
  }
  els.connectionsList.className = "connections-list";
  els.connectionsList.innerHTML = filtered.map(buildConnectionCard).join("");
}

function requireAuth(actionText = "执行此操作") {
  if (currentUser?.id && authToken) return true;
  if (authToken) {
    showToast(sessionLoadPending ? "正在恢复登录状态，请稍候" : "暂时无法连接，请到「我的」重试连接");
    activateTab("me");
    openMeDrawer();
    return false;
  }
  showToast(`请先登录后再${actionText}`);
  activateTab("me");
  return false;
}

function setAuthToken(token) {
  if (authToken !== (token || "")) sessionNeedsRetry = false;
  authToken = token || "";
  if (authToken) {
    localStorage.setItem(AUTH_TOKEN_KEY, authToken);
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    // Drop the optimistic-locking token so a later login starts fresh and the
    // first PUT isn't checked against a previous account's version.
    stateVersion = "";
  }
}

async function syncState(changes = null, options = {}) {
  if (!currentUser?.id) return { saved: false, reason: "session_unavailable" };
  // The server only inherits omitted fields on the versioned PUT path. Never
  // send a partial payload to the legacy unversioned replacement path.
  const version = options.version ?? stateVersion;
  const snapshot = changes ? (version ? changes : { ...state, ...changes }) : state;
  return persistStateSnapshot(snapshot, { ...options, version });
}

async function confirmStateSave(changes, options) {
  const result = await syncState(changes, options);
  if (!result?.saved) {
    const message = result?.reason === "state_conflict"
      ? "未保存：其他设备已更新数据，请核对后重试"
      : "未保存：当前无法确认登录状态，请重试";
    throw new Error(message);
  }
}

async function persistStateSnapshot(nextState, { signal, version = stateVersion } = {}) {
  try {
    const data = await apiFetch(
      "/api/state",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "X-State-Version": version,
        },
        signal,
        body: JSON.stringify(nextState),
      },
      true
    );
    state = normalizeStateShape(data.state);
    return { saved: true };
  } catch (error) {
    if (error.code === "state_conflict") {
      // Another tab/device saved a newer version. Adopt the server's current
      // state rather than silently overwriting it; the unsynced local edit is
      // surfaced to the user instead of vanishing without a trace.
      state = normalizeStateShape(error.state);
      stateVersion = error.stateVersion;
      render();
      window.dispatchEvent(new CustomEvent("paper-reading-data-changed"));
      showToast("数据已在其他设备更新，已为你加载最新版本");
      return { saved: false, reason: "state_conflict" };
    }
    throw error;
  }
}

// 未登录访客：载入示例内容供「先看看」预览。纯前端展示——syncState 对未登录早退、
// requireAuth 拦所有写操作，示例永不落库；登录后 loadSession/loginSuccess 用真实 state 覆盖。
async function loadDemoPreview() {
  if (currentUser?.id) return; // 已登录不需要预览
  try {
    const data = await apiFetch("/api/sample-state", {}, false);
    if (currentUser?.id) return; // 拉取期间登录了，别覆盖真实 state
    state = normalizeStateShape(data.sample || {});
    render();
    window.dispatchEvent(new CustomEvent("paper-reading-data-changed"));
  } catch {
    /* 预览是锦上添花，失败就保持空状态 */
  }
}

async function loadSession() {
  if (!authToken) {
    currentUser = null;
    state = normalizeStateShape(initialState);
    remoteLogs = [];
    render();
    maybeHandleSignupIntent();
    loadDemoPreview(); // 未登录：异步载入示例供预览（不阻塞）
    return;
  }

  if (sessionLoadPending) return;
  const loadingToken = authToken;
  sessionLoadPending = true;
  renderAuthPanels();
  try {
    const data = await apiFetch("/api/session");
    if (authToken !== loadingToken) return;
    if (!data?.user?.id) throw new Error("登录状态未确认");
    currentUser = data.user;
    state = normalizeStateShape(data.state);
    sessionNeedsRetry = false;
    migrateLocalCustomTagsIntoState(); // OPT-078：老 localStorage 标签一次性并入云端
    await recoverRememberedOcrRequests();
    if (authToken !== loadingToken) return;
    await recoverStalePendingOcr();
    loadRemoteLogs({ quiet: true }).catch(() => {});
  } catch {
    // apiFetch revokes the token only for 401. Transport/5xx failures are not logout.
    if (authToken && authToken !== loadingToken) return;
    sessionNeedsRetry = Boolean(authToken);
    if (sessionNeedsRetry) {
      showToast("暂时无法连接，登录状态已保留。可到「我的」重试。");
    }
  } finally {
    sessionLoadPending = false;
    if (!authToken) {
      currentUser = null;
      state = normalizeStateShape(initialState);
      remoteLogs = [];
    }
    render();
    scheduleOcrStatusRefresh();
    dispatchUserChange();
    if (!sessionNeedsRetry) maybeHandleSignupIntent();
  }
}

async function refreshSessionState({ renderPage = false } = {}) {
  if (!authToken) {
    return false;
  }
  const data = await apiFetch("/api/session");
  currentUser = data.user || null;
  state = normalizeStateShape(data.state);
  if (renderPage) {
    render();
    dispatchUserChange();
  }
  return true;
}

function hasPendingOcrQuotes() {
  return state.quotes.some((quote) => quote.ocrStatus === "pending" && !isStalePendingOcr(quote));
}

const OCR_REQUESTS_STORAGE_KEY = "paper-reading-ocr-requests-v1";

function getRememberedOcrRequests() {
  try {
    const value = JSON.parse(localStorage.getItem(OCR_REQUESTS_STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item === "string" && item) : [];
  } catch {
    return [];
  }
}

function rememberOcrRequest(requestId) {
  if (!requestId) return;
  const ids = [...new Set([...getRememberedOcrRequests(), requestId])].slice(-20);
  localStorage.setItem(OCR_REQUESTS_STORAGE_KEY, JSON.stringify(ids));
}

function forgetOcrRequest(requestId) {
  if (!requestId) return;
  localStorage.setItem(
    OCR_REQUESTS_STORAGE_KEY,
    JSON.stringify(getRememberedOcrRequests().filter((item) => item !== requestId)),
  );
}

async function recoverOcrRequest(requestId, { renderPage = true } = {}) {
  try {
    const data = await apiFetch(
      `/api/quotes/ocr-status?requestId=${encodeURIComponent(requestId)}`,
      {},
      true,
    );
    if (data.state) state = normalizeStateShape(data.state);
    if (renderPage) {
      render();
      dispatchUserChange();
    }
    if (data.status && data.status !== "pending") forgetOcrRequest(requestId);
    return data;
  } catch (error) {
    if (error.message?.includes("not found")) forgetOcrRequest(requestId);
    return null;
  }
}

async function recoverRememberedOcrRequests() {
  for (const requestId of getRememberedOcrRequests()) {
    await recoverOcrRequest(requestId, { renderPage: false });
  }
}

// OPT-042 (Fix B): a quote stuck at ocrStatus:"pending" past the staleness
// window is orphaned — its OCR job died (a server restart kills the background
// AI thread; a fast request can be interrupted before completing). Flip such
// cards to "failed" so they surface the recoverable failed UI (retry / delete)
// instead of an eternal "识别中" badge. No OCR engine takes minutes, so the
// staleness window makes false positives effectively impossible. Persists once
// (best-effort) if anything changed.
async function recoverStalePendingOcr() {
  const now = Date.now();
  let changed = false;
  for (const quote of state.quotes) {
    if (quote.ocrStatus === "pending" && isStalePendingOcr(quote, now)) {
      quote.ocrStatus = "failed";
      quote.ocrError = quote.ocrError || "识别中断（可能因服务重启），可重试或删除。";
      quote.ocrUpdatedAt = new Date().toISOString();
      changed = true;
    }
  }
  if (changed) {
    try {
      await syncState();
    } catch (error) {
      // Non-fatal: the flip still applies locally this session and is retried
      // on the next load. Don't block startup on it.
      console.debug?.("recoverStalePendingOcr sync failed:", error.message);
    }
  }
  return changed;
}

function scheduleOcrStatusRefresh(delayMs = 5000) {
  if (ocrRefreshTimer) {
    clearTimeout(ocrRefreshTimer);
  }
  if (!hasPendingOcrQuotes()) {
    ocrRefreshTimer = null;
    return;
  }
  ocrRefreshTimer = setTimeout(async () => {
    ocrRefreshTimer = null;
    try {
      await refreshSessionState({ renderPage: true });
      if (hasPendingOcrQuotes()) {
        scheduleOcrStatusRefresh(5000);
      } else {
        showToast("图片文字识别已完成");
        loadRemoteLogs({ quiet: true }).catch(() => {});
      }
    } catch {
      if (hasPendingOcrQuotes()) scheduleOcrStatusRefresh(8000);
    }
  }, delayMs);
}

async function loadRemoteLogs({ quiet = false } = {}) {
  if (!currentUser?.id) {
    remoteLogs = [];
    renderModelLogs();
    return;
  }
  try {
    const data = await apiFetch("/api/model-logs");
    remoteLogs = Array.isArray(data.logs) ? data.logs : [];
  } catch (error) {
    remoteLogs = [];
    if (!quiet) showToast(`日志读取失败：${error.message}`);
  }
  renderModelLogs();
}

function renderHero() {
  const minutes = state.sessions.reduce((sum, item) => sum + Number(item.minutes || 0), 0);
  const quoteCount = state.quotes.filter(isRegularQuote).length;
  els.heroBooks.textContent = state.books.length;
  els.heroMinutes.textContent = minutes;
  els.heroQuotes.textContent = quoteCount;
}

function readingInsightMetrics() {
  const finishedBooks = state.books.filter((item) => item.status === "finished").length;
  const readingBooks = state.books.filter((item) => item.status === "reading").length;
  const wishlistBooks = state.books.filter((item) => item.status === "wishlist").length;
  const pausedBooks = state.books.filter((item) => item.status === "paused").length;
  const completionRate = state.books.length ? Math.round((finishedBooks / state.books.length) * 100) : 0;
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weeks = Array.from({ length: 8 }, (_, index) => ({
    start: new Date(weekStart.getTime() - (7 - index) * 7 * 86400000),
    minutes: 0,
    quoteCount: 0,
    activeDays: new Set(),
  }));
  state.sessions.forEach((session) => {
    const time = Date.parse(session.date || session.createdAt || "");
    if (!Number.isFinite(time)) return;
    const index = Math.floor((time - weeks[0].start.getTime()) / (7 * 86400000));
    if (index >= 0 && index < weeks.length) weeks[index].minutes += Math.max(0, Number(session.minutes || 0));
  });
  state.quotes.filter((quote) => isRegularQuote(quote) && quote.kind !== "note").forEach((quote) => {
    const time = Date.parse(quote.createdAt || "");
    if (!Number.isFinite(time)) return;
    const index = Math.floor((time - weeks[0].start.getTime()) / (7 * 86400000));
    if (index < 0 || index >= weeks.length) return;
    weeks[index].quoteCount += 1;
    const day = new Date(time);
    weeks[index].activeDays.add(`${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`);
  });
  const hasMinuteData = weeks.some((item) => item.minutes > 0);
  const useQuoteActivity = !hasMinuteData || (weeks[7].minutes === 0 && weeks[7].quoteCount > 0);
  const momentumWeeks = weeks.map((item) => useQuoteActivity ? item.quoteCount : item.minutes);
  const previousAverage = momentumWeeks.slice(3, 7).reduce((sum, value) => sum + value, 0) / 4;
  const thisWeekValue = momentumWeeks[7];
  const trend = previousAverage ? Math.round(((thisWeekValue - previousAverage) / previousAverage) * 100) : null;
  const momentum = {
    mode: useQuoteActivity ? "quotes" : "minutes",
    weeks: momentumWeeks,
    thisWeekValue,
    thisWeekActiveDays: weeks[7].activeDays.size,
    thisWeekQuotes: weeks[7].quoteCount,
    previousAverage,
    trend,
  };

  const themeBooks = new Map();
  const addTheme = (rawTag, bookId = "") => {
    const tag = String(rawTag || "").trim();
    if (!tag || tag.length > 24) return;
    if (!themeBooks.has(tag)) themeBooks.set(tag, new Set());
    if (bookId) themeBooks.get(tag).add(bookId);
  };
  state.books.forEach((book) => (Array.isArray(book.tags) ? book.tags : []).forEach((tag) => addTheme(tag, book.id)));
  state.quotes.forEach((quote) => (Array.isArray(quote.tags) ? quote.tags : []).forEach((tag) => addTheme(tag, quote.bookId)));
  state.connections.forEach((connection) => (Array.isArray(connection.tags) ? connection.tags : []).forEach((tag) => {
    const source = state.quotes.find((quote) => quote.id === connection.sourceId);
    addTheme(tag, source?.bookId || (connection.sourceType === "book" ? connection.sourceId : ""));
  }));
  const themes = [...themeBooks.entries()]
    .map(([name, books]) => ({ name, bookCount: books.size }))
    .sort((a, b) => b.bookCount - a.bookCount || a.name.localeCompare(b.name, "zh-CN"))
    .slice(0, 5);
  const quoteCount = state.quotes.filter((item) => item.kind !== "note" && item.kind !== "question").length;
  const noteCount = state.quotes.filter((item) => item.kind === "note").length;
  const memoryCount = Array.isArray(state.memories) ? state.memories.length : 0;
  return {
    momentum,
    structure: { readingBooks, finishedBooks, wishlistBooks, pausedBooks, totalBooks: state.books.length, completionRate },
    themes,
    funnel: { quoteCount, noteCount, connectionCount: state.connections.length, memoryCount },
  };
}

function defaultReadingInsightNarratives(metrics) {
  const activeWeeks = metrics.momentum.weeks.filter((value) => value > 0).length;
  const focus = metrics.structure.readingBooks > 5
    ? `同时在读 ${metrics.structure.readingBooks} 本，注意力可能有些分散。`
    : metrics.structure.readingBooks ? `当前在读 ${metrics.structure.readingBooks} 本，阅读范围相对聚焦。` : "当前没有标记为阅读中的书。";
  return {
    momentum: activeWeeks < 2 ? "阅读痕迹还不够多，继续积累后才能判断稳定趋势。" : metrics.momentum.trend === null ? "本周开始形成阅读痕迹，可以先观察连续性。" : metrics.momentum.trend >= 20 ? "本周阅读活动明显高于近期平均。" : metrics.momentum.trend <= -20 ? "本周阅读活动低于近期平均，可以从一次短阅读重新开始。" : "近期阅读节奏整体稳定。",
    structure: focus,
    themes: metrics.themes.length ? `目前最常跨书出现的主题是“${metrics.themes[0].name}”。` : "标签和关联还不足，暂时无法形成可靠的兴趣主题。",
    sediment: metrics.funnel.quoteCount && !metrics.funnel.connectionCount ? "已经积累了一批摘抄，下一步可以尝试建立第一条跨书关联。" : metrics.funnel.connectionCount ? `已有 ${metrics.funnel.connectionCount} 条关联，阅读内容正在形成自己的知识网络。` : "继续积累摘抄、笔记和关联后，这里会显示知识沉淀路径。",
  };
}

function renderSummary() {
  const metrics = readingInsightMetrics();
  const metricKey = readingInsightsCacheKey(metrics);
  const currentAiNarratives = readingInsightNarrativeKey === metricKey ? readingInsightNarratives : null;
  const narratives = { ...defaultReadingInsightNarratives(metrics), ...(currentAiNarratives || {}) };
  const momentum = metrics.momentum;
  const maxMomentum = Math.max(1, ...momentum.weeks);
  const momentumValue = momentum.mode === "minutes" ? momentum.thisWeekValue : momentum.thisWeekActiveDays;
  const momentumUnit = momentum.mode === "minutes" ? "分钟/本周" : "天活跃/本周";
  const momentumAria = momentum.mode === "minutes" ? "最近八周阅读分钟数" : "最近八周新增摘抄数";
  const momentumBarUnit = momentum.mode === "minutes" ? "分钟" : "条摘抄";
  const maxThemeBooks = Math.max(1, ...metrics.themes.map((item) => item.bookCount));
  const structure = metrics.structure;
  const structureTotal = Math.max(1, structure.totalBooks);
  const readingEnd = (structure.readingBooks / structureTotal) * 360;
  const finishedEnd = readingEnd + (structure.finishedBooks / structureTotal) * 360;
  const wishlistEnd = finishedEnd + (structure.wishlistBooks / structureTotal) * 360;
  const funnelMax = Math.max(1, metrics.funnel.quoteCount, metrics.funnel.noteCount, metrics.funnel.connectionCount, metrics.funnel.memoryCount);
  const funnelItems = [
    ["摘抄", metrics.funnel.quoteCount], ["笔记", metrics.funnel.noteCount],
    ["关联", metrics.funnel.connectionCount], ["记忆", metrics.funnel.memoryCount],
  ];
  els.meSummary.innerHTML = `
    <article class="reading-insight-card" aria-labelledby="insightMomentumTitle">
      <header><div><span>最近 8 周 · ${momentum.mode === "minutes" ? "阅读时长" : "新增摘抄"}</span><h4 id="insightMomentumTitle">阅读动力</h4></div><strong>${momentumValue}<small>${momentumUnit}</small></strong></header>
      <div class="insight-week-bars" role="img" aria-label="${momentumAria}：${momentum.weeks.join("、")}">${momentum.weeks.map((value, index) => `<span style="--bar:${Math.max(4, Math.round((value / maxMomentum) * 100))}%" title="${value} ${momentumBarUnit}"><i></i><small>${index === 7 ? "本周" : index + 1}</small></span>`).join("")}</div>
      <p data-insight-copy="momentum">${escapeHtml(narratives.momentum)}</p>
    </article>
    <article class="reading-insight-card" aria-labelledby="insightStructureTitle">
      <header><div><span>书单状态</span><h4 id="insightStructureTitle">阅读结构</h4></div><strong>${structure.completionRate}<small>% 已读完</small></strong></header>
      <div class="insight-structure"><div class="insight-donut" role="img" aria-label="在读 ${structure.readingBooks} 本，已读完 ${structure.finishedBooks} 本，想读 ${structure.wishlistBooks} 本，暂停 ${structure.pausedBooks} 本" style="--reading-end:${readingEnd}deg;--finished-end:${finishedEnd}deg;--wishlist-end:${wishlistEnd}deg"><b>${structure.totalBooks}</b><small>本书</small></div><ul><li><i class="is-reading"></i>在读 ${structure.readingBooks}</li><li><i class="is-finished"></i>读完 ${structure.finishedBooks}</li><li><i class="is-wishlist"></i>想读 ${structure.wishlistBooks}</li><li><i class="is-paused"></i>暂停 ${structure.pausedBooks}</li></ul></div>
      <p data-insight-copy="structure">${escapeHtml(narratives.structure)}</p>
    </article>
    <article class="reading-insight-card" aria-labelledby="insightThemesTitle">
      <header><div><span>跨书主题</span><h4 id="insightThemesTitle">兴趣图谱</h4></div><strong>${metrics.themes.length}<small>个主题</small></strong></header>
      <div class="insight-theme-bars">${metrics.themes.length ? metrics.themes.map((item) => `<div><span>${escapeHtml(item.name)}</span><i><b style="width:${Math.max(8, Math.round((item.bookCount / maxThemeBooks) * 100))}%"></b></i><small>${item.bookCount} 本</small></div>`).join("") : '<div class="insight-empty">给书籍或摘抄添加标签后生成主题图谱。</div>'}</div>
      <p data-insight-copy="themes">${escapeHtml(narratives.themes)}</p>
    </article>
    <article class="reading-insight-card" aria-labelledby="insightFunnelTitle">
      <header><div><span>从收集到理解</span><h4 id="insightFunnelTitle">知识沉淀</h4></div><strong>${metrics.funnel.connectionCount}<small>条关联</small></strong></header>
      <div class="insight-funnel" role="img" aria-label="摘抄 ${metrics.funnel.quoteCount}，笔记 ${metrics.funnel.noteCount}，关联 ${metrics.funnel.connectionCount}，记忆 ${metrics.funnel.memoryCount}">${funnelItems.map(([label, value]) => `<div><span>${label}</span><i style="width:${Math.max(12, Math.round((value / funnelMax) * 100))}%"></i><strong>${value}</strong></div>`).join("")}</div>
      <p data-insight-copy="sediment">${escapeHtml(narratives.sediment)}</p>
    </article>`;

  const memories = Array.isArray(state.memories) ? state.memories : [];
  if (els.meMemoryCount) els.meMemoryCount.textContent = `${memories.length} 条记忆`;
  if (els.meMemoryPreview) {
    const latest = memories.reduce((result, item) => {
      if (!result) return item;
      return String(item.updatedAt || item.createdAt || "") > String(result.updatedAt || result.createdAt || "") ? item : result;
    }, null);
    els.meMemoryPreview.textContent = latest?.content || "保存你确认过的阅读偏好、观点和目标。";
  }
}

function readingInsightsCacheKey(metrics) {
  const signature = JSON.stringify(metrics);
  let hash = 0;
  for (let index = 0; index < signature.length; index += 1) hash = ((hash << 5) - hash + signature.charCodeAt(index)) | 0;
  return `paper-reading-insights:${currentUser?.id || "guest"}:${hash}`;
}

async function loadReadingInsights({ force = false } = {}) {
  if (!currentUser?.id || readingInsightsLoading) return;
  const metrics = readingInsightMetrics();
  const cacheKey = readingInsightsCacheKey(metrics);
  if (!force) {
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || "null");
      if (cached?.narratives) {
        readingInsightNarratives = cached.narratives;
        readingInsightNarrativeKey = cacheKey;
        renderSummary();
        if (els.readingInsightsStatus) els.readingInsightsStatus.textContent = "AI 已结合当前数据解释趋势；图表数值由本地计算。";
        return;
      }
    } catch (_) { /* ignore corrupt local cache */ }
  }
  readingInsightsLoading = true;
  if (readingInsightNarrativeKey !== cacheKey) readingInsightNarratives = null;
  if (els.refreshReadingInsightsBtn) els.refreshReadingInsightsBtn.disabled = true;
  if (els.readingInsightsStatus) els.readingInsightsStatus.textContent = "AI 正在解释你的阅读趋势…";
  try {
    const payload = await apiFetch("/api/reading-insights", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ metrics }),
    });
    readingInsightNarratives = payload.narratives || null;
    readingInsightNarrativeKey = cacheKey;
    localStorage.setItem(cacheKey, JSON.stringify({ narratives: readingInsightNarratives, createdAt: new Date().toISOString() }));
    renderSummary();
    if (els.readingInsightsStatus) els.readingInsightsStatus.textContent = "AI 已结合当前数据解释趋势；图表数值由本地计算。";
  } catch (_) {
    readingInsightNarratives = null;
    readingInsightNarrativeKey = "";
    renderSummary();
    if (els.readingInsightsStatus) els.readingInsightsStatus.textContent = "AI 解读暂不可用，当前展示可核验的本地分析。";
  } finally {
    readingInsightsLoading = false;
    if (els.refreshReadingInsightsBtn) els.refreshReadingInsightsBtn.disabled = false;
  }
}

function renderAuthPanels() {
  const isLoggedIn = Boolean(currentUser?.id);
  const restoring = Boolean(authToken && (sessionLoadPending || sessionNeedsRetry));
  els.authPanel.classList.toggle("is-hidden", isLoggedIn || Boolean(authToken));
  els.userPanel.classList.toggle("is-hidden", !isLoggedIn);
  const retryPanel = document.getElementById("sessionReconnectPanel");
  if (retryPanel) retryPanel.classList.toggle("is-hidden", !restoring);
  const reconnectBtn = document.getElementById("sessionReconnectBtn");
  if (reconnectBtn) reconnectBtn.disabled = sessionLoadPending;
  const reconnectStatus = document.getElementById("sessionReconnectStatus");
  if (reconnectStatus) reconnectStatus.textContent = sessionLoadPending
    ? "正在恢复登录状态…" : "暂时无法连接，登录状态已保留。";
  els.meAvatarDot?.classList.toggle("is-hidden", !isLoggedIn);

  if (!isLoggedIn) {
    if (els.currentUsername) els.currentUsername.textContent = authToken ? "正在恢复登录状态" : "未登录";
    if (els.currentUserMeta) els.currentUserMeta.textContent = "登录后，数据保存到服务器。";
    return;
  }

  if (els.currentUsername) els.currentUsername.textContent = currentUser.username;
  if (els.currentUserMeta) els.currentUserMeta.textContent = restoring ? "暂未确认与服务器的连接" : "数据已同步至服务器";
}

function openMeDrawer() {
  if (!els.meDrawer) return;
  els.meDrawer.classList.add("is-open");
  els.meDrawerOverlay.classList.add("is-open");
  loadPlanInfo();
}

function closeMeDrawer() {
  if (!els.meDrawer) return;
  els.meDrawer.classList.remove("is-open");
  els.meDrawerOverlay.classList.remove("is-open");
}

function requireMeHomepageAuth() {
  if (currentUser?.id) return true;
  openMeDrawer();
  return false;
}

function renderBookSelect(hiddenInput) {
  if (!hiddenInput) return;
  const wrap = hiddenInput.closest?.(".book-combobox");
  wrap?._comboboxUpdate?.(state.books);
}

function getBookTagStats() {
  const counts = new Map();
  state.books.forEach((book) => {
    new Set((Array.isArray(book.tags) ? book.tags : []).filter(Boolean)).forEach((tag) => {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    });
  });
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "zh-CN"));
}

function selectBookTagFilter(tag) {
  selectedTagFilter = selectedTagFilter === tag ? "" : tag;
  renderTagFilterChips();
  renderBooks();
}

function createBookTagFilterButton(tag, count = null) {
  const btn = document.createElement("button");
  btn.className = "filter-chip tag-chip" + (selectedTagFilter === tag ? " active" : "");
  btn.type = "button";
  btn.dataset.tagFilter = tag;
  btn.setAttribute("aria-pressed", String(selectedTagFilter === tag));
  btn.textContent = count === null ? `🏷 ${tag}` : `🏷 ${tag} · ${count} 本`;
  btn.addEventListener("click", () => {
    selectBookTagFilter(tag);
    if (els.tagFilterDialog?.open) els.tagFilterDialog.close();
  });
  return btn;
}

function renderTagFilterDialog(query = "") {
  if (!els.tagFilterDialogList) return;
  const normalized = String(query).trim().toLowerCase();
  const matched = getBookTagStats().filter(({ tag }) => tag.toLowerCase().includes(normalized));
  els.tagFilterDialogList.innerHTML = "";

  if (!normalized) {
    const allBtn = document.createElement("button");
    allBtn.className = "tag-filter-dialog-item" + (!selectedTagFilter ? " active" : "");
    allBtn.type = "button";
    allBtn.textContent = "全部标签";
    allBtn.setAttribute("aria-pressed", String(!selectedTagFilter));
    allBtn.addEventListener("click", () => {
      selectedTagFilter = "";
      renderTagFilterChips();
      renderBooks();
      els.tagFilterDialog.close();
    });
    els.tagFilterDialogList.appendChild(allBtn);
  }

  matched.forEach(({ tag, count }) => {
    const btn = createBookTagFilterButton(tag, count);
    btn.classList.add("tag-filter-dialog-item");
    els.tagFilterDialogList.appendChild(btn);
  });
  if (els.tagFilterDialogEmpty) els.tagFilterDialogEmpty.hidden = matched.length > 0;
}

function openTagFilterDialog() {
  if (!els.tagFilterDialog) return;
  if (els.tagFilterSearchInput) els.tagFilterSearchInput.value = "";
  renderTagFilterDialog();
  els.tagFilterDialog.showModal();
  els.tagFilterSearchInput?.focus();
}

function renderTagFilterChips() {
  const container = els.tagFilterStrip || document.querySelector("#tagFilterStrip");
  if (!container) return;

  const tagStats = getBookTagStats();

  if (!tagStats.length) {
    container.style.display = "none";
    return;
  }

  container.style.display = "flex";
  container.innerHTML = "";

  const visibleWrap = document.createElement("div");
  visibleWrap.className = "tag-filter-visible";

  // "全部 tag" 重置按钮
  const allBtn = document.createElement("button");
  allBtn.className = "filter-chip tag-chip" + (selectedTagFilter === "" ? " active" : "");
  allBtn.type = "button";
  allBtn.textContent = "全部标签";
  allBtn.addEventListener("click", () => {
    selectedTagFilter = "";
    renderTagFilterChips();
    renderBooks();
  });
  allBtn.setAttribute("aria-pressed", String(selectedTagFilter === ""));
  visibleWrap.appendChild(allBtn);

  let visibleStats = tagStats.slice(0, TAG_FILTER_VISIBLE_LIMIT);
  const selectedStat = tagStats.find(({ tag }) => tag === selectedTagFilter);
  if (selectedStat && !visibleStats.some(({ tag }) => tag === selectedTagFilter)) {
    visibleStats = [...visibleStats.slice(0, TAG_FILTER_VISIBLE_LIMIT - 1), selectedStat];
  }
  visibleStats.forEach(({ tag }) => visibleWrap.appendChild(createBookTagFilterButton(tag)));
  container.appendChild(visibleWrap);

  if (tagStats.length > visibleStats.length) {
    const moreBtn = document.createElement("button");
    moreBtn.className = "filter-chip tag-filter-more";
    moreBtn.type = "button";
    moreBtn.textContent = `更多标签（${tagStats.length - visibleStats.length}）`;
    moreBtn.setAttribute("aria-haspopup", "dialog");
    moreBtn.addEventListener("click", openTagFilterDialog);
    container.appendChild(moreBtn);
  }
}

function fuzzyMatch(haystack, needle) {
  return String(haystack).toLowerCase().includes(needle);
}

function matchBooks(query) {
  return state.books.filter(
    (book) =>
      fuzzyMatch(book.title, query) ||
      fuzzyMatch(book.author || "", query) ||
      (book.tags || []).some((t) => fuzzyMatch(t, query)) ||
      fuzzyMatch(book.notes || "", query) ||
      fuzzyMatch(book.review || "", query) ||
      fuzzyMatch(book.doubanComment || "", query)
  );
}

// Used by book-detail and quote-tab filtering only. Intentionally NOT wired into globalSearch().
function matchQuotes(query) {
  return state.quotes.filter((quote) => isRegularQuote(quote) && fuzzyMatch(quote.content || "", query));
}

// OPT-114: within a status group, order by the timestamp that actually reflects
// recency for that state — finished by when it was finished, reading by last read,
// wishlist by when it was added — falling back to createdAt when that field is
// empty. Before this, every group sorted by createdAt, so a batch Douban import
// (OPT-105 — all books sharing one createdAt) collapsed the "已读完" group into CSV
// row order instead of finished-date order.
function bookRecencyKey(book) {
  const preferred = book.status === "finished" ? (book.finishedAt || book.lastReadAt)
    : book.status === "reading" ? (book.lastReadAt || book.startedAt)
    : ""; // wishlist / unknown → fall back to createdAt below
  // OPT-037: parse numerically — createdAt is mixed precision (ms+Z vs second+Z),
  // and string compare would invert same-second order ('.' < 'Z').
  return Date.parse(preferred || book.createdAt) || 0;
}

function compareBooksForList(a, b) {
  const statusDelta = (bookStatusOrder[a.status] ?? 99) - (bookStatusOrder[b.status] ?? 99);
  if (statusDelta !== 0) return statusDelta;
  return bookRecencyKey(b) - bookRecencyKey(a);
}

function restoreEditedBookPosition(bookId, fallbackScrollTop = 0) {
  const restore = () => {
    const card = els.booksList?.querySelector?.(`[data-book-card-id="${String(bookId).replace(/"/g, '\\"')}"]`);
    if (card?.scrollIntoView) {
      card.scrollIntoView({ block: "nearest" });
      return;
    }
    if (els.booksList && fallbackScrollTop > 0) {
      els.booksList.scrollTop = fallbackScrollTop;
    }
  };
  requestAnimationFrame(() => requestAnimationFrame(restore));
}

// OPT-027: shared `⋯` overflow-menu helpers used by book / session / quote
// cards so all three behave identically (single open menu, click-outside close).
const CARD_SELECTOR = ".book-grid-card, .session-grid-card, .quote-grid-card";

function closeAllCardMenus() {
  document.querySelectorAll(".card-context-menu").forEach((m) => {
    if (!m.hidden) {
      m.hidden = true;
      m.closest(CARD_SELECTOR)?.querySelector(".card-menu-btn")?.setAttribute("aria-expanded", "false");
    }
  });
}

function toggleCardMenu(menuBtn) {
  const card = menuBtn.closest(CARD_SELECTOR);
  const menu = card?.querySelector(".card-context-menu");
  if (!menu) return;
  const willOpen = menu.hidden;
  closeAllCardMenus();
  if (willOpen) {
    menu.hidden = false;
    menuBtn.setAttribute("aria-expanded", "true");
  }
}

function buildBookSearchCard(book, cache) {
  const maxQuotePage = cache ? (cache.maxQuotePageMap.get(book.id) || 0) : state.quotes.reduce((maxPage, item) => {
    if (item.bookId !== book.id || !isRegularQuote(item)) return maxPage;
    const page = Number(item.page);
    return Number.isFinite(page) && page > 0 ? Math.max(maxPage, page) : maxPage;
  }, 0);
  const displayPage = Math.max(Number(book.currentPage) || 0, maxQuotePage);
  const progress = getProgress(book, displayPage);
  const qCount = cache ? (cache.quoteCountMap.get(book.id) || 0) : getQuoteCount(book.id);
  const fallbackImg = cache ? (cache.firstQuoteImageMap.get(book.id) || "") : (state.quotes.find((item) => item.bookId === book.id && item.imageUrl)?.imageUrl || "");
  const rawCover = book.coverImageUrl || fallbackImg || DEFAULT_BOOK_COVER_URL;
  const coverImage = resolveImageUrl(rawCover);            // 原图（onerror 兜底 / 详情用）
  const coverThumb = resolveImageUrl(thumbPath(rawCover)); // 书单显示用缩略图
  // OPT-119: 读完的书再报页数进度没有语义（「已读到第 320 页」等于没说），这一栏该传达的
  // 是何时读完——finishedAt 由 saveSession/编辑弹窗写入，OPT-105 豆瓣导入也批量填了。
  const progressText =
    book.status === "finished" && book.finishedAt
      ? `${formatDate(book.finishedAt)} 读完`
      : progress === null
        ? `已读到第 ${displayPage} 页`
        : `${progress}% · ${displayPage}/${book.totalPages} 页`;

  const card = document.createElement("article");
  card.className = "book-grid-card";
  card.dataset.bookCardId = book.id;
  card.innerHTML = `
    <div class="book-card-cover has-image ${book.coverImageUrl || fallbackImg ? "" : "has-default-cover"}">
      <img src="${coverThumb}"${coverThumb !== coverImage ? ` data-full="${coverImage}"` : ""} loading="lazy" decoding="async" alt="${escapeHtml(book.title)}" />
      <span class="book-status-chip" data-status="${book.status}"><span class="chip-dot chip-dot--${book.status}"></span>${escapeHtml(statusMap[book.status] || book.status)}</span>
      <button class="card-menu-btn" type="button" aria-label="操作菜单" aria-expanded="false">⋯</button>
    </div>
    <ul class="card-context-menu" hidden>
      <li><button type="button" data-menu="add-quote">新增摘抄</button></li>
      <li><button type="button" data-menu="add-session">新增记录</button></li>
      <li><button type="button" data-menu="edit">编辑</button></li>
      <li><button type="button" data-menu="chat">去聊</button></li>
      <li><button type="button" data-menu="connect">关联</button></li>
      <li><button type="button" data-menu="share">生成分享图</button></li>
      <li class="menu-item-danger"><button type="button" data-menu="delete">删除</button></li>
    </ul>
    <div class="book-grid-body">
      <h3>${formatBookTitle(book.title)}</h3>
      <p class="book-grid-author">${escapeHtml(book.author || "作者未填写")}</p>
      <div class="book-grid-summary">
        <span class="book-grid-progress">${escapeHtml(progressText)}</span>
        <span class="book-grid-quote-count" aria-label="${qCount} 条摘抄">✍️ ${qCount}</span>
      </div>
    </div>
  `;

  const menuBtn = card.querySelector(".card-menu-btn");
  const menu = card.querySelector(".card-context-menu");
  bindBookCoverImageFallback(card);

  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleCardMenu(menuBtn);
  });

  menu.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-menu]");
    if (!btn) return;
    e.stopPropagation();
    menu.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    const action = btn.dataset.menu;
    if (action === "add-quote") openNewQuoteForBook(book.id);
    else if (action === "add-session") openNewSessionForBook(book.id);
    else if (action === "edit") openBookEditDialog(book.id);
    else if (action === "chat") { activateTab("chat"); window.paperReadingApp?.switchChatToBook?.(book.id); }
    else if (action === "connect") openConnectionDialog({ sourceType: "book", sourceId: book.id });
    else if (action === "share") shareBookCard(book.id);
    else if (action === "delete") deleteBook(book.id);
  });

  card.addEventListener("click", (event) => {
    if (event.target.closest("button")) return;
    menu.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    openBookDetailDialog(book.id);
  });
  return card;
}

function buildQuoteSearchCard(quote) {
  const book = state.books.find((item) => item.id === quote.bookId);
  const tagsText = quote.tags?.length ? escapeHtml(quote.tags.join(" / ")) : "无标签";
  const card = document.createElement("article");
  card.className = "quote-grid-card";
  card.innerHTML = `
    <div class="entry-card-cover">
      ${quote.imageUrl
        ? `<img src="${resolveImageUrl(quote.imageUrl)}" loading="lazy" decoding="async" alt="摘抄图片" onerror="this.classList.add('is-hidden')" />`
        : '<div class="entry-cover-fallback"></div>'}
    </div>
    <div class="entry-card-body">
      <h3>${book ? formatBookTitle(book.title) : "未知书籍"} <span class="entry-type-chip">${escapeHtml(quoteKindMap[quote.kind] || "卡片")}</span></h3>
      <p class="entry-card-meta">第 ${quote.page || "-"} 页 · ${formatDate(quote.createdAt)}</p>
      <p class="entry-card-note entry-card-note-clamp">${escapeHtml(quote.content || "")}</p>
      <p class="entry-card-tags">${tagsText}</p>
    </div>
  `;
  card.addEventListener("click", () => {
    if (book?.id) {
      openBookDetailDialog(book.id);
    }
  });
  return card;
}

function renderSearchResults(matchedBooks) {
  els.booksResultCount.textContent = `找到 ${matchedBooks.length} 本书籍`;
  renderClearBookFiltersBtn();

  if (!matchedBooks.length) {
    els.booksList.className = "book-list empty-state";
    els.booksList.innerHTML = '<p class="search-empty-combined">没有找到匹配的书籍，试试其他关键词</p>';
    return;
  }

  // 卡片直接进 .book-list 网格（不再套一层 .search-book-list，那层 grid 无列数=单列）。
  // 这样搜索结果与正常书单共用同一套响应式网格（2 列 / auto-fill）。
  els.booksList.className = "book-list search-results";
  els.booksList.innerHTML = "";

  matchedBooks.forEach((book) => {
    els.booksList.appendChild(buildBookSearchCard(book));
  });
}

// 书单有三个独立的筛选维度：搜索词、状态 chip、标签 chip。
function hasActiveBookFilters() {
  return Boolean(searchQuery) || selectedStatusFilter !== "all" || Boolean(selectedTagFilter);
}

function syncStatusFilterChips() {
  els.statusFilterChips?.querySelectorAll("[data-status-filter]").forEach((item) => {
    item.classList.toggle("active", item.dataset.statusFilter === selectedStatusFilter);
  });
}

function renderClearBookFiltersBtn() {
  els.clearBookFiltersBtn?.classList.toggle("is-hidden", !hasActiveBookFilters());
}

// 一键回到「全部」：三个维度一起清。只清搜索词仍走 restoreDefaultView()，
// 那条路径要保留用户已选的状态/标签筛选。
function clearAllBookFilters() {
  selectedStatusFilter = "all";
  selectedTagFilter = "";
  if (els.booksSearchInput) els.booksSearchInput.value = "";
  syncStatusFilterChips();
  restoreDefaultView();
}

function restoreDefaultView() {
  searchQuery = "";
  if (els.statusFilterChips) {
    els.statusFilterChips.style.display = "";
  }
  const tagStrip = document.querySelector("#tagFilterStrip");
  if (tagStrip) {
    tagStrip.style.display = "";
  }
  renderBooks();
}

// 记录 / 摘抄 / 关联 三页的「一键清除全部筛选」——与书单同一套模式：
// hasActive* 判定是否有筛选（决定 ✕ 按钮显隐），clearAll* 把该页所有筛选维度归零后重渲染。
function hasActiveSessionFilters() {
  return Boolean((els.sessionSearch?.value || "").trim());
}
function clearAllSessionFilters() {
  if (els.sessionSearch) els.sessionSearch.value = "";
  renderTimeline();
}

function hasActiveQuoteFilters() {
  const type = els.quoteTypeChips?.querySelector(".filter-chip.active")?.dataset.quoteType || "all";
  return Boolean((els.quoteSearch?.value || "").trim()) || type !== "all";
}
function clearAllQuoteFilters() {
  if (els.quoteSearch) els.quoteSearch.value = "";
  els.quoteTypeChips?.querySelectorAll(".filter-chip").forEach((b) =>
    b.classList.toggle("active", b.dataset.quoteType === "all"));
  renderQuotes();
}

function hasActiveConnectionFilters() {
  return Boolean((els.connectionSearch?.value || "").trim()) || selectedConnectionKindFilter !== "all";
}
function clearAllConnectionFilters() {
  if (els.connectionSearch) els.connectionSearch.value = "";
  selectedConnectionKindFilter = "all";
  els.connectionKindChips?.querySelectorAll("[data-kind-filter]").forEach((item) =>
    item.classList.toggle("active", item.dataset.kindFilter === "all"));
  renderConnections();
}

function globalSearch(query) {
  const normalized = String(query || "").trim().toLowerCase();
  searchQuery = normalized;

  if (!normalized) {
    restoreDefaultView();
    return;
  }

  if (els.statusFilterChips) {
    els.statusFilterChips.style.display = "none";
  }
  const tagStrip = document.querySelector("#tagFilterStrip");
  if (tagStrip) {
    tagStrip.style.display = "none";
  }

  renderSearchResults(matchBooks(normalized));
}

function renderBooks() {
  if (!currentUser?.id && !hasSampleData()) {
    els.booksList.className = "book-list empty-state";
    els.booksList.textContent = "登录后开始建立你的书单。";
    els.booksResultCount.textContent = "共 0 本";
    return;
  }

  renderTagFilterChips();
  renderClearBookFiltersBtn();

  const books = [...state.books]
    .filter((book) => selectedStatusFilter === "all" || book.status === selectedStatusFilter)
    .filter((book) => {
      if (!selectedTagFilter) return true;
      return Array.isArray(book.tags) && book.tags.includes(selectedTagFilter);
    })
    .sort(compareBooksForList);

  els.booksResultCount.textContent = `共 ${books.length} 本`;
  if (!books.length) {
    els.booksList.className = "book-list empty-state";
    if (state.books.length === 0 && selectedStatusFilter === "all" && !selectedTagFilter) {
      // 完全没有书:给主动作 + 载入示例(通常示例已随注册种入,此入口供清空后重来)
      els.booksList.innerHTML =
        '还没有书，点左上角 <b>+</b> 添加你在读的书，或 <button type="button" class="link-btn" id="loadSampleBtn">载入示例看看</button>。';
      els.booksList.querySelector("#loadSampleBtn")?.addEventListener("click", loadSampleData);
    } else {
      els.booksList.innerHTML =
        '没有匹配的书籍，<button type="button" class="link-btn" id="clearFiltersEmptyBtn">清除全部筛选</button>回到全部，或点左上角加号新增一本。';
      els.booksList.querySelector("#clearFiltersEmptyBtn")?.addEventListener("click", clearAllBookFilters);
    }
    return;
  }

  els.booksList.className = "book-list";
  els.booksList.innerHTML = "";

  const cache = buildRenderCache();
  const myRender = ++_renderBooksId;
  let offset = 0;

  const renderNextPage = () => {
    if (_renderBooksId !== myRender) return;
    const nextOffset = Math.min(offset + BOOK_LIST_PAGE_SIZE, books.length);
    for (const book of books.slice(offset, nextOffset)) {
      els.booksList.appendChild(buildBookSearchCard(book, cache));
    }
    offset = nextOffset;

    if (offset < books.length) {
      const loadMore = document.createElement("button");
      loadMore.type = "button";
      loadMore.className = "book-list-load-more";
      loadMore.textContent = `加载更多（已显示 ${offset}/${books.length}）`;
      loadMore.addEventListener("click", () => {
        loadMore.remove();
        renderNextPage();
      });
      els.booksList.appendChild(loadMore);
    }
  };

  renderNextPage();
}

function renderTimeline() {
  // 独立「记录」页已下线；保留渲染器供历史测试和未来嵌入式视图复用。
  if (!els.timeline) return;
  if (!currentUser?.id && !hasSampleData()) {
    els.timeline.className = "timeline empty-state";
    els.timeline.textContent = "登录后，这里会显示最近阅读情况。";
    if (els.sessionStats) els.sessionStats.classList.add("is-hidden");
    return;
  }

  els.clearSessionFiltersBtn?.classList.toggle("is-hidden", !hasActiveSessionFilters());
  const searchRaw = (els.sessionSearch?.value || "").trim().toLowerCase();
  const allSorted = [...state.sessions].sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
  // OPT-130: keep the full (unpaged) session list here; paging now happens on the
  // unified timeline below so milestones are counted against the page size too.
  const filteredSessions = searchRaw
    ? allSorted.filter((s) => {
        const book = state.books.find((b) => b.id === s.bookId);
        // OPT-112: include the session date so users can search by time period.
        // s.date is a raw ISO string (matches "2026-07"); formatDate adds the
        // zh-CN form (matches "7月" / "2026年").
        const haystack = [book?.title || "", book?.author || "", s.note || "", s.date || "", s.date ? formatDate(s.date) : ""].join(" ").toLowerCase();
        return haystack.includes(searchRaw);
      })
    : allSorted;

  // Stats bar — OPT-053: show cumulative reading stats during normal browsing,
  // not only while searching. When searching the stats reflect the filtered
  // results; otherwise they cover every session (not just the paged slice).
  if (els.sessionStats) {
    const statSource = filteredSessions;
    if (statSource.length) {
      const totalMin = statSource.reduce((sum, s) => sum + Number(s.minutes || 0), 0);
      // OPT-094: a session covers startPage..endPage inclusive, so it reads
      // (endPage - startPage + 1) pages — reading a single page (start===end) is 1, not 0.
      // Recomputing here (rather than summing stored pagesRead) also corrects legacy sessions.
      const totalPages = statSource.reduce((sum, s) => sum + Math.max(0, Number(s.endPage || 0) - Number(s.startPage || 0) + 1), 0);
      els.sessionStats.textContent = `${statSource.length} 次记录 · 共 ${totalMin} 分钟 · 约 ${totalPages} 页`;
      els.sessionStats.classList.remove("is-hidden");
    } else {
      els.sessionStats.classList.add("is-hidden");
    }
  }

  // OPT-077: Collect book milestone events (startedAt / finishedAt) for non-search view.
  // Milestones are skipped during search so they don't pollute session-specific results.
  const milestoneItems = [];
  if (!searchRaw) {
    state.books.forEach((book) => {
      if (book.startedAt) milestoneItems.push({ itemType: "milestone", milestoneType: "started", date: book.startedAt, book });
      if (book.finishedAt) milestoneItems.push({ itemType: "milestone", milestoneType: "finished", date: book.finishedAt, book });
    });
  }

  if (!filteredSessions.length && !milestoneItems.length) {
    els.timeline.className = "timeline empty-state";
    els.timeline.textContent = searchRaw ? "没有匹配的阅读记录。" : "还没有阅读会话，点左上角加号记录一次。";
    return;
  }

  // Build a unified timeline: sessions + milestones, sorted newest-first.
  const allTimelineItems = [
    ...filteredSessions.map((s) => ({ itemType: "session", session: s })),
    ...milestoneItems,
  ].sort((a, b) => {
    const da = Date.parse(a.itemType === "session" ? a.session.date : a.date) || 0;
    const db = Date.parse(b.itemType === "session" ? b.session.date : b.date) || 0;
    return db - da;
  });

  // OPT-130: page the *unified* list, not just sessions. Before this, milestones
  // bypassed pagination entirely — a 110-book shelf rendered ~220 milestone cards
  // at once (OPT-077), freezing the first paint for seconds. Search shows every
  // match unpaged, matching the old behaviour.
  const timelineItems = searchRaw ? allTimelineItems : allTimelineItems.slice(0, sessionDisplayLimit);

  els.timeline.className = "timeline";
  els.timeline.innerHTML = "";
  timelineItems.forEach((item) => {
    if (item.itemType === "milestone") {
      const { milestoneType, date, book } = item;
      const card = document.createElement("article");
      card.className = `timeline-milestone timeline-milestone--${milestoneType}`;
      const icon = milestoneType === "finished" ? "🎉" : "📖";
      const label = milestoneType === "finished" ? "读完了" : "开始读";
      card.innerHTML = `<div class="milestone-icon">${icon}</div><div class="milestone-body"><span class="milestone-label">${label}</span><strong class="milestone-title">${formatBookTitle(book.title || "")}</strong><time class="milestone-date">${formatDate(date)}</time></div>`;
      card.addEventListener("click", () => openBookDetailDialog(book.id));
      els.timeline.appendChild(card);
      return;
    }

    const session = item.session;
    const book = state.books.find((b) => b.id === session.bookId);
    const article = document.createElement("article");
    article.className = "session-grid-card";
    article.dataset.sessionId = session.id;
    article.innerHTML = `
      <button class="card-menu-btn" type="button" aria-label="操作菜单" aria-expanded="false">⋯</button>
      <ul class="card-context-menu" hidden>
        <li><button type="button" data-session-menu="edit">编辑</button></li>
        <li class="menu-item-danger"><button type="button" data-session-menu="delete">删除</button></li>
      </ul>
      <div class="session-card-ribbon">
        <div>
          <span class="session-ribbon-label">本次阅读</span>
          <strong>${session.startPage}–${session.endPage} 页</strong>
        </div>
        <span class="session-ribbon-duration">${session.minutes} 分钟</span>
      </div>
      <div class="entry-card-body">
        <h3>${book ? formatBookTitle(book.title) : "未知书籍"}</h3>
        <p class="entry-card-meta">📅 ${formatDate(session.date)}</p>
        <p class="entry-card-note entry-card-note-clamp">${escapeHtml(session.note || "无笔记")}</p>
      </div>`;
    const menuBtn = article.querySelector(".card-menu-btn");
    menuBtn?.addEventListener("click", (e) => { e.stopPropagation(); toggleCardMenu(menuBtn); });
    article.querySelector(".card-context-menu")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-session-menu]");
      if (!btn) return;
      e.stopPropagation();
      closeAllCardMenus();
      if (btn.dataset.sessionMenu === "edit") editSession(session.id);
      else if (btn.dataset.sessionMenu === "delete") deleteSession(session.id);
    });
    article.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      closeAllCardMenus();
      openSessionDetail(session.id);
    });
    els.timeline.appendChild(article);
  });

  // OPT-076: 无搜索且仍有未展示的更早记录时，追加「加载更多」入口（同时告知总数，修复静默截断）。
  // OPT-130: 计数改用统一时间线总数（会话 + 里程碑），与上方分页口径一致。
  if (!searchRaw && allTimelineItems.length > sessionDisplayLimit) {
    const remaining = allTimelineItems.length - sessionDisplayLimit;
    const moreBtn = document.createElement("button");
    moreBtn.type = "button";
    moreBtn.className = "timeline-load-more";
    moreBtn.textContent = `加载更多（还有 ${remaining} 条，共 ${allTimelineItems.length} 条）`;
    moreBtn.addEventListener("click", () => {
      sessionDisplayLimit += SESSION_PAGE_SIZE;
      renderTimeline();
    });
    els.timeline.appendChild(moreBtn);
  }
}

function renderQuotes() {
  if (!currentUser?.id && !hasSampleData()) {
    els.quotesList.className = "quote-list empty-state";
    els.quotesList.textContent = "登录后，这里会显示你的摘抄卡片墙。";
    return;
  }

  els.clearQuoteFiltersBtn?.classList.toggle("is-hidden", !hasActiveQuoteFilters());
  const filter = els.quoteTypeChips?.querySelector('.filter-chip.active')?.dataset.quoteType || 'all';
  const searchRaw = (els.quoteSearch?.value || "").trim().toLowerCase();
  const quotes = [...state.quotes]
    .filter(isRegularQuote)
    .filter((item) => filter === "all" || item.kind === filter)
    .filter((item) => {
      if (!searchRaw) return true;
      const book = state.books.find((b) => b.id === item.bookId);
      const haystack = [
        book?.title || "",
        book?.author || "",
        item.content || item.ocrText || "",
        item.reflection || "",
        (item.tags || []).join(" "),
      ].join(" ").toLowerCase();
      return haystack.includes(searchRaw);
    })
    .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));

  if (!quotes.length) {
    els.quotesList.className = "quote-list empty-state";
    els.quotesList.textContent = "还没有摘抄卡片，点左上角加号新增一张。";
    return;
  }

  els.quotesList.className = "quote-list";
  els.quotesList.innerHTML = quotes
    .map((quote) => {
      const book = state.books.find((item) => item.id === quote.bookId);
      const ocrStatus = String(quote.ocrStatus || "").trim();
      const ocrBadge = ocrStatus
        ? `<span class="quote-ocr-badge quote-ocr-badge--${escapeHtml(ocrStatus)}">${escapeHtml(ocrStatusMap[ocrStatus] || ocrStatus)}</span>`
        : "";
      const quoteContent = quote.content || quote.ocrText ||
        (ocrStatus === "pending" && isStalePendingOcr(quote)
          ? "识别任务可能已中断，请编辑后重新点击识别。"
          : ocrStatus === "pending"
          ? "图片文字识别中，稍后回来继续编辑。"
          : (ocrStatus === "failed" ? (quote.ocrError || "识别失败，可重新编辑或重试。") : ""));
      return `
        <article class="quote-grid-card" data-quote-id="${escapeHtml(quote.id)}">
          <button class="card-menu-btn" type="button" aria-label="操作菜单" aria-expanded="false" data-card-menu-toggle>⋯</button>
          <ul class="card-context-menu" hidden>
            <li><button type="button" data-quote-menu="chat">去聊</button></li>
            <li><button type="button" data-quote-menu="connect">关联</button></li>
            <li><button type="button" data-quote-menu="edit">编辑</button></li>
            <li><button type="button" data-quote-menu="share">生成分享图</button></li>
            <li class="menu-item-danger"><button type="button" data-quote-menu="delete">删除</button></li>
          </ul>
          <div class="entry-card-cover quote-cover-art quote-cover-art--${quoteCoverMarkMap[quote.kind] ? quote.kind : "quote"}">
            <span class="quote-cover-label">${escapeHtml(quoteCoverLabelMap[quote.kind] || quoteCoverLabelMap.quote)}</span>
            <span class="quote-cover-mark" aria-hidden="true">${quoteCoverMarkMap[quote.kind] || quoteCoverMarkMap.quote}</span>
          </div>
          <div class="entry-card-body">
            <h3>${book ? formatBookTitle(book.title) : "未知书籍"}${ocrBadge}</h3>
            <p class="entry-card-meta">第 ${quote.page || "-"} 页 · ${formatDate(quote.createdAt)}</p>
            <p class="entry-card-note entry-card-note-clamp">${escapeHtml(quoteContent)}</p>
            <p class="entry-card-tags">${quote.tags?.length ? escapeHtml(quote.tags.join(" / ")) : "无标签"}${getConnectionCount(quote.id) > 0 ? ` <span class="quote-conn-badge">🔗 ${getConnectionCount(quote.id)}</span>` : ""}${getQuoteChatCount(quote.id) > 0 ? ` <span class="quote-conn-badge">💬 ${getQuoteChatCount(quote.id)}</span>` : ""}</p>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderModelLogs() {
  if (!currentUser?.id) {
    els.logsList.className = "logs-list empty-state";
    els.logsList.textContent = "登录后可以在这里查看模型调用日志。";
    return;
  }

  if (!remoteLogs.length) {
    els.logsList.className = "logs-list empty-state";
    els.logsList.textContent = "服务器上还没有当前账号的模型调用日志。";
    return;
  }

  els.logsList.className = "logs-list";
  els.logsList.innerHTML = remoteLogs
    .map((log) => {
      const actions = Array.isArray(log.actions) ? log.actions : [];
      const actionsHtml = actions.length
        ? `
            <p><b>Actions</b></p>
            <pre>${escapeHtml(
              actions
                .map((action) => `${action.type} [${action.status}]\n${JSON.stringify(action.data || {}, null, 2)}`)
                .join("\n\n")
            )}</pre>
          `
        : '<p><b>Actions</b></p><pre>无</pre>';
      const traceMeta = [
        log.traceId ? `trace=${log.traceId}` : "",
        Number.isFinite(log.latencyMs) ? `latency=${log.latencyMs}ms` : "",
        log.parseStatus ? `parse=${log.parseStatus}` : "",
        log.validationStatus ? `validate=${log.validationStatus}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      return `
        <details class="log-card">
          <summary>
            <div>
              <strong>${escapeHtml(log.type)} · ${escapeHtml(log.model || "unknown")}</strong>
              <span>${formatDate(log.createdAt)}</span>
            </div>
            <span class="${log.error ? "log-state-error" : "log-state-ok"}">${log.error ? "失败" : "成功"}</span>
          </summary>
          <div class="log-body">
            ${traceMeta ? `<p><b>Trace</b> ${escapeHtml(traceMeta)}</p>` : ""}
            <p><b>Prompt</b></p>
            <pre>${escapeHtml(log.prompt || "无")}</pre>
            <p><b>输入</b></p>
            <pre>${escapeHtml(log.input || "无")}</pre>
            <p><b>输出</b></p>
            <pre>${escapeHtml(log.output || "无")}</pre>
            ${actionsHtml}
            ${log.traceErrorMessage ? `<p><b>Trace Error</b></p><pre>${escapeHtml(log.traceErrorMessage)}</pre>` : ""}
            ${log.error ? `<p><b>错误</b></p><pre>${escapeHtml(log.error)}</pre>` : ""}
          </div>
        </details>
      `
    })
    .join("");
}

function renderOcrStatus() {
  if (secondPageOcrRetry) return;
  els.ocrStatus.textContent = currentUser?.id
    ? "图片、OCR 和日志都将走后端代理。"
    : "请先登录后再使用 OCR。";
}

function syncOpenQuoteFormFromState() {
  if (!els.quoteDialog?.open) return;
  const quoteId = String(els.quoteForm.querySelector('[name="id"]')?.value || "").trim();
  if (!quoteId) return;
  const quote = state.quotes.find((item) => item.id === quoteId);
  if (!quote || secondPageOcrRetry) return;

  const remoteTags = Array.isArray(quote.tags) ? quote.tags : [];
  if (remoteTags.length) {
    const mergedTags = [...new Set([...selectedQuoteTags, ...remoteTags])];
    if (mergedTags.length !== selectedQuoteTags.length) {
      renderQuoteTagPicker(mergedTags);
    }
  }

  if (quote.ocrStatus === "done") {
    const contentEl = els.quoteContent;
    const recognizedText = quote.content || quote.ocrText || "";
    const ocrBaseContent = normalizeOcrText(els.quoteForm.dataset.ocrBaseContent || "");
    const currentContent = normalizeOcrText(contentEl.value);
    if (recognizedText && (!currentContent || (ocrBaseContent && currentContent === ocrBaseContent))) {
      contentEl.value = recognizedText;
      renderOcrLineSelector(recognizedText);
    }
    delete els.quoteForm.dataset.ocrBaseContent;
    delete els.quoteForm.dataset.ocrQuoteId;
    els.ocrStatus.textContent = remoteTags.length
      ? "识别完成，原文和标签已自动填入。"
      : "识别完成，原文已自动填入。";
  } else if (quote.ocrStatus === "failed") {
    delete els.quoteForm.dataset.ocrBaseContent;
    delete els.quoteForm.dataset.ocrQuoteId;
    els.ocrStatus.textContent = quote.ocrError || "识别失败，可稍后重试。";
  }
}

function quoteImageDataUrl(image) {
  return image?.cropDataUrl || image?.dataUrl || "";
}

function canCropQuoteImage(image) {
  return Boolean(image?.originalDataUrl || quoteImageDataUrl(image) || image?.savedUrl || image?.compressionPromise);
}

function quoteImagePreviewSources(image) {
  return [...new Set([
    image?.cropDataUrl || "",
    image?.dataUrl || "",
    image?.savedUrl ? resolveImageUrl(image.savedUrl) : "",
    image?.objectUrl || "",
  ].filter(Boolean))];
}

function setImageSourceWithFallback(imageElement, sources) {
  let sourceIndex = 0;
  const loadNext = () => {
    const source = sources[sourceIndex++];
    if (!source) {
      imageElement.onerror = null;
      return;
    }
    imageElement.src = source;
  };
  imageElement.onerror = loadNext;
  loadNext();
}

function renderImagePreview() {
  const sources = quoteImagePreviewSources(pendingQuoteImage);
  const src = sources[0] || "";
  if (els.quoteFirstImageLabel) {
    els.quoteFirstImageLabel.textContent = src ? "更换第 1 张" : "添加第 1 张";
  }
  els.quoteFirstImageControl?.classList.toggle("is-loaded", Boolean(src));
  if (els.quoteSecondImageControl) els.quoteSecondImageControl.hidden = !src;
  if (els.quoteSecondImageLabel) {
    els.quoteSecondImageLabel.textContent = pendingQuoteImage2 ? "更换第 2 张" : "添加第 2 张";
  }
  els.quoteSecondImageControl?.classList.toggle("is-loaded", Boolean(pendingQuoteImage2));
  if (els.quoteCropActions) els.quoteCropActions.hidden = !canCropQuoteImage(pendingQuoteImage);
  if (els.quoteCropSecondButton) els.quoteCropSecondButton.hidden = !canCropQuoteImage(pendingQuoteImage2);
  if (!src) {
    els.quoteImagePreview.classList.add("is-hidden");
    if (els.quotePreviewImg) els.quotePreviewImg.removeAttribute("src");
    els.quoteImagePreview.querySelectorAll(".quote-preview-img2").forEach((el) => el.remove());
    return;
  }
  // iOS Safari caches Live Text recognition per DOM element, not per src.
  // Replacing the <img> node entirely gives iOS a fresh element with no cached state.
  const newImg = document.createElement("img");
  newImg.id = "quotePreviewImg";
  newImg.alt = "摘抄图片预览";
  newImg.onload = () =>
    els.quoteImagePreview.scrollIntoView({ behavior: "smooth", block: "nearest" });
  setImageSourceWithFallback(newImg, sources);
  els.quotePreviewImg.replaceWith(newImg);
  els.quotePreviewImg = newImg;
  // OPT-109: show second page preview when two images are loaded
  els.quoteImagePreview.querySelectorAll(".quote-preview-img2").forEach((el) => el.remove());
  const sources2 = quoteImagePreviewSources(pendingQuoteImage2);
  if (sources2.length) {
    const img2 = document.createElement("img");
    img2.className = "quote-preview-img2";
    img2.alt = "摘抄第二页预览";
    setImageSourceWithFallback(img2, sources2);
    els.quoteImagePreview.appendChild(img2);
  }
  els.quoteImagePreview.classList.remove("is-hidden");
}

function renderBookImagePreview() {
  const src = pendingBookImage?.objectUrl || pendingBookImage?.dataUrl;
  if (!src) {
    els.bookImagePreview?.classList.add("is-hidden");
    els.bookPreviewImg?.removeAttribute("src");
    return;
  }
  els.bookPreviewImg.onload = () =>
    els.bookImagePreview?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  els.bookPreviewImg.src = src;
  els.bookImagePreview.classList.remove("is-hidden");
}

const SAMPLE_COLLECTIONS = ["books", "quotes", "connections", "sessions"];

function hasSampleData() {
  return SAMPLE_COLLECTIONS.some((k) => (state[k] || []).some((it) => it && it.isSample));
}

function renderSampleBanner() {
  if (!els.sampleBanner) return;
  // 探讨(chat)tab 用固定高度布局，横幅在其上方会把输入框顶出屏幕 → 该 tab 不显示横幅。
  const onChatTab = document
    .querySelector('.layout [data-tab-section="chat"]')
    ?.classList.contains("tab-active");
  // 双模式：未登录=浏览示例预览(提示登录后保存)；已登录且有示例=可一键清除。
  const demoMode = !currentUser?.id;
  const sampleMode = Boolean(currentUser?.id && hasSampleData());
  els.sampleBanner.hidden = onChatTab || !(demoMode || sampleMode);
  els.sampleBanner.classList.toggle("is-demo", demoMode);
  if (els.sampleBannerText) {
    els.sampleBannerText.textContent = demoMode
      ? "👋 你正在浏览示例内容，登录后即可保存你自己的书单"
      : "🌱 这些是帮你上手的示例内容";
  }
  if (els.demoLoginBtn) els.demoLoginBtn.hidden = !demoMode;
  if (els.clearSampleBtn) els.clearSampleBtn.hidden = demoMode;
}

// 一键清除示例:剔除所有 isSample 条目并同步。
async function clearSampleData() {
  if (!currentUser?.id) return;
  const changes = {};
  for (const k of SAMPLE_COLLECTIONS) {
    changes[k] = (state[k] || []).filter((it) => !(it && it.isSample));
  }
  try {
    await confirmStateSave(changes);
  } catch (error) {
    showToast(`清除失败：${error.message}`);
    return;
  }
  render();
  window.dispatchEvent(new CustomEvent("paper-reading-data-changed"));
  showToast("示例已清除");
}

// 载入示例(供已清空的用户重新体验):从后端拉取示例并按 id 去重合并。
async function loadSampleData() {
  if (!requireAuth("载入示例")) return;
  let sample;
  try {
    const data = await apiFetch("/api/sample-state", {}, false);
    sample = data.sample || {};
  } catch (error) {
    showToast(`载入失败：${error.message}`);
    return;
  }
  const changes = {};
  for (const k of SAMPLE_COLLECTIONS) {
    const existing = new Set((state[k] || []).map((it) => it.id));
    changes[k] = (state[k] || []).concat((sample[k] || []).filter((it) => !existing.has(it.id)));
  }
  try {
    await confirmStateSave(changes);
  } catch (error) {
    showToast(`保存失败：${error.message}`);
    return;
  }
  render();
  window.dispatchEvent(new CustomEvent("paper-reading-data-changed"));
  showToast("已载入示例，随时可清除");
}

function render() {
  renderHero();
  renderSampleBanner();
  renderSummary();
  renderAuthPanels();
  if (searchQuery) {
    globalSearch(searchQuery);
  } else {
    renderBooks();
  }
  renderTimeline();
  renderQuotes();
  renderModelLogs();
  renderConnections();
  renderBookSelect(els.sessionBookSelect);
  renderBookSelect(els.quoteBookSelect);
  renderOcrStatus();
  syncOpenQuoteFormFromState();
  renderImagePreview();
  renderBookImagePreview();
}

function closeDialog(dialog) {
  dialog?.close();
}

function openDialog(dialog, actionText) {
  if (!requireAuth(actionText)) return;
  dialog?.showModal();
}

function activateTab(tabName) {
  els.mobileTabs.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabName);
  });
  document.querySelectorAll(".layout [data-tab-section]").forEach((section) => {
    section.classList.toggle("tab-active", section.dataset.tabSection === tabName);
  });
  renderSampleBanner(); // 切 tab 后按当前 tab(尤其 chat)更新横幅可见性
  if (tabName === "chat" && typeof window.populateChatBookSelect === "function") {
    window.populateChatBookSelect();
    // Scroll to latest message after panel becomes visible
    requestAnimationFrame(() => {
      const msgs = document.querySelector("#chatMessages");
      if (msgs) msgs.scrollTop = msgs.scrollHeight;
    });
  }
  if (tabName === "me") {
    renderSummary();
    loadReadingInsights();
  }
}

async function loginSuccess(payload) {
  setAuthToken(payload.token);
  currentUser = payload.user || null;
  // 登录响应已内联返回整个 state，拿到即可立刻渲染进入 App。
  state = normalizeStateShape(payload.state);
  render();
  dispatchUserChange();
  closeMeDrawer();
  // 模型日志仅供「我的 → 调试日志」面板，与登录无关且要多一次隧道往返，
  // 后台异步加载，绝不阻塞「登录中…」的解除（否则登录要白等一次日志请求）。
  loadRemoteLogs().catch(() => {});
}

async function handleRegister(formData) {
  const username = String(formData.get("username")).trim();
  const password = String(formData.get("password")).trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const termsAccepted = formData.get("termsAccepted") === "on";
  if (username.length < 2) {
    showToast("用户名至少 2 位");
    return;
  }
  if (password.length < 4) {
    showToast("密码至少 4 位");
    return;
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast("邮箱格式不正确");
    return;
  }
  if (!termsAccepted) {
    showToast("请先阅读并同意《用户协议》和《隐私政策》");
    return;
  }
  try {
    const payload = await apiFetch(
      "/api/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, email, termsAccepted }),
      },
      false
    );
    els.registerForm.reset();
    await loginSuccess(payload);
    showToast("注册成功，已自动登录");
  } catch (error) {
    showToast(error.message);
  }
}

async function handleForgotPassword(formData) {
  const identifier = String(formData.get("identifier") || "").trim();
  if (!identifier) {
    showToast("请输入邮箱或用户名");
    return;
  }
  try {
    const result = await apiFetch(
      "/api/password/reset-request",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      },
      false
    );
    els.forgotPasswordForm.reset();
    els.forgotPasswordDialog.close();
    showToast(result?.message || "如果该账号存在，重置邮件已发送");
  } catch (error) {
    showToast(error.message);
  }
}

async function handlePasswordReset(formData) {
  const token = String(formData.get("token") || "").trim();
  const password = String(formData.get("password") || "").trim();
  if (!token) {
    showToast("缺少重置 token");
    return;
  }
  if (password.length < 4) {
    showToast("密码至少 4 位");
    return;
  }
  try {
    const result = await apiFetch(
      "/api/password/reset",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      },
      false
    );
    els.resetPasswordForm.reset();
    els.resetPasswordDialog.close();
    // Clear hash so refresh doesn't re-open the dialog
    if (typeof location !== "undefined" && location.hash.startsWith("#reset-password=")) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    showToast(result?.message || "密码已更新，请重新登录");
  } catch (error) {
    showToast(error.message);
  }
}

function maybeOpenResetPasswordDialog() {
  if (typeof location === "undefined") return;
  const m = location.hash.match(/^#reset-password=([\w\-_.]+)$/);
  if (!m) return;
  if (!els.resetPasswordDialog) return;
  els.resetPasswordToken.value = m[1];
  els.resetPasswordDialog.showModal();
}

function switchAuthTab(tabName) {
  // tabName: "login" or "register"
  document.querySelectorAll(".auth-tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.authTab === tabName);
  });
  const targetId = `authTab${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`;
  document.querySelectorAll(".auth-form-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === targetId);
  });
}

function maybeHandleSignupIntent() {
  // Landing deep-links: /app#signup → open auth drawer on register tab;
  // /app#login → open auth drawer on login tab. Either way the user lands
  // on the form they expected instead of the empty book list.
  if (typeof location === "undefined") return;
  let targetTab = null;
  if (location.hash === "#signup") targetTab = "register";
  else if (location.hash === "#login") targetTab = "login";
  if (!targetTab) return;
  if (currentUser) return;  // already signed in — no point
  openMeDrawer();
  switchAuthTab(targetTab);
  if (typeof history !== "undefined") {
    history.replaceState(null, "", location.pathname + location.search);
  }
}

function maybeShowPlusReturnToast() {
  if (typeof location === "undefined") return;
  if (location.hash.startsWith("#plus-success")) {
    showToast?.("订阅生效中，刷新片刻即可看到 Plus 标识 ✨");
    if (typeof history !== "undefined") {
      history.replaceState(null, "", location.pathname + location.search);
    }
  } else if (location.hash === "#plus-canceled") {
    showToast?.("已取消支付，欢迎随时回来 ✨");
    if (typeof history !== "undefined") {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }
}

async function handleLogin(formData) {
  const username = String(formData.get("username")).trim();
  const password = String(formData.get("password")).trim();
  try {
    const payload = await apiFetch(
      "/api/login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      },
      false
    );
    els.loginForm.reset();
    await loginSuccess(payload);
    showToast("登录成功");
  } catch (error) {
    showToast(error.message);
  }
}

async function logout() {
  try {
    if (authToken) {
      await apiFetch("/api/logout", { method: "POST" }, true);
    }
  } catch {}
  setAuthToken("");
  currentUser = null;
  state = normalizeStateShape(initialState);
  remoteLogs = [];
  render();
  dispatchUserChange();
  activateTab("me");
  loadDemoPreview(); // 退出后回到示例预览，与新访客一致
}

function logoutAllDevices() {
  if (!authToken) return;
  showConfirmDialog({
    message: "退出所有设备后需要重新登录所有客户端。确定继续吗？",
    confirmLabel: "全部退出",
    onConfirm: async () => {
      try {
        const result = await apiFetch("/api/logout-all", { method: "POST" }, true);
        showToast(`已撤销 ${result?.revoked ?? 0} 个会话`);
      } catch (error) {
        showToast(error.message);
        return;
      }
      setAuthToken("");
      currentUser = null;
      state = normalizeStateShape(initialState);
      remoteLogs = [];
      render();
      dispatchUserChange();
      activateTab("me");
    },
  });
}

async function uploadImageIfNeeded() {
  const dataUrl = quoteImageDataUrl(pendingQuoteImage);
  if (!pendingQuoteImage || !dataUrl) return "";
  const payload = await apiFetch(
    "/api/upload-image",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dataUrl,
        filename: pendingQuoteImage.name,
      }),
    },
    true
  );
  return payload.url || "";
}

async function uploadQuoteImage(image) {
  if (!image) return "";
  if (image.savedUrl && !quoteImageDataUrl(image) && !image.compressionPromise) return image.savedUrl;
  let dataUrl = quoteImageDataUrl(image);
  if (!dataUrl && image.compressionPromise) {
    dataUrl = await image.compressionPromise;
  }
  if (!dataUrl) return "";
  const payload = await apiFetch(
    "/api/upload-image",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dataUrl,
        filename: image.name,
      }),
    },
    true
  );
  return payload.url || "";
}

async function uploadBookCoverImage(image) {
  if (!image) return "";
  let dataUrl = image.dataUrl || "";
  if (!dataUrl && image.compressionPromise) {
    dataUrl = await image.compressionPromise;
  }
  if (!dataUrl) return "";
  const payload = await apiFetch(
    "/api/upload-image",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dataUrl,
        filename: image.name,
      }),
    },
    true
  );
  return payload.url || "";
}

async function uploadBookImageIfNeeded() {
  return uploadBookCoverImage(pendingBookImage);
}

// 物理行在面板中独立编辑；回写正文时只保留段落换行，跨页未完句仍可衔接。
function rebuildQuoteContentFromOcrPanel(sel, continuousBoundary = null) {
  const sections = new Map();
  Array.from(sel.querySelectorAll(".ocr-line-selector__input")).forEach((el) => {
    const value = el.value.trim();
    if (!value) return;
    const section = el.closest?.(".ocr-line-selector__row")?.dataset?.section || "0";
    if (!sections.has(section)) sections.set(section, []);
    sections.get(section).push(value);
  });
  if (els.quoteContent) {
    let content = "";
    let previousSection = null;
    for (const [section, parts] of sections) {
      const continues = continuousBoundary?.from === previousSection && continuousBoundary?.to === section;
      if (previousSection !== null && !continues) content += "\n\n";
      content += parts.join("");
      previousSection = section;
    }
    els.quoteContent.value = content;
  }
}

// 让 OCR 行的 textarea 随内容高度自适应：先归零再按 scrollHeight 撑开。
function autoGrowOcrInput(el) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

function renderOcrLineSelector(text, secondPageText = "") {
  const sel = els.ocrLineSelector;
  if (!sel) return;
  let lastDeletedLine = null;
  let section = 0;
  const lines = [];
  const appendPage = (pageText) => {
    const page = String(pageText || "").trim();
    if (!page) return;
    if (lines.length) section += 1;
    for (const rawLine of page.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (line) lines.push({ line, section });
      else section += 1;
    }
  };
  appendPage(text);
  const firstPageLineCount = lines.length;
  appendPage(secondPageText);
  const hasPageBoundary = firstPageLineCount > 0 && firstPageLineCount < lines.length;
  const continuousBoundary = hasPageBoundary && !endsWithSentencePunctuation(text)
    ? { from: String(lines[firstPageLineCount - 1].section), to: String(lines[firstPageLineCount].section) }
    : null;
  if (lines.length < 2) {
    hideOcrLineSelector();
    return;
  }
  const rebuildContent = () => rebuildQuoteContentFromOcrPanel(sel, continuousBoundary);
  const reviewHint = hasPageBoundary ? "两页分别编辑，可修改或删除" : "可继续编辑或删除";
  sel.hidden = false;
  const header = `<div class="ocr-line-selector__header"><p class="ocr-line-selector__hint">已识别 ${lines.length} 行（${reviewHint}）：</p><button type="button" class="ocr-line-selector__undo" hidden>撤销删除</button></div>`;
  const items = lines
    .map(
      ({ line, section: sectionId }, i) =>
        `${i > 0 && sectionId !== lines[i - 1].section ? '<div class="ocr-line-selector__section-divider" aria-hidden="true"></div>' : ""}<div class="ocr-line-selector__row" data-line-idx="${i}" data-section="${sectionId}"><textarea class="ocr-line-selector__input" rows="1" aria-label="第 ${i + 1} 行内容">${escapeHtml(line)}</textarea><button type="button" class="ocr-line-selector__del" aria-label="删除此行">✕</button></div>`
    )
    .join("");
  sel.innerHTML = header + items;
  // textarea 单行起步，按内容撑高——长行不再被裁，整句可见可编辑。
  sel.querySelectorAll(".ocr-line-selector__input").forEach(autoGrowOcrInput);
  // 初始回写就去掉 OCR 物理换行，同时保留需要的段落空行。
  rebuildContent();
  // 行内编辑：任意一行改动即实时同步正文，并随内容增减重新撑高。
  sel.oninput = (e) => {
    if (!e.target?.classList?.contains?.("ocr-line-selector__input")) return;
    autoGrowOcrInput(e.target);
    rebuildContent();
  };
  sel.onclick = (e) => {
    const undoTarget = e.target.closest(".ocr-line-selector__undo");
    if (undoTarget && lastDeletedLine) {
      const rows = Array.from(sel.querySelectorAll(".ocr-line-selector__row"));
      // Restore before the original next element, which can be a page divider.
      const nextElement = lastDeletedLine.nextElement ?? rows[lastDeletedLine.index];
      if (nextElement) nextElement.before(lastDeletedLine.row);
      else sel.appendChild(lastDeletedLine.row);
      lastDeletedLine = null;
      undoTarget.hidden = true;
      rebuildContent();
      const hint = sel.querySelector(".ocr-line-selector__hint");
      if (hint) hint.textContent = `已保留 ${sel.querySelectorAll(".ocr-line-selector__row").length} 行（${reviewHint}）：`;
      return;
    }
    const btn = e.target.closest(".ocr-line-selector__del");
    if (!btn) return;
    const row = btn.closest(".ocr-line-selector__row");
    if (row) {
      lastDeletedLine = {
        row,
        nextElement: row.nextElementSibling,
        index: Array.from(sel.querySelectorAll(".ocr-line-selector__row")).indexOf(row),
      };
      row.remove();
    }
    rebuildContent();
    const remaining = sel.querySelectorAll(".ocr-line-selector__row").length;
    const hint = sel.querySelector(".ocr-line-selector__hint");
    if (hint) hint.textContent = `已保留 ${remaining} 行（${reviewHint}）：`;
    const undoButton = sel.querySelector(".ocr-line-selector__undo");
    if (undoButton) undoButton.hidden = !lastDeletedLine;
  };
}

// 摘抄对话框未保存就关闭时，丢弃 OCR 临时创建但未确认的卡片（issue: 拍照→识别→取消
// 后卡片仍残留）。state.quotes 的移除是同步的；syncState 异步落库后刷新视图。
function discardProvisionalOcrQuote() {
  const orphan = ocrProvisionalQuoteId;
  ocrProvisionalQuoteId = "";
  if (!orphan || !state.quotes.some((q) => q.id === orphan)) return;
  const quotes = state.quotes.filter((q) => q.id !== orphan);
  const connections = (state.connections || []).filter(
    (c) => c.sourceId !== orphan && c.targetId !== orphan
  );
  confirmStateSave({ quotes, connections })
    .then(() => { renderHero(); renderSummary(); renderQuotes(); })
    .catch(() => showToast("未能移除临时识别卡片，可在摘抄页重试删除"));
}

// 新增摘抄对话框里已有实质内容（照片 / OCR 卡 / 手填字段）时，取消或 Esc 会丢掉全部工作。
// 关闭前先弹 quoteDiscardDialog 问一句：保存卡片 / 继续编辑 / 放弃。空表单保持一键取消。
// 仅编辑已有卡片（quoteDialogIsNew=false）不拦——卡片本身还在，丢的只是本次改动。
function quoteDraftHasContent() {
  if (ocrProvisionalQuoteId) return true;
  const hasPhoto = (p) => !!(p && (p.objectUrl || p.dataUrl || p.savedUrl || p.compressionPromise));
  if (hasPhoto(pendingQuoteImage) || hasPhoto(pendingQuoteImage2)) return true;
  const fieldValue = (name) =>
    String(els.quoteForm?.querySelector?.(`[name="${name}"]`)?.value || "").trim();
  return !!(fieldValue("page") || fieldValue("reflection") || fieldValue("tags") ||
    String(els.quoteContent?.value || "").trim());
}

// 取消按钮与 Esc 的统一关闭入口：有内容先确认，确认后仍走 els.quoteDialog.close()，
// 由既有 close 监听 discardProvisionalOcrQuote 负责清理 OCR 临时卡（本函数不重复删除）。
function requestCloseQuoteDialog() {
  if (els.quoteDialog?.dataset?.saving === "true") return;
  if (quoteDialogIsNew && quoteDraftHasContent()) {
    showQuoteDiscardDialog();
    return;
  }
  els.quoteDialog.close();
}

function showQuoteDiscardDialog() {
  els.quoteDiscardDialog.showModal();
  const onSave = () => {
    cleanup();
    els.quoteDiscardDialog.close();
    // 走正常表单提交：缺书等校验失败会 toast「先选择一本书」并留在编辑，内容不丢。
    els.quoteForm?.requestSubmit?.();
  };
  const onContinue = () => {
    cleanup();
    els.quoteDiscardDialog.close();
  };
  const onExit = () => {
    cleanup();
    els.quoteDiscardDialog.close();
    els.quoteDialog.close();
  };
  function cleanup() {
    els.quoteDiscardSaveBtn.removeEventListener("click", onSave);
    els.quoteDiscardContinueBtn.removeEventListener("click", onContinue);
    els.quoteDiscardExitBtn.removeEventListener("click", onExit);
    els.quoteDiscardDialog.removeEventListener("cancel", cleanup);
  }
  // 在本确认框上按 Esc（原生 cancel）= 「不退了，继续编辑」：解除监听并关掉确认框，
  // quoteDialog 保持打开。下一次弹框会重新绑定。
  els.quoteDiscardDialog.addEventListener("cancel", cleanup, { once: true });
  els.quoteDiscardSaveBtn.addEventListener("click", onSave, { once: true });
  els.quoteDiscardContinueBtn.addEventListener("click", onContinue, { once: true });
  els.quoteDiscardExitBtn.addEventListener("click", onExit, { once: true });
}

function hideOcrLineSelector() {
  if (!els.ocrLineSelector) return;
  els.ocrLineSelector.hidden = true;
  els.ocrLineSelector.innerHTML = "";
  els.ocrLineSelector.onclick = null;
  els.ocrLineSelector.oninput = null;
}

function resetQuoteDraft() {
  setSecondPageOcrRetry(null);
  if (pendingQuoteImage?.objectUrl) URL.revokeObjectURL(pendingQuoteImage.objectUrl);
  pendingQuoteImage = null;
  if (pendingQuoteImage2?.objectUrl) URL.revokeObjectURL(pendingQuoteImage2.objectUrl);
  pendingQuoteImage2 = null;
  els.quoteForm.reset();
  delete els.quoteForm.dataset.ocrBaseContent;
  delete els.quoteForm.dataset.ocrQuoteId;
  document.querySelector("#quoteBookCombobox")?._comboboxReset?.();
  renderImagePreview();
  renderQuoteTagPicker([]);
  hideOcrLineSelector();
}

function resetBookDraft() {
  if (pendingBookImage?.objectUrl) URL.revokeObjectURL(pendingBookImage.objectUrl);
  pendingBookImage = null;
  els.bookForm.reset();
  renderBookImagePreview();
  if (els.bookImageStatus) {
    els.bookImageStatus.textContent = "可选。上传后将作为书籍封面显示。";
  }
}

async function generateBookReview(bookId, textarea) {
  if (!textarea || !bookId) return;
  const btn = textarea.closest("label")?.querySelector("[data-generate-review]");
  const originalText = btn?.textContent;
  if (btn) { btn.disabled = true; btn.textContent = "生成中…"; }
  try {
    const data = await apiFetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        context: { type: "book", bookId },
        bookId,
        message: `请根据你的阅读记录和摘抄，为这本书写一段简短的读后感（100-${BOOK_REVIEW_TARGET_CHARS}字），包含你对这本书的个人感受和评价。`,
      }),
    });
    const reply = (data?.reply || "").trim();
    if (reply) {
      textarea.value = reply;
      pendingAiReview = { bookId, text: reply };
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
      showToast("AI 未能生成读后感，请手动填写");
    }
  } catch (err) {
    showToast("生成失败：" + (err?.message || "网络错误"));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = originalText || "✨ AI 起草"; }
  }
}

// 保存读后感时判定来源（OPT-101）：本次「✨ AI 起草」出来的原文一字未改 → AI 来源；
// 用户改过一个字就当作自己写的；正文没动过则沿用书上已有的标记（重开对话框只改页码
// 后保存，不该把 AI 标记洗掉）。清空读后感自然回到无标记。
function isAiAuthoredReview(book, nextReview) {
  if (!nextReview) return false;
  if (pendingAiReview && pendingAiReview.bookId === book.id && pendingAiReview.text === nextReview) return true;
  return nextReview === (book.review || "").trim() && Boolean(book.reviewIsAi);
}

async function addBook(formData) {
  if (!requireAuth("新增书籍")) return;

  const title = normalizeBookTitle(formData.get("title"));
  const author = String(formData.get("author")).trim();
  if (findDuplicateBook(title, author)) {
    showToast("书单里已存在这本书");
    return;
  }

  const totalPages = Number(formData.get("totalPages")) || 0;
  const currentPage = Number(formData.get("currentPage")) || 0;
  if (totalPages && currentPage > totalPages) {
    showToast("当前页码不能大于总页数");
    return;
  }

  const version = stateVersion;
  try {
    const coverImageUrl = await uploadBookImageIfNeeded();
    const book = {
      id: createId("book"),
      title,
      author,
      totalPages,
      currentPage,
      status: String(formData.get("status")),
      tags: normalizeTags(formData.get("tags")),
      notes: String(formData.get("notes")).trim(),
      review: String(formData.get("review") || "").trim(),
      reviewIsAi: false, // 新增书的表单没有「AI 起草」按钮，这里的读后感一定是手写的
      rating: Number(formData.get("rating")) || 0,
      coverImageUrl,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      startedAt: null,
      finishedAt: null,
      lastReadAt: null,
    };
    await confirmStateSave({ books: [book, ...state.books] }, { version });
    closeDialog(els.bookDialog);
    resetBookDraft();
    render();
    showToast("书籍已保存");
  } catch (error) {
    showToast(error.message);
  }
}

// OPT-122: startedAt 追踪「最早一次阅读」。首次写入要设，补录/改到比现有更早的历史日期时
// 也要往前更新（此前 `!book.startedAt` 只允许首次写入，补录早于现有 startedAt 的历史 session
// 无法更新开始日期——OPT-105 豆瓣导入后补录历史阅读记录时尤其常见）。
// bug-346 守卫保留：绝不把开始日期设到已知读完日期之后（如导入为「已读完」、finishedAt 更早的书）。
// 只会把 startedAt 往更早拉、从不往后推，故新增/编辑两条路径共用、幂等安全。
function maybeBackdateStartedAt(book, date) {
  if (book.finishedAt && date > book.finishedAt) return;
  if (!book.startedAt || date < book.startedAt) book.startedAt = date;
}

// OPT-123 / OPT-128: currentPage 是「读到第几页」的派生量——该书全部 sessions 里 endPage 的最大值。
// addSession 新增分支只往上推（新记录=读了更多）是对的，但删除记录（OPT-123）或把 endPage 改小
// （OPT-128）后，旧的 Math.max 结果会驻留成过期高值，反噬 OPT-095「起始页预填 currentPage」——
// 预填源是脏值就等于功能打折。这里从 sessions 统一重算，无记录则归 0（起始页预填随之留空）。
function recomputeCurrentPage(bookId, source = state) {
  const book = source.books.find((b) => b.id === bookId);
  if (!book) return;
  book.currentPage = source.sessions
    .filter((s) => s.bookId === bookId)
    .reduce((max, s) => Math.max(max, Number(s.endPage) || 0), 0);
}

async function addSession(formData) {
  if (!requireAuth("记录阅读")) return;

  const existingId = String(formData.get("id") || "").trim();
  const bookId = String(formData.get("bookId"));
  const startPage = Number(formData.get("startPage"));
  const endPage = Number(formData.get("endPage"));
  const minutes = Number(formData.get("minutes"));
  const dateValue = String(formData.get("date"));
  const date = dateValue ? new Date(`${dateValue}T12:00:00`).toISOString() : new Date().toISOString();
  const currentBook = state.books.find((item) => item.id === bookId);

  if (!currentBook) {
    showToast("先选择一本书");
    return;
  }
  if (endPage < startPage) {
    showToast("结束页不能小于开始页");
    return;
  }
  if (minutes <= 0) {
    showToast("阅读分钟必须大于 0");
    return;
  }
  if (currentBook.totalPages && endPage > currentBook.totalPages) {
    showToast("结束页不能超过总页数");
    return;
  }
  if (dateValue && dateValue > todayLocalDateInput()) {
    showToast("日期不能晚于今天");
    return;
  }

  const note = String(formData.get("note")).trim();

  const book = { ...currentBook };
  const draft = { books: state.books.map((item) => item.id === bookId ? book : item), sessions: [...state.sessions] };
  let sessionId = existingId;

  if (existingId) {
    const idx = draft.sessions.findIndex((s) => s.id === existingId);
    if (idx < 0) { showToast("找不到该记录"); return; }
    draft.sessions[idx] = {
      ...draft.sessions[idx],
      bookId, startPage, endPage,
      // OPT-094: startPage..endPage is inclusive (start===end reads 1 page), so +1.
      pagesRead: endPage - startPage + 1,
      minutes, note, date,
    };
    // OPT-128: 编辑不能只往高推——用户把 endPage 改小是在纠错，Math.max 会驻留旧值，
    // 反噬起始页预填。从全部 sessions（已含本次改动）重算，让 currentPage 跟着回落。
    recomputeCurrentPage(bookId, draft);
    book.lastReadAt = date;
    book.updatedAt = new Date().toISOString();
    maybeBackdateStartedAt(book, date);
    if (book.totalPages && endPage >= book.totalPages) {
      book.status = "finished";
      if (!book.finishedAt) book.finishedAt = date;
    } else if (book.status !== "finished") {
      book.status = "reading";
    }
  } else {
    sessionId = createId("session");
    draft.sessions.unshift({
      id: sessionId,
      bookId, startPage, endPage,
      // OPT-094: inclusive page span (see edit branch above), so +1.
      pagesRead: endPage - startPage + 1,
      minutes, note, date,
      createdAt: new Date().toISOString(),
    });
    book.currentPage = Math.max(book.currentPage || 0, endPage);
    book.lastReadAt = date;
    book.updatedAt = new Date().toISOString();
    maybeBackdateStartedAt(book, date);
    if (book.totalPages && endPage >= book.totalPages) {
      book.status = "finished";
      if (!book.finishedAt) book.finishedAt = date;
    } else if (book.status !== "finished") {
      book.status = "reading";
    }
  }

  try {
    await confirmStateSave(draft);
    closeDialog(els.sessionDialog);
    els.sessionForm.reset();
    render();
    showSavedSession(bookId, sessionId);
    showToast(existingId ? "阅读记录已更新" : "阅读会话已记录");
  } catch (error) {
    showToast(error.message);
  }
}

function deleteBook(bookId) {
  if (!requireAuth("删除书籍")) return;
  const book = state.books.find((item) => item.id === bookId);
  if (!book) return;

  // Show custom confirmation dialog instead of native window.confirm
  const sessionCount = getBookSessions(bookId).length;
  const quoteCount = getQuoteCount(bookId);
  const connectionCount = getBookConnections(bookId).length;
  els.deleteBookMessage.textContent = `删除《${book.title}》将同时删除 ${sessionCount} 条阅读记录、${quoteCount} 条摘抄 / 笔记和 ${connectionCount} 条关联。`;
  els.deleteBookDialog.showModal();

  // Use one-shot listeners to avoid stacking up handlers
  const onConfirm = async () => {
    cleanup();
    els.deleteBookDialog.close();

    const draft = {
      books: state.books,
      sessions: state.sessions,
      quotes: state.quotes,
      connections: state.connections,
      chatHistories: { ...state.chatHistories },
      chatContexts: { ...state.chatContexts },
    };
    const deletedQuoteIds = new Set(draft.quotes.filter((q) => q.bookId === bookId).map((q) => q.id));
    draft.books = draft.books.filter((item) => item.id !== bookId);
    draft.sessions = draft.sessions.filter((item) => item.bookId !== bookId);
    draft.quotes = draft.quotes.filter((item) => item.bookId !== bookId);
    if (draft.chatHistories && typeof draft.chatHistories === "object") {
      delete draft.chatHistories[bookId];
      delete draft.chatHistories[`book:${bookId}`];
    }
    if (draft.chatContexts && typeof draft.chatContexts === "object") {
      delete draft.chatContexts[bookId];
      delete draft.chatContexts[`book:${bookId}`];
      Object.entries(draft.chatContexts).forEach(([key, context]) => {
        if (context?.bookId === bookId) {
          delete draft.chatContexts[key];
          delete draft.chatHistories[key];
        }
      });
    }
    draft.connections = (draft.connections || []).filter((c) =>
      c.sourceId !== bookId && c.targetId !== bookId &&
      !deletedQuoteIds.has(c.sourceId) && !deletedQuoteIds.has(c.targetId)
    );
    try {
      await confirmStateSave(draft);
      render();
      showToast("书籍已删除");
    } catch (error) {
      showToast(error.message);
    }
  };

  const onCancel = () => {
    cleanup();
    els.deleteBookDialog.close();
  };

  function cleanup() {
    els.deleteBookConfirmBtn.removeEventListener("click", onConfirm);
    els.deleteBookCancelBtn.removeEventListener("click", onCancel);
    els.deleteBookDialog.removeEventListener("cancel", cleanup);
  }

  els.deleteBookConfirmBtn.addEventListener("click", onConfirm, { once: true });
  els.deleteBookCancelBtn.addEventListener("click", onCancel, { once: true });
  els.deleteBookDialog.addEventListener("cancel", cleanup, { once: true });
}

function editSession(sessionId) {
  if (!requireAuth("编辑记录")) return;
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session) return;
  document.getElementById("sessionId").value = session.id;
  els.sessionForm.querySelector('[name="bookId"]').value = session.bookId;
  document.querySelector("#sessionBookCombobox")?._comboboxSetValue?.(session.bookId);
  els.sessionForm.querySelector('[name="startPage"]').value = session.startPage;
  els.sessionForm.querySelector('[name="endPage"]').value = session.endPage;
  els.sessionForm.querySelector('[name="minutes"]').value = session.minutes;
  els.sessionForm.querySelector('[name="note"]').value = session.note || "";
  const dateStr = isoToDateInput(session.date);
  els.sessionForm.querySelector('[name="date"]').value = dateStr;
  els.sessionDialog.showModal();
  requestAnimationFrame(() => document.querySelector('#sessionDialog [name="startPage"]')?.focus?.());
}

function openQuoteDetail(quoteId) {
  const quote = state.quotes.find((q) => q.id === quoteId);
  if (!quote) return;
  const book = state.books.find((b) => b.id === quote.bookId);

  document.getElementById("quoteDetailBook").textContent =
    book ? `${formatBookTitle(book.title)} · ${book.author || ""}`.trim().replace(/·\s*$/, "") : "未知书籍";
  const ocrStatus = String(quote.ocrStatus || "").trim();
  const ocrText = ocrStatus ? ` · ${ocrStatusMap[ocrStatus] || ocrStatus}` : "";
  document.getElementById("quoteDetailMeta").textContent =
    `${quoteKindMap[quote.kind] || "摘抄"} · 第 ${quote.page || "-"} 页 · ${formatDate(quote.createdAt)}${ocrText}`;

  const imgWrap = document.getElementById("quoteDetailImage");
  const img = document.getElementById("quoteDetailImg");
  if (quote.imageUrl) {
    // OPT-071: URL 失效（隧道域名变化/图片被删）时别把浏览器破图图标塞进详情弹窗，
    // 直接把图片区整块收起，弹窗退回纯文字视图。
    img.onerror = () => { imgWrap.classList.add("is-hidden"); };
    img.src = resolveImageUrl(quote.imageUrl);
    imgWrap.classList.remove("is-hidden");
  } else {
    img.onerror = null;
    imgWrap.classList.add("is-hidden");
    img.removeAttribute("src");
  }

  document.getElementById("quoteDetailContent").textContent =
    quote.content || quote.ocrText ||
    (ocrStatus === "pending" && isStalePendingOcr(quote)
      ? "识别任务可能已中断，请编辑后重新点击识别。"
      : ocrStatus === "pending"
      ? "图片文字识别中，稍后回来继续编辑。"
      : (ocrStatus === "failed" ? (quote.ocrError || "识别失败，可重新编辑或重试。") : ""));

  const reflEl = document.getElementById("quoteDetailReflection");
  if (quote.reflection) {
    reflEl.textContent = quote.reflection;
    reflEl.classList.remove("is-hidden");
  } else {
    reflEl.classList.add("is-hidden");
  }

  const tagsEl = document.getElementById("quoteDetailTags");
  tagsEl.textContent = quote.tags?.length ? quote.tags.join(" / ") : "";

  document.getElementById("quoteDetailEditBtn").onclick = () => {
    document.getElementById("quoteDetailDialog").close();
    editQuote(quoteId);
  };

  const chatCount = getQuoteChatCount(quoteId);
  if (els.quoteDetailChatBtn) {
    els.quoteDetailChatBtn.textContent = chatCount > 0 ? `继续探讨（${chatCount} 条）` : "去聊";
  }

  const quoteDetailDlg = document.getElementById("quoteDetailDialog");
  quoteDetailDlg.dataset.openQuoteId = quoteId;

  const connsForQuote = (state.connections || []).filter((c) => c.sourceId === quoteId || c.targetId === quoteId);
  const connWrap = document.getElementById("quoteDetailConnectionsWrap");
  const connList = document.getElementById("quoteDetailConnections");
  if (connsForQuote.length && connWrap && connList) {
    connList.innerHTML = connsForQuote.map((c) => {
      const otherId = c.sourceId === quoteId ? c.targetId : c.sourceId;
      const otherType = c.sourceId === quoteId ? c.targetType : c.sourceType;
      const other = resolveConnectionSide(otherType, otherId);
      return `<div class="conn-mini-card conn-mini-nav" data-nav-type="${escapeHtml(otherType)}" data-nav-id="${escapeHtml(otherId)}">
        <div class="conn-mini-header">
          <span class="conn-mini-kind" data-kind="${escapeHtml(c.kind)}">${escapeHtml(c.kind)}</span>
        </div>
        <div class="conn-mini-text">↔ ${escapeHtml(other.label)}</div>
        ${other.sub ? `<div class="connection-side-sub">${escapeHtml(other.sub)}</div>` : ""}
        ${c.thought ? `<div class="conn-mini-thought">${escapeHtml(c.thought)}</div>` : ""}
      </div>`;
    }).join("");
    connWrap.classList.remove("is-hidden");
  } else if (connWrap) {
    connWrap.classList.add("is-hidden");
  }

  quoteDetailDlg.showModal();
}

function goToQuoteChat(quoteId) {
  if (!requireAuth("使用探讨功能")) return;
  const quote = state.quotes.find((q) => q.id === quoteId);
  if (!quote) return;
  document.getElementById("quoteDetailDialog")?.close();
  activateTab("chat");
  window.paperReadingApp?.switchChatToQuote?.(quote.bookId, quote.id);
}

// ===== OPT-087 分享图（摘抄卡 / 思想碰撞卡 / 书卡）=====
// 品牌参照物料（~/Downloads/又买了一本书-分享物料/）：米白底 + 品牌绿 + 衬线大字 +
// 底部 slogan/二维码。三版式共用 header/footer/divider/tags 助手。纯 Canvas，零依赖、离线可用。
const SHARE_CARD = {
  W: 1080, PAD: 84,
  bg: "#f5f0e8", ink: "#3d4a3f", inkSoft: "#5a6a5d", inkMuted: "#8a948a",
  accent: "#c9a85a", pillBg: "#e7ecdf",
  // ink 派生的三档淡色（分隔线 / 胶囊底与装饰圆 / 大引号），随主题切换避免深色模式下画成不可见的深色线条
  hair: "rgba(61,74,63,0.15)", tint: "rgba(61,74,63,0.06)", tintStrong: "rgba(61,74,63,0.20)",
  brand: "又买了一本书",
  serif: '"Songti SC", "STSong", "SimSun", "Noto Serif CJK SC", serif',
  sans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif',
};

// 深色模式分享卡调色板：与 SHARE_CARD 对称，仅覆盖颜色字段（尺寸/字体沿用），
// ink 派生淡色改用暖白 rgba，保证深底上分隔线/装饰圆/大引号仍可见。
const SHARE_CARD_DARK = {
  ...SHARE_CARD,
  bg: "#1c1a17", ink: "#e8e0d0", inkSoft: "#c4bcaa", inkMuted: "#8f887a",
  accent: "#d8b968", pillBg: "#2b3228",
  hair: "rgba(232,224,208,0.15)", tint: "rgba(232,224,208,0.06)", tintStrong: "rgba(232,224,208,0.20)",
};

// 出图时按系统深色偏好挑调色板；matchMedia 在测试沙箱可能缺失，缺失即回落亮色。
function activeShareCard() {
  const dark = typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return dark ? SHARE_CARD_DARK : SHARE_CARD;
}

function loadImageForShare(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null); // 资源缺失时降级，不阻断出图
    img.src = src;
  });
}

// 中文排版避头尾（禁则处理）：
// 行首禁则——这些标点不能出现在行首，出现则「悬挂」到上一行末尾（宽容超出，落在页边距内）。
const KINSOKU_NO_START = "，。、；：？！）］｝〉》」』】…—·、％‰℃”’》。，！？：；";
// 行尾禁则——这些开引号/开括号不能出现在行尾，出现则连同下一字符换到下一行。
const KINSOKU_NO_END = "（［｛〈《「『【“‘《(";

// 按最大宽度把 text 折成多行（CJK 无空格，逐字测量），并做避头尾。
function wrapCanvasText(ctx, text, maxWidth) {
  const lines = [];
  let line = "";
  for (const ch of String(text || "")) {
    if (ch === "\n") { lines.push(line); line = ""; continue; }
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      if (KINSOKU_NO_START.includes(ch)) {
        line = test; // 行首禁则：标点悬挂在当前行末尾，不另起一行
      } else {
        // 行尾禁则：若当前行末是开引号/括号，把它一起带到下一行
        let carried = "";
        if (KINSOKU_NO_END.includes(line[line.length - 1])) {
          carried = line[line.length - 1];
          line = line.slice(0, -1);
        }
        lines.push(line);
        line = carried + ch;
      }
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

// 分享图是海报不是文档：超长正文截断到 max 字并加省略号，避免生成一张要滚动半天的巨图。
function truncateForShare(text, max) {
  const s = String(text || "").trim();
  return s.length > max ? s.slice(0, max).replace(/\s+$/, "") + "…" : s;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// 三版式共用：加载品牌资源、建 canvas + 铺底、画 header。
async function loadShareAssets() {
  const [qr, logo] = await Promise.all([
    loadImageForShare("/assets/brand/qr-readjot.png"),
    loadImageForShare("/assets/brand/logo-b-stack.svg"),
  ]);
  return { qr, logo };
}

function newShareCanvas(C, height) {
  const canvas = document.createElement("canvas");
  canvas.width = C.W;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, C.W, height);
  return { canvas, ctx };
}

function drawShareHeader(ctx, C, logo) {
  const y = C.PAD;
  if (logo) {
    ctx.drawImage(logo, C.PAD, y, 64, 64);
  } else {
    ctx.fillStyle = C.ink;
    roundRectPath(ctx, C.PAD, y, 64, 64, 14);
    ctx.fill();
  }
  ctx.fillStyle = C.ink;
  ctx.font = `600 40px ${C.sans}`;
  ctx.fillText(C.brand, C.PAD + 84, y + 44);
  return y + 64; // header 底部 y
}

function drawShareDivider(ctx, C, y) {
  ctx.strokeStyle = C.hair;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(C.PAD, y);
  ctx.lineTo(C.W - C.PAD, y);
  ctx.stroke();
}

function drawShareFooter(ctx, C, qr, footerTop, slogan, sub) {
  const qrSize = 176;
  if (qr) ctx.drawImage(qr, C.W - C.PAD - qrSize, footerTop, qrSize, qrSize);
  ctx.fillStyle = C.ink;
  ctx.font = `700 34px ${C.sans}`;
  ctx.fillText(slogan, C.PAD, footerTop + 46);
  ctx.fillStyle = C.inkMuted;
  ctx.font = `26px ${C.sans}`;
  ctx.fillText(sub, C.PAD, footerTop + 92);
}

// 一个胶囊标签；返回其宽度。
function drawSharePill(ctx, x, y, text, { font, fg, bg, padX = 24, h = 52, radius = 26 }) {
  ctx.font = font;
  const w = ctx.measureText(text).width + padX * 2;
  ctx.fillStyle = bg;
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + padX, y + h / 2 + 1);
  ctx.textBaseline = "alphabetic";
  return w;
}

// 标签行（# tag 胶囊，自动换行）。draw=false 时只测量高度不绘制。返回结束 y。
function layoutShareTags(ctx, C, tags, startY, draw) {
  if (!tags || !tags.length) return startY;
  const h = 48, gap = 16, rowGap = 14;
  ctx.font = `26px ${C.sans}`;
  let x = C.PAD, y = startY;
  for (const t of tags) {
    const label = `# ${t}`;
    const w = ctx.measureText(label).width + 40;
    if (x + w > C.W - C.PAD && x > C.PAD) { x = C.PAD; y += h + rowGap; }
    if (draw) {
      ctx.fillStyle = C.tint;
      roundRectPath(ctx, x, y, w, h, 12);
      ctx.fill();
      ctx.fillStyle = C.inkSoft;
      ctx.textBaseline = "middle";
      ctx.fillText(label, x + 20, y + h / 2 + 1);
      ctx.textBaseline = "alphabetic";
    }
    x += w + gap;
  }
  return y + h;
}

async function renderQuoteShareCard(quote, book) {
  const C = activeShareCard();
  const contentW = C.W - C.PAD * 2;
  const { qr, logo } = await loadShareAssets();

  const body = truncateForShare(quote.content || quote.ocrText || "", 240);
  const title = book?.title ? `《${book.title.replace(/[《》]/g, "")}》` : "";
  const reflection = truncateForShare(quote.reflection || "", 90);

  const measure = document.createElement("canvas").getContext("2d");
  const bodyLH = 74;
  measure.font = `44px ${C.serif}`;
  const bodyLines = wrapCanvasText(measure, body, contentW);
  measure.font = `30px ${C.sans}`;
  const reflLines = reflection ? wrapCanvasText(measure, `批注 · ${reflection}`, contentW) : [];

  let y = C.PAD + 64 + 64 + 96;         // header + 间距 + 装饰引号
  y += bodyLines.length * bodyLH + 52;  // 正文 + 间距
  y += 46;                              // 出处
  if (reflLines.length) y += 16 + reflLines.length * 44;
  y += 80;
  const dividerY = y;
  const footerTop = dividerY + 56;
  const height = footerTop + 150 + C.PAD;

  const { canvas, ctx } = newShareCanvas(C, height);
  let cy = drawShareHeader(ctx, C, logo) + 64;

  ctx.fillStyle = C.tintStrong;
  ctx.font = `italic 700 150px ${C.serif}`;
  ctx.fillText("“", C.PAD - 6, cy + 60);
  cy += 96;

  ctx.fillStyle = C.ink;
  ctx.font = `44px ${C.serif}`;
  for (const ln of bodyLines) { ctx.fillText(ln, C.PAD, cy + 44); cy += bodyLH; }
  cy += 52;

  if (title) {
    ctx.fillStyle = C.inkSoft;
    ctx.font = `700 36px ${C.sans}`;
    ctx.fillText(`—— ${title}`, C.PAD, cy);
  }
  cy += 46;

  if (reflLines.length) {
    cy += 16;
    ctx.fillStyle = C.inkMuted;
    ctx.font = `30px ${C.sans}`;
    for (const ln of reflLines) { ctx.fillText(ln, C.PAD, cy + 30); cy += 44; }
  }

  drawShareDivider(ctx, C, dividerY);
  drawShareFooter(ctx, C, qr, footerTop, "买书容易，读完才算。", "扫码，记录你自己的阅读");
  return canvas.toDataURL("image/png");
}

async function renderConnectionShareCard(conn) {
  const C = activeShareCard();
  const contentW = C.W - C.PAD * 2;
  const { qr, logo } = await loadShareAssets();

  const src = resolveConnectionSide(conn.sourceType, conn.sourceId);
  const tgt = resolveConnectionSide(conn.targetType, conn.targetId);
  const kindLabel = KIND_LABELS[conn.kind] || conn.kind || "关联";
  const thought = truncateForShare(conn.thought || "", 220);
  const tags = conn.tags || [];

  const measure = document.createElement("canvas").getContext("2d");
  measure.font = `700 44px ${C.serif}`;
  const srcLines = wrapCanvasText(measure, src.label, contentW);
  const tgtLines = wrapCanvasText(measure, tgt.label, contentW);
  measure.font = `40px ${C.serif}`;
  const thoughtLH = 62;
  const thoughtLines = thought ? wrapCanvasText(measure, thought, contentW) : [];
  const tagsBlock = layoutShareTags(measure, C, tags, 0, false); // 0 起算的标签块高度

  let y = C.PAD + 64 + 56;                         // header + 间距
  y += 60 + 40;                                    // kind 胶囊 + 间距
  const sidesTop = y;
  y += srcLines.length * 54 + (src.sub ? 36 : 0);
  y += 54;                                         // 箭头行
  y += tgtLines.length * 54 + (tgt.sub ? 36 : 0);
  y += 44;
  const dividerY1 = y; y += 52;
  y += thoughtLines.length * thoughtLH;
  if (tags.length) y += 20 + tagsBlock;
  y += 70;
  const dividerY2 = y;
  const footerTop = dividerY2 + 56;
  const height = footerTop + 150 + C.PAD;

  const { canvas, ctx } = newShareCanvas(C, height);
  drawShareHeader(ctx, C, logo);

  // 顶部偏右的装饰圆（发现感）
  ctx.fillStyle = C.tint;
  ctx.beginPath();
  ctx.arc(C.W - 30, 40, 190, 0, Math.PI * 2);
  ctx.fill();

  let cy = C.PAD + 64 + 56;
  // kind 胶囊
  drawSharePill(ctx, C.PAD, cy, `◎ 思想碰撞 · ${kindLabel}`,
    { font: `700 30px ${C.sans}`, fg: C.ink, bg: C.pillBg, h: 60, radius: 30 });
  cy += 60 + 40;

  // 两侧（纵向堆叠，长标题也不溢出）
  ctx.fillStyle = C.ink;
  ctx.font = `700 44px ${C.serif}`;
  for (const ln of srcLines) { ctx.fillText(ln, C.PAD, cy + 44); cy += 54; }
  if (src.sub) { ctx.fillStyle = C.inkMuted; ctx.font = `26px ${C.sans}`; ctx.fillText(src.sub, C.PAD, cy + 26); cy += 36; }
  ctx.fillStyle = C.accent;
  ctx.font = `700 34px ${C.sans}`;
  ctx.fillText("↓", C.PAD + 4, cy + 34); cy += 54;
  ctx.fillStyle = C.ink;
  ctx.font = `700 44px ${C.serif}`;
  for (const ln of tgtLines) { ctx.fillText(ln, C.PAD, cy + 44); cy += 54; }
  if (tgt.sub) { ctx.fillStyle = C.inkMuted; ctx.font = `26px ${C.sans}`; ctx.fillText(tgt.sub, C.PAD, cy + 26); cy += 36; }
  cy += 44;

  drawShareDivider(ctx, C, dividerY1);
  cy = dividerY1 + 52;
  ctx.fillStyle = C.ink;
  ctx.font = `40px ${C.serif}`;
  for (const ln of thoughtLines) { ctx.fillText(ln, C.PAD, cy + 40); cy += thoughtLH; }
  if (tags.length) { cy += 20; layoutShareTags(ctx, C, tags, cy, true); }

  drawShareDivider(ctx, C, dividerY2);
  drawShareFooter(ctx, C, qr, footerTop, "发现你书架上的暗线", "扫码，让 AI 帮你连起来");
  return canvas.toDataURL("image/png");
}

function readingDaysLabel(book) {
  const s = Date.parse(book?.startedAt || ""), f = Date.parse(book?.finishedAt || "");
  if (!s || !f || f < s) return "";
  return `${Math.max(1, Math.round((f - s) / 86400000))} 天读完`;
}

async function renderBookShareCard(book) {
  const C = activeShareCard();
  const [{ qr, logo }, cover] = await Promise.all([
    loadShareAssets(),
    book.coverImageUrl ? loadImageForShare(resolveImageUrl(book.coverImageUrl)) : Promise.resolve(null),
  ]);

  const title = `《${(book.title || "").replace(/[《》]/g, "")}》`;
  const author = book.author || "";
  // 取值链：读后感(AI/手写) → 豆瓣短评 → 内容简介；标签随内容语义变化。
  const review = (book.review || "").trim();
  const doubanComment = (book.doubanComment || "").trim();
  let notesLabel, notes;
  if (review) {
    notesLabel = book.reviewIsAi ? REVIEW_AI_LABEL : "我的读后";
    notes = truncateForShare(review, BOOK_REVIEW_MAX_CHARS); // 读后感按上限截断(留余量不切尾)
  } else if (doubanComment) {
    notesLabel = "我的短评";
    notes = truncateForShare(doubanComment, BOOK_REVIEW_MAX_CHARS);
  } else {
    notesLabel = "内容简介"; // 任意长度用户文本，用较紧的海报预算
    notes = truncateForShare(book.notes || "", 150);
  }
  const tags = book.tags || [];
  const statusLabel = statusMap[book.status] || book.status || "";
  const pills = [];
  if (statusLabel) pills.push((book.status === "finished" ? "✓ " : "") + statusLabel);
  if (book.totalPages) pills.push(`${book.totalPages} 页`);
  const days = readingDaysLabel(book);
  if (days) pills.push(days);
  const rating = book.rating || 0; // 独立金色星标行，不塞进 meta 胶囊（避免溢出信息列宽）

  const coverW = 300, coverH = 400, gap = 44;
  const hasCover = !!cover;
  const infoX = C.PAD + (hasCover ? coverW + gap : 0);
  const infoW = C.W - C.PAD - infoX;

  const measure = document.createElement("canvas").getContext("2d");
  measure.font = `700 52px ${C.serif}`;
  const titleLines = wrapCanvasText(measure, title, infoW);
  const tagsLine = tags.length ? tags.join(" · ") : "";
  const notesLH = 60;
  measure.font = `44px ${C.serif}`;
  const notesLines = notes ? wrapCanvasText(measure, notes, contentWFor(C, 48)) : [];

  const headerBottom = C.PAD + 64 + 56;
  // 右信息列高度
  let infoH = titleLines.length * 64 + 12;
  if (author) infoH += 48;
  if (rating) infoH += 56;
  if (pills.length) infoH += 68;
  if (tagsLine) infoH += 40;
  const topBlockH = Math.max(hasCover ? coverH : 0, infoH);

  let y = headerBottom + topBlockH + 56;
  let notesBoxTop = 0, notesBoxH = 0;
  if (notesLines.length) {
    notesBoxTop = y;
    notesBoxH = 40 + 40 + notesLines.length * notesLH + 40; // 上内边距+标签+正文+下内边距
    y += notesBoxH + 70;
  }
  const dividerY = y;
  const footerTop = dividerY + 56;
  const height = footerTop + 150 + C.PAD;

  const { canvas, ctx } = newShareCanvas(C, height);
  drawShareHeader(ctx, C, logo);

  const blockTop = headerBottom;
  if (hasCover) {
    ctx.save();
    roundRectPath(ctx, C.PAD, blockTop, coverW, coverH, 16);
    ctx.clip();
    ctx.drawImage(cover, C.PAD, blockTop, coverW, coverH);
    ctx.restore();
  }

  let iy = blockTop + 8;
  ctx.fillStyle = C.ink;
  ctx.font = `700 52px ${C.serif}`;
  for (const ln of titleLines) { ctx.fillText(ln, infoX, iy + 52); iy += 64; }
  iy += 12;
  if (author) {
    ctx.fillStyle = C.inkSoft;
    ctx.font = `34px ${C.sans}`;
    ctx.fillText(author, infoX, iy + 34); iy += 48;
  }
  if (rating) {
    // 金色实心星 + 淡色空心星，独立一行更醒目
    ctx.font = `600 40px ${C.sans}`;
    const filled = "★".repeat(rating);
    ctx.fillStyle = C.accent;
    ctx.fillText(filled, infoX, iy + 40);
    if (rating < 5) {
      const fw = ctx.measureText(filled).width;
      ctx.fillStyle = C.inkMuted;
      ctx.fillText("☆".repeat(5 - rating), infoX + fw, iy + 40);
    }
    iy += 56;
  }
  if (pills.length) {
    let px = infoX;
    for (const p of pills) {
      const w = drawSharePill(ctx, px, iy, p, { font: `600 28px ${C.sans}`, fg: C.ink, bg: C.pillBg, h: 56, radius: 28 });
      px += w + 16;
    }
    iy += 68;
  }
  if (tagsLine) {
    ctx.fillStyle = C.inkMuted;
    ctx.font = `28px ${C.sans}`;
    ctx.fillText(tagsLine, infoX, iy + 28); iy += 40;
  }

  if (notesLines.length) {
    // 读后卡：左绿边 + 浅底
    ctx.fillStyle = "#ffffff";
    roundRectPath(ctx, C.PAD, notesBoxTop, C.W - C.PAD * 2, notesBoxH, 18);
    ctx.fill();
    ctx.fillStyle = C.ink;
    roundRectPath(ctx, C.PAD, notesBoxTop, 8, notesBoxH, 4);
    ctx.fill();
    let ny = notesBoxTop + 40;
    ctx.fillStyle = C.inkSoft;
    ctx.font = `700 28px ${C.sans}`;
    ctx.fillText(notesLabel, C.PAD + 48, ny + 28); ny += 40 + 12;
    ctx.fillStyle = C.ink;
    ctx.font = `44px ${C.serif}`;
    for (const ln of notesLines) { ctx.fillText(ln, C.PAD + 48, ny + 44); ny += notesLH; }
  }

  drawShareDivider(ctx, C, dividerY);
  drawShareFooter(ctx, C, qr, footerTop, "买书容易，读完才算。", "扫码，管理你自己的书架");
  return canvas.toDataURL("image/png");
}

function drawInsightShareCopy(ctx, C, text, x, y, maxWidth, maxLines = 2) {
  ctx.fillStyle = C.inkSoft;
  ctx.font = `30px ${C.sans}`;
  const lines = wrapCanvasText(ctx, truncateForShare(text, 100), maxWidth).slice(0, maxLines);
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * 42));
}

function drawInsightSharePanel(ctx, C, y, eyebrow, title, value, valueUnit) {
  const x = C.PAD, width = C.W - C.PAD * 2, height = 294;
  ctx.fillStyle = C.tint;
  roundRectPath(ctx, x, y, width, height, 24);
  ctx.fill();
  ctx.fillStyle = C.inkMuted;
  ctx.font = `700 24px ${C.sans}`;
  ctx.fillText(eyebrow, x + 38, y + 46);
  ctx.fillStyle = C.ink;
  ctx.font = `700 42px ${C.serif}`;
  ctx.fillText(title, x + 38, y + 98);
  ctx.textAlign = "right";
  ctx.font = `700 48px ${C.sans}`;
  ctx.fillText(String(value), x + width - 38, y + 84);
  ctx.fillStyle = C.inkMuted;
  ctx.font = `22px ${C.sans}`;
  ctx.fillText(valueUnit, x + width - 38, y + 112);
  ctx.textAlign = "left";
  return { x, y, width, height, contentTop: y + 132 };
}

async function renderReadingInsightsShareCard() {
  const C = activeShareCard();
  const { qr, logo } = await loadShareAssets();
  const metrics = readingInsightMetrics();
  const metricKey = readingInsightsCacheKey(metrics);
  const narratives = {
    ...defaultReadingInsightNarratives(metrics),
    ...(readingInsightNarrativeKey === metricKey ? readingInsightNarratives : null),
  };
  const height = 2130;
  const { canvas, ctx } = newShareCanvas(C, height);
  const headerBottom = drawShareHeader(ctx, C, logo);
  const contentW = C.W - C.PAD * 2;
  let y = headerBottom + 72;

  ctx.fillStyle = C.inkMuted;
  ctx.font = `700 26px ${C.sans}`;
  ctx.fillText(`AI 阅读洞察 · ${new Date().toLocaleDateString("zh-CN")}`, C.PAD, y);
  y += 64;
  ctx.fillStyle = C.ink;
  ctx.font = `700 58px ${C.serif}`;
  ctx.fillText("我的阅读，正在形成什么？", C.PAD, y);
  y += 62;
  ctx.fillStyle = C.inkMuted;
  ctx.font = `26px ${C.sans}`;
  ctx.fillText("数字来自阅读记录与摘抄，AI 只解释趋势。", C.PAD, y);
  y += 58;

  const momentumMetrics = metrics.momentum;
  const momentumValue = momentumMetrics.mode === "minutes" ? momentumMetrics.thisWeekValue : momentumMetrics.thisWeekActiveDays;
  const momentumUnit = momentumMetrics.mode === "minutes" ? "分钟 / 本周" : "天活跃 / 本周";
  const momentum = drawInsightSharePanel(ctx, C, y, `最近 8 周 · ${momentumMetrics.mode === "minutes" ? "阅读时长" : "新增摘抄"}`, "阅读动力", momentumValue, momentumUnit);
  const maxMomentum = Math.max(1, ...momentumMetrics.weeks);
  const barGap = 18, barW = 78, chartBase = momentum.contentTop + 80;
  momentumMetrics.weeks.forEach((value, index) => {
    const barH = Math.max(5, Math.round((value / maxMomentum) * 72));
    const bx = momentum.x + 38 + index * (barW + barGap);
    ctx.fillStyle = index === 7 ? C.ink : C.accent;
    roundRectPath(ctx, bx, chartBase - barH, barW, barH, 7);
    ctx.fill();
  });
  drawInsightShareCopy(ctx, C, narratives.momentum, momentum.x + 38, momentum.y + 260, contentW - 76, 1);
  y += momentum.height + 22;

  const structure = metrics.structure;
  const structurePanel = drawInsightSharePanel(ctx, C, y, "书单状态", "阅读结构", structure.completionRate, "% 已读完");
  const structureItems = [["在读", structure.readingBooks, C.accent], ["读完", structure.finishedBooks, C.ink], ["想读", structure.wishlistBooks, C.inkMuted], ["暂停", structure.pausedBooks, C.hair]];
  let sx = structurePanel.x + 38;
  structureItems.forEach(([label, value, color]) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(sx + 8, structurePanel.contentTop + 16, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.inkSoft;
    ctx.font = `26px ${C.sans}`;
    ctx.fillText(`${label} ${value}`, sx + 24, structurePanel.contentTop + 24);
    sx += 205;
  });
  drawInsightShareCopy(ctx, C, narratives.structure, structurePanel.x + 38, structurePanel.y + 244, contentW - 76, 1);
  y += structurePanel.height + 22;

  const themesPanel = drawInsightSharePanel(ctx, C, y, "跨书主题", "兴趣图谱", metrics.themes.length, "个主题");
  const maxTheme = Math.max(1, ...metrics.themes.map((item) => item.bookCount));
  metrics.themes.slice(0, 3).forEach((item, index) => {
    const rowY = themesPanel.contentTop + index * 38;
    ctx.fillStyle = C.inkSoft; ctx.font = `25px ${C.sans}`; ctx.fillText(item.name, themesPanel.x + 38, rowY + 22);
    ctx.fillStyle = C.hair; roundRectPath(ctx, themesPanel.x + 210, rowY + 5, 570, 17, 9); ctx.fill();
    ctx.fillStyle = C.ink; roundRectPath(ctx, themesPanel.x + 210, rowY + 5, Math.max(24, 570 * item.bookCount / maxTheme), 17, 9); ctx.fill();
    ctx.fillStyle = C.inkMuted; ctx.textAlign = "right"; ctx.fillText(`${item.bookCount} 本`, themesPanel.x + themesPanel.width - 38, rowY + 22); ctx.textAlign = "left";
  });
  if (!metrics.themes.length) drawInsightShareCopy(ctx, C, "标签数据不足，暂未形成主题图谱。", themesPanel.x + 38, themesPanel.contentTop + 36, contentW - 76, 1);
  drawInsightShareCopy(ctx, C, narratives.themes, themesPanel.x + 38, themesPanel.y + 268, contentW - 76, 1);
  y += themesPanel.height + 22;

  const funnel = metrics.funnel;
  const funnelPanel = drawInsightSharePanel(ctx, C, y, "从收集到理解", "知识沉淀", funnel.connectionCount, "条关联");
  const funnelItems = [["摘抄", funnel.quoteCount], ["笔记", funnel.noteCount], ["关联", funnel.connectionCount], ["记忆", funnel.memoryCount]];
  const funnelMax = Math.max(1, ...funnelItems.map((item) => item[1]));
  funnelItems.forEach(([label, value], index) => {
    const rowY = funnelPanel.contentTop + index * 31;
    ctx.fillStyle = C.inkSoft; ctx.font = `23px ${C.sans}`; ctx.fillText(label, funnelPanel.x + 38, rowY + 19);
    ctx.fillStyle = index === 3 ? C.ink : C.accent;
    roundRectPath(ctx, funnelPanel.x + 130, rowY + 4, Math.max(18, 620 * value / funnelMax), 16, 8); ctx.fill();
    ctx.fillStyle = C.inkMuted; ctx.textAlign = "right"; ctx.fillText(String(value), funnelPanel.x + funnelPanel.width - 38, rowY + 19); ctx.textAlign = "left";
  });
  drawInsightShareCopy(ctx, C, narratives.sediment, funnelPanel.x + 38, funnelPanel.y + 276, contentW - 76, 1);

  const dividerY = 1785;
  drawShareDivider(ctx, C, dividerY);
  drawShareFooter(ctx, C, qr, dividerY + 56, "看见阅读留下的轨迹", "扫码，继续你的阅读");
  return canvas.toDataURL("image/png");
}

// 读后卡内容区宽度（左右各留 48 内边距）。
function contentWFor(C, innerPad) {
  return C.W - C.PAD * 2 - innerPad * 2;
}

// 三版式统一的「出图 → 预览弹窗」收尾。
function openShareCardDialog(dataUrl, filename) {
  const dialog = document.getElementById("shareCardDialog");
  const img = document.getElementById("shareCardImg");
  const dl = document.getElementById("shareCardDownload");
  if (img) { img.src = dataUrl; img.alt = `${filename || "内容"}分享图`; }
  if (dl) { dl.href = dataUrl; dl.download = `${String(filename).replace(/[《》\/\\]/g, "")}-分享图.png`; }
  dialog?.showModal();
}

async function shareQuoteCard(quoteId) {
  if (!requireAuth("生成分享图")) return;
  const quote = state.quotes.find((q) => q.id === quoteId);
  if (!quote) return;
  if (!(quote.content || quote.ocrText || "").trim()) {
    showToast("这条摘抄还没有文字内容，先补全再生成分享图");
    return;
  }
  const book = state.books.find((b) => b.id === quote.bookId);
  try {
    showToast("正在生成分享图…");
    openShareCardDialog(await renderQuoteShareCard(quote, book), book?.title || "摘抄");
  } catch (err) {
    showToast("生成分享图失败：" + (err?.message || err));
  }
}

async function shareConnectionCard(connId) {
  if (!requireAuth("生成分享图")) return;
  const conn = (state.connections || []).find((c) => c.id === connId);
  if (!conn) return;
  try {
    showToast("正在生成分享图…");
    openShareCardDialog(await renderConnectionShareCard(conn), "思想碰撞");
  } catch (err) {
    showToast("生成分享图失败：" + (err?.message || err));
  }
}

async function shareBookCard(bookId) {
  if (!requireAuth("生成分享图")) return;
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;
  try {
    showToast("正在生成分享图…");
    openShareCardDialog(await renderBookShareCard(book), book.title || "书");
  } catch (err) {
    showToast("生成分享图失败：" + (err?.message || err));
  }
}

async function shareReadingInsightsCard() {
  if (!requireAuth("生成 AI 阅读洞察分享图")) return;
  try {
    if (els.shareReadingInsightsBtn) els.shareReadingInsightsBtn.disabled = true;
    showToast("正在生成 AI 阅读洞察分享图…");
    openShareCardDialog(await renderReadingInsightsShareCard(), "AI阅读洞察");
  } catch (err) {
    showToast("生成分享图失败：" + (err?.message || err));
  } finally {
    if (els.shareReadingInsightsBtn) els.shareReadingInsightsBtn.disabled = false;
  }
}

// OPT-095: 新建摘抄默认填当前阅读页——摘抄记的通常就是「正在读的这一页」，
// 与「记录阅读」用 currentPage+1（下一页起读）不同，这里不 +1。
// 已读完后补录摘抄可能来自任意页，不能拿末页猜测；无阅读进度也留空。
function quotePagePrefill(bookId) {
  const book = state.books.find((b) => b.id === bookId);
  return book && book.status !== "finished" && book.currentPage > 0 ? book.currentPage : "";
}

function openNewQuoteForBook(bookId) {
  if (!requireAuth("新增摘抄")) return;
  setSecondPageOcrRetry(null);
  activateTab("quote");
  quoteDialogIsNew = true;
  document.getElementById("quoteId").value = "";
  els.quoteForm.querySelector('[name="bookId"]').value = bookId;
  document.querySelector("#quoteBookCombobox")?._comboboxSetValue?.(bookId);
  els.quoteForm.querySelector('[name="page"]').value = quotePagePrefill(bookId);
  els.quoteForm.querySelector('[name="kind"]').value = "quote";
  renderQuoteTagPicker([]);
  document.getElementById("quoteContent").value = "";
  els.quoteForm.querySelector('[name="reflection"]').value = "";
  if (pendingQuoteImage?.objectUrl) URL.revokeObjectURL(pendingQuoteImage.objectUrl);
  pendingQuoteImage = null;
  if (pendingQuoteImage2?.objectUrl) URL.revokeObjectURL(pendingQuoteImage2.objectUrl);
  pendingQuoteImage2 = null;
  renderImagePreview();
  els.quoteDialog.showModal();
  requestAnimationFrame(() => document.getElementById("quoteContent")?.focus?.());
}

function openNewSessionForBook(bookId) {
  if (!requireAuth("新增记录")) return;
  const book = state.books.find((b) => b.id === bookId);
  document.getElementById("sessionId").value = "";
  els.sessionForm.querySelector('[name="bookId"]').value = bookId;
  document.querySelector("#sessionBookCombobox")?._comboboxSetValue?.(bookId);
  els.sessionForm.querySelector('[name="startPage"]').value = book?.currentPage > 0 ? book.currentPage + 1 : "";
  els.sessionForm.querySelector('[name="endPage"]').value = "";
  els.sessionForm.querySelector('[name="minutes"]').value = "";
  els.sessionForm.querySelector('[name="note"]').value = "";
  const todayLocal = todayLocalDateInput();
  const dateInput = els.sessionForm.querySelector('[name="date"]');
  dateInput.value = todayLocal;
  dateInput.max = todayLocal;
  els.sessionDialog.showModal();
  requestAnimationFrame(() => document.querySelector('#sessionDialog [name="startPage"]')?.focus?.());
}

function editQuote(quoteId) {
  if (!requireAuth("编辑摘抄")) return;
  setSecondPageOcrRetry(null);
  const quote = state.quotes.find((q) => q.id === quoteId);
  if (!quote) return;
  quoteDialogIsNew = false;
  document.getElementById("quoteId").value = quote.id;
  els.quoteForm.querySelector('[name="bookId"]').value = quote.bookId;
  document.querySelector("#quoteBookCombobox")?._comboboxSetValue?.(quote.bookId);
  els.quoteForm.querySelector('[name="page"]').value = quote.page || "";
  els.quoteForm.querySelector('[name="kind"]').value = quote.kind || "quote";
  renderQuoteTagPicker(quote.tags || []);
  document.getElementById("quoteContent").value = quote.content || quote.ocrText || "";
  els.quoteForm.querySelector('[name="reflection"]').value = quote.reflection || "";
  if (pendingQuoteImage?.objectUrl) URL.revokeObjectURL(pendingQuoteImage.objectUrl);
  pendingQuoteImage = quote.imageUrl
    ? { name: "existing-quote-image", savedUrl: quote.imageUrl, dataUrl: null, objectUrl: "", ocrSource: quote.ocrSource || "" }
    : null;
  if (pendingQuoteImage2?.objectUrl) URL.revokeObjectURL(pendingQuoteImage2.objectUrl);
  pendingQuoteImage2 = null;
  renderImagePreview();
  els.quoteDialog.showModal();
  requestAnimationFrame(() => document.getElementById("quoteContent")?.focus?.());
}

function showConfirmDialog({ message, confirmLabel = "确认删除", onConfirm, inputConfig }) {
  els.confirmDialogMessage.textContent = message;
  els.confirmDialogConfirmBtn.textContent = confirmLabel;

  // OPT-175: 可选文本输入槽。iOS Safari 不支持 window.prompt（恒返 null），
  // 注销账号这类需用户键入用户名二次确认的流程改用对话框内嵌输入框。
  const inputWrap = els.confirmDialogInputWrap;
  const input = els.confirmDialogInput;
  if (inputConfig) {
    inputWrap.hidden = false;
    input.value = "";
    input.placeholder = inputConfig.placeholder || "";
    input.focus();
  } else {
    inputWrap.hidden = true;
  }
  els.confirmDialog.showModal();

  const handleConfirm = () => {
    const typed = inputConfig ? input.value : undefined;
    cleanup();
    els.confirmDialog.close();
    onConfirm(typed);
  };
  const handleCancel = () => {
    cleanup();
    els.confirmDialog.close();
  };
  function cleanup() {
    els.confirmDialogConfirmBtn.removeEventListener("click", handleConfirm);
    els.confirmDialogCancelBtn.removeEventListener("click", handleCancel);
    els.confirmDialog.removeEventListener("cancel", cleanup);
  }

  els.confirmDialogConfirmBtn.addEventListener("click", handleConfirm, { once: true });
  els.confirmDialogCancelBtn.addEventListener("click", handleCancel, { once: true });
  els.confirmDialog.addEventListener("cancel", cleanup, { once: true });
}

async function deleteSession(sessionId) {
  if (!requireAuth("删除阅读记录")) return;
  showConfirmDialog({
    message: "确定删除这条阅读记录吗？",
    onConfirm: async () => {
      const removed = state.sessions.find((item) => item.id === sessionId);
      const draft = {
        sessions: state.sessions.filter((item) => item.id !== sessionId),
        books: state.books.map((item) => item.id === removed?.bookId ? { ...item } : item),
      };
      if (removed) recomputeCurrentPage(removed.bookId, draft);
      try {
        await confirmStateSave(draft);
        renderTimeline();
        showToast("阅读记录已删除");
      } catch (error) {
        showToast(error.message);
      }
    },
  });
}

async function deleteQuote(quoteId) {
  if (!requireAuth("删除摘抄")) return;
  const connCount = getConnectionCount(quoteId);
  showConfirmDialog({
    message: `确定删除这张摘抄卡片吗？${connCount > 0 ? `（同时删除 ${connCount} 条关联）` : ""}`,
    onConfirm: async () => {
      const quotes = state.quotes.filter((item) => item.id !== quoteId);
      const connections = (state.connections || []).filter((c) => c.sourceId !== quoteId && c.targetId !== quoteId);
      try {
        await confirmStateSave({ quotes, connections });
        renderQuotes();
        showToast("摘抄已删除");
      } catch (error) {
        showToast(error.message);
      }
    },
  });
}

function renderBookEditImagePreview() {
  const src = pendingBookEditImage?.objectUrl || pendingBookEditImage?.dataUrl;
  if (!src) {
    els.bookEditImagePreview?.classList.add("is-hidden");
    els.bookEditPreviewImg?.removeAttribute("src");
    return;
  }
  els.bookEditPreviewImg.onload = () =>
    els.bookEditImagePreview?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  els.bookEditPreviewImg.src = src;
  els.bookEditImagePreview.classList.remove("is-hidden");
}

function resetBookEditDraft() {
  pendingBookEditImage = null;
  pendingAiReview = null;
  renderBookEditImagePreview();
  if (els.bookEditImageStatus) {
    els.bookEditImageStatus.textContent = "可选。不上传则保持原封面。";
  }
}

function openBookEditDialog(bookId) {
  if (!requireAuth("编辑书籍")) return;
  const book = state.books.find((item) => item.id === bookId);
  if (!book) return;
  resetBookEditDraft();
  els.bookEditForm.elements.bookId.value = book.id;
  els.bookEditForm.elements.currentPage.value = book.currentPage || 0;
  els.bookEditForm.elements.status.value = book.status || "wishlist";
  els.bookEditForm.elements.startedAt.value = isoToDateInput(book.startedAt); // OPT-074
  els.bookEditForm.elements.finishedAt.value = isoToDateInput(book.finishedAt); // OPT-074
  els.bookEditForm.elements.notes.value = book.notes || "";
  if (els.bookEditForm.elements.review) els.bookEditForm.elements.review.value = book.review || "";
  // 预填星级评分
  const _ratingVal = book.rating || 0;
  const _starContainer = els.bookEditDialog.querySelector("[data-star-rating]");
  if (_starContainer) {
    _starContainer.querySelectorAll(".star-btn").forEach((b) =>
      b.classList.toggle("is-filled", Number(b.dataset.star) <= _ratingVal));
    const _hidden = _starContainer.querySelector('input[type="hidden"]');
    if (_hidden) _hidden.value = _ratingVal;
  }
  els.bookEditDialogTitle.textContent = `${book.title}${book.author ? ` · ${book.author}` : ""}`;
  if (book.coverImageUrl) {
    pendingBookEditImage = { name: "existing-cover", dataUrl: book.coverImageUrl };
    renderBookEditImagePreview();
    pendingBookEditImage = null;
  }
  els.bookEditDialog.showModal();
}

async function saveBookEdit(formData) {
  if (!requireAuth("编辑书籍")) return;
  const currentBook = state.books.find((item) => item.id === String(formData.get("bookId")));
  if (!currentBook) return;
  const book = { ...currentBook };
  const version = stateVersion;

  const currentPage = Number(formData.get("currentPage")) || 0;
  if (book.totalPages && currentPage > book.totalPages) {
    showToast("当前页码不能超过总页数");
    return;
  }

  // OPT-074: the edit form's date fields are the source of truth for reading dates;
  // the status-based fallback below only fills a date left blank here.
  const startedAtIso = dateInputToIso(formData.get("startedAt"));
  const finishedAtIso = dateInputToIso(formData.get("finishedAt"));
  if (startedAtIso && finishedAtIso && finishedAtIso < startedAtIso) {
    showToast("读完日期不能早于开始阅读日期");
    return;
  }

  // Update in-memory state immediately
  book.currentPage = currentPage;
  book.status = String(formData.get("status"));
  book.notes = String(formData.get("notes")).trim();
  const nextReview = String(formData.get("review") || "").trim();
  book.reviewIsAi = isAiAuthoredReview(book, nextReview);
  book.review = nextReview;
  book.rating = Number(formData.get("rating")) || 0;
  book.tags = Array.isArray(book.tags) ? book.tags : [];
  book.updatedAt = new Date().toISOString();
  book.startedAt = startedAtIso;
  book.finishedAt = finishedAtIso;
  if (book.status === "reading" || book.status === "finished") {
    book.lastReadAt = new Date().toISOString();
    // bug-346: don't fabricate a start date after a known finish date (e.g. a book
    // imported as 已读完 with an earlier finishedAt and no start date) — leave it blank.
    if (!book.startedAt && !(book.finishedAt && book.lastReadAt > book.finishedAt)) {
      book.startedAt = book.lastReadAt;
    }
  }
  // OPT-074: marking a book 已读完 auto-fills the finish date if left blank,
  // mirroring how 阅读中/已读完 auto-fills the start date above. Don't let the
  // auto-filled date land before the start date.
  if (book.status === "finished" && !book.finishedAt) {
    const now = new Date().toISOString();
    book.finishedAt = book.startedAt && now < book.startedAt ? book.startedAt : now;
  }
  if (book.totalPages && currentPage >= book.totalPages) {
    book.status = "finished";
    if (!book.finishedAt) {
      book.finishedAt = new Date().toISOString();
    }
  }

  const pendingImage = pendingBookEditImage;
  const editedBookId = book.id;
  const booksScrollTop = els.booksList?.scrollTop ?? 0;
  // Keep the form and the image preview intact until the write is confirmed.
  let coverUploadFailed = false;
  try {
    if (pendingImage && !pendingImage.fromExisting) {
      const coverImageUrl = await uploadBookCoverImage(pendingImage);
      if (!coverImageUrl) {
        coverUploadFailed = true;
      } else {
        book.coverImageUrl = coverImageUrl;
      }
    }
  } catch (error) {
    coverUploadFailed = true;
  }

  try {
    await confirmStateSave({ books: state.books.map((item) => item.id === editedBookId ? book : item) }, { version });
    closeDialog(els.bookEditDialog);
    resetBookEditDraft();
    render();
    restoreEditedBookPosition(editedBookId, booksScrollTop);
    showToast(coverUploadFailed ? "书籍已更新，封面上传失败" : "书籍已更新");
  } catch (error) {
    showToast(error.message || "保存失败");
  }
}

let _sessionDetailCurrentId = "";
function openSessionDetail(sessionId) {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session) return;
  const book = state.books.find((b) => b.id === session.bookId);
  _sessionDetailCurrentId = sessionId;
  document.getElementById("sessionDetailTitle").textContent = book ? formatBookTitle(book.title) : "未知书籍";
  document.getElementById("sessionDetailMeta").textContent =
    `${session.startPage}–${session.endPage} 页 · ${session.minutes} 分钟 · ${formatDate(session.date)}`;
  document.getElementById("sessionDetailNote").textContent = session.note || "无笔记";
  document.getElementById("sessionDetailDialog").showModal();
}

function showSavedSession(bookId, sessionId) {
  // The former timeline tab no longer exists. Keep the background on its
  // current tab and reveal the saved record in the live book detail.
  const list = document.getElementById("bookDetailSessions");
  if (typeof list?.getBoundingClientRect !== "function") return;
  openBookDetailDialog(bookId);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const saved = [...list.querySelectorAll("[data-book-session-id]")]
      .find((row) => row.dataset.bookSessionId === sessionId);
    saved?.scrollIntoView({ block: "center" });
    saved?.focus({ preventScroll: true });
  }));
}

function openBookDetailDialog(bookId) {
  const book = state.books.find((item) => item.id === bookId);
  if (!book) return;

  // 书单只渲染 .thumb.jpg 缩略图，原图 URL 此前没有任何 UI 入口，
  // 手机上「看得到封面却拿不到照片」。这里给详情页一个真实入口：
  // 点击在新标签打开原图（iOS Safari 长按可「存储到照片」）。
  const coverWrap = document.getElementById("bookDetailCoverWrap");
  const coverLink = document.getElementById("bookDetailCoverLink");
  const coverImg = document.getElementById("bookDetailCoverImg");
  if (coverWrap && coverLink && coverImg) {
    const fullCover = book.coverImageUrl ? resolveImageUrl(book.coverImageUrl) : "";
    delete coverImg.dataset.triedFull;
    if (fullCover) {
      coverImg.onerror = () => {
        if (coverImg.dataset.triedFull === "true") {
          coverImg.onerror = null;
          return;
        }
        coverImg.dataset.triedFull = "true";
        coverImg.src = fullCover;
      };
      coverImg.src = resolveImageUrl(thumbPath(book.coverImageUrl));
      coverImg.alt = `${book.title || "书籍"}封面`;
      coverLink.href = fullCover;
      coverLink.setAttribute("aria-label", `查看《${book.title || "书籍"}》封面原图`);
      coverWrap.classList.remove("is-hidden");
    } else {
      coverImg.onerror = null;
      coverImg.src = "";
      coverImg.alt = "";
      coverLink.href = "";
      coverWrap.classList.add("is-hidden");
    }
  }

  els.bookDetailTitle.textContent = book.title || "书籍详情";
  els.bookDetailMeta.textContent = `${book.author || "作者未填写"} · ${statusMap[book.status] || book.status || "未标记"}`;
  if (book.rating) {
    els.bookDetailMeta.textContent += " · " + "★".repeat(book.rating) + "☆".repeat(5 - book.rating);
  }

  const detailTags = Array.isArray(book.tags) ? book.tags.filter(Boolean) : [];
  if (els.bookDetailTags) {
    els.bookDetailTags.innerHTML = detailTags
      .map((tag) => `<span class="book-detail-tag">${escapeHtml(tag)}</span>`)
      .join("");
    els.bookDetailTags.classList.toggle("is-hidden", detailTags.length === 0);
  }

  // OPT-074: show reading dates (auto-filled by saveSession, or set in edit dialog).
  const detailDatesEl = document.getElementById("bookDetailDates");
  if (detailDatesEl) {
    const parts = [];
    if (book.startedAt) parts.push(`开始 ${formatDate(book.startedAt)}`);
    if (book.finishedAt) parts.push(`读完 ${formatDate(book.finishedAt)}`);
    detailDatesEl.textContent = parts.join(" · ");
    detailDatesEl.classList.toggle("is-hidden", parts.length === 0);
  }

  // 读后感（AI/手写）、豆瓣短评、内容简介三区分开展示，都保留。
  const detailReview = (book.review || "").trim();
  const detailDouban = (book.doubanComment || "").trim();
  const detailIntro = (book.notes || "").trim();
  const detailParts = [];
  if (detailReview) {
    const reviewLabel = book.reviewIsAi
      ? `<span class="book-detail-sub-label book-detail-sub-label--ai">${REVIEW_AI_LABEL}</span>`
      : `<span class="book-detail-sub-label">我的读后</span>`;
    detailParts.push(`<div class="book-detail-review">${reviewLabel}<p>${escapeHtml(detailReview)}</p></div>`);
  }
  if (detailDouban) {
    detailParts.push(`<div class="book-detail-review"><span class="book-detail-sub-label">我的短评 · 豆瓣</span><p>${escapeHtml(detailDouban)}</p></div>`);
  }
  if (detailIntro) {
    detailParts.push(`<div class="book-detail-intro-text"><span class="book-detail-sub-label">内容简介</span><p>${escapeHtml(detailIntro)}</p></div>`);
  }
  if (detailParts.length) {
    els.bookDetailIntro.innerHTML = detailParts.join("");
  } else {
    els.bookDetailIntro.textContent = "暂无内容简介。";
  }

  const bookQuestion = state.quotes
    .filter((q) => q.bookId === bookId && q.kind === "question")
    .sort((a, b) => (Date.parse(b.updatedAt || b.createdAt) || 0) - (Date.parse(a.updatedAt || a.createdAt) || 0))[0]; // OPT-037
  const questionWrap = document.getElementById("bookDetailQuestionWrap");
  const questionEl = document.getElementById("bookDetailQuestion");
  if (questionWrap && questionEl && bookQuestion?.content) {
    questionEl.textContent = bookQuestion.content;
    questionWrap.classList.remove("is-hidden");
  } else if (questionWrap && questionEl) {
    questionEl.textContent = "";
    questionWrap.classList.add("is-hidden");
  }

  const bookSessions = getBookSessions(bookId)
    .sort((a, b) => (Date.parse(b.date || b.createdAt) || 0) - (Date.parse(a.date || a.createdAt) || 0));
  const sessionsWrap = document.getElementById("bookDetailSessionsWrap");
  const sessionsSummary = els.bookDetailSessionsSummary;
  if (bookSessions.length && sessionsWrap && sessionsSummary && els.bookDetailSessions) {
    const totalMinutes = bookSessions.reduce((sum, session) => sum + Number(session.minutes || 0), 0);
    sessionsSummary.textContent = `${bookSessions.length} 次${totalMinutes > 0 ? ` · 共 ${totalMinutes} 分钟` : ""}`;
    const sessionCards = bookSessions.map((session) => {
      const details = [`第 ${session.startPage ?? "-"}–${session.endPage ?? "-"} 页`];
      if (Number(session.minutes || 0) > 0) details.push(`${session.minutes} 分钟`);
      return `<div class="book-detail-session" tabindex="-1" data-book-session-id="${escapeHtml(session.id)}">
        <time datetime="${escapeHtml(session.date || "")}">${formatDate(session.date || session.createdAt)}</time>
        <span>${escapeHtml(details.join(" · "))}</span>
      </div>`;
    }).join("");
    els.bookDetailSessions.innerHTML = sessionCards;
    sessionsWrap.classList.remove("is-hidden");
  } else if (sessionsWrap) {
    if (sessionsSummary) sessionsSummary.textContent = "";
    if (els.bookDetailSessions) els.bookDetailSessions.innerHTML = "";
    sessionsWrap.classList.add("is-hidden");
  }

  const bookQuotes = state.quotes
    .filter((q) => q.bookId === bookId && isRegularQuote(q))
    .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)); // OPT-037
  if (els.bookDetailQuotes) {
    const previewQuotes = bookQuotes.slice(0, 2);
    const quoteCards = previewQuotes.map((quote) => `
      <button class="book-detail-quote" type="button" data-detail-quote-id="${escapeHtml(quote.id)}">
        <span class="book-detail-quote-meta">${escapeHtml(quoteKindMap[quote.kind] || "摘抄")} · 第 ${quote.page || "-"} 页 · ${formatDate(quote.createdAt)}</span>
        <span class="book-detail-quote-content">${escapeHtml(quote.content || quote.ocrText || "")}</span>
        ${quote.reflection ? `<span class="book-detail-quote-reflection">${escapeHtml(quote.reflection)}</span>` : ""}
      </button>
    `).join("");
    const moreButton = bookQuotes.length > 2
      ? `<button class="detail-link-btn" type="button" data-book-detail-action="quotes">查看全部 ${bookQuotes.length} 条摘抄 / 笔记</button>`
      : "";
    els.bookDetailQuotes.innerHTML = bookQuotes.length
      ? `${quoteCards}${moreButton}`
      : `<p class="detail-empty-text">这本书还没有摘抄或笔记。</p>`;
  }

  const bookConns = getBookConnections(bookId);
  const connWrap = document.getElementById("bookDetailConnectionsWrap");
  const connList = document.getElementById("bookDetailConnections");
  if (bookConns.length && connWrap && connList) {
    connList.innerHTML = bookConns.map((c) => {
      const srcSide = resolveConnectionSide(c.sourceType, c.sourceId);
      const tgtSide = resolveConnectionSide(c.targetType, c.targetId);
      return `<button class="conn-mini-card conn-mini-nav" type="button" data-conn-id="${escapeHtml(c.id)}">
        <span class="conn-mini-kind" data-kind="${escapeHtml(c.kind)}">${escapeHtml(c.kind)}</span>
        <div class="conn-mini-text">${escapeHtml(srcSide.label)} ↔ ${escapeHtml(tgtSide.label)}</div>
        ${c.thought ? `<div class="connection-side-sub">${escapeHtml(c.thought.slice(0, 60))}${c.thought.length > 60 ? "…" : ""}</div>` : ""}
      </button>`;
    }).join("") + `<button class="detail-link-btn" type="button" data-book-detail-action="connections">查看全部 ${bookConns.length} 条关联</button>`;
    connWrap.classList.remove("is-hidden");
  } else if (connWrap) {
    connWrap.classList.add("is-hidden");
  }

  _bookDetailCurrentId = bookId;
  els.bookDetailDialog.showModal();
  // OPT-049 ①: showModal() autofocuses the first focusable element — a 摘抄 card
  // button mid-content — and scrolls it into view, leaving the dialog opened
  // mid-card. A synchronous scrollTop reset alone is not enough: iOS Safari runs
  // the autofocus scroll-into-view *asynchronously* after showModal and overrides
  // it (bug-343). So also move focus to the top container (preventScroll, so it
  // never scrolls to a mid-content button) and re-assert scrollTop on next frames.
  const detailBody = els.bookDetailDialog.querySelector(".dialog-form");
  if (detailBody) {
    detailBody.setAttribute("tabindex", "-1");
    try { detailBody.focus({ preventScroll: true }); } catch (_) { /* older browsers */ }
    detailBody.scrollTop = 0;
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => { detailBody.scrollTop = 0; });
    }
  }
}

function goToBookQuotes() {
  const bookId = _bookDetailCurrentId;
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;
  els.bookDetailDialog.close();
  activateTab("quote");
  if (els.quoteSearch) {
    els.quoteSearch.value = book.title;
    renderQuotes();
  }
}

function goToBookConnections() {
  const bookId = _bookDetailCurrentId;
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;
  els.bookDetailDialog.close();
  activateTab("connections");
  selectedConnectionKindFilter = "all";
  els.connectionKindChips?.querySelectorAll("[data-kind-filter]").forEach((item) => {
    item.classList.toggle("active", item.dataset.kindFilter === "all");
  });
  if (els.connectionSearch) {
    els.connectionSearch.value = book.title;
  }
  renderConnections();
}

function goToConnection(connId) {
  const conn = (state.connections || []).find((item) => item.id === connId);
  if (!conn) return;
  const sideSearchText = (type, id) => {
    if (type === "book") {
      return state.books.find((book) => book.id === id)?.title || "";
    }
    const quote = state.quotes.find((item) => item.id === id);
    const book = state.books.find((item) => item.id === quote?.bookId);
    return [book?.title || "", quote?.content || ""].join(" ");
  };
  els.bookDetailDialog.close();
  activateTab("connections");
  selectedConnectionKindFilter = "all";
  els.connectionKindChips?.querySelectorAll("[data-kind-filter]").forEach((item) => {
    item.classList.toggle("active", item.dataset.kindFilter === "all");
  });
  if (els.connectionSearch) {
    els.connectionSearch.value = conn.thought || sideSearchText(conn.sourceType, conn.sourceId) || sideSearchText(conn.targetType, conn.targetId);
  }
  renderConnections();
}

function openOrganizeDialog(bookId) {
  if (!requireAuth("整理旧书")) return;
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;
  _organizeCurrentBookId = bookId;
  els.organizeDialogMeta.textContent = `《${book.title}》`;
  els.organizeRawText.value = "";
  els.organizeSubmitBtn.disabled = false;
  els.organizeSubmitBtn.textContent = "AI 识别";
  // reset to paste tab
  switchOrganizeTab("paste");
  els.organizePhotoPreview.classList.add("is-hidden");
  els.organizePhotoImg.src = "";
  els.bookDetailDialog.close();
  els.organizeDialog.showModal();
}

function switchOrganizeTab(tab) {
  const isPaste = tab === "paste";
  els.organizeTabPaste.classList.toggle("organize-tab--active", isPaste);
  els.organizeTabPhoto.classList.toggle("organize-tab--active", !isPaste);
  els.organizePastePane.classList.toggle("is-hidden", !isPaste);
  els.organizePhotoPane.classList.toggle("is-hidden", isPaste);
  // show submit btn only on paste tab; photo tab is self-serve
  els.organizeSubmitBtn.classList.toggle("is-hidden", !isPaste);
}

async function handleOrganizeImageSelect(event) {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const dataUrl = await resizeImageToDataUrl(file);
    els.organizePhotoImg.src = dataUrl;
    els.organizePhotoPreview.classList.remove("is-hidden");
    els.organizePickPhotoBtn.textContent = "换一张";
    // scroll image into view
    els.organizePhotoImg.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch {
    showToast("图片加载失败，请重试");
  }
  // reset input so same file can be reselected
  event.target.value = "";
}

async function submitOrganizePaste() {
  const bookId = _organizeCurrentBookId;
  const rawText = els.organizeRawText.value.trim();
  if (!rawText) {
    showToast("请先粘贴摘抄或笔记内容");
    return;
  }
  els.organizeSubmitBtn.disabled = true;
  els.organizeSubmitBtn.textContent = "识别中…";
  try {
    const data = await apiFetch("/api/organize/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId, rawText }),
    });
    els.organizeDialog.close();
    openCandidatesDialog(bookId, data.candidates);
  } catch (err) {
    showToast("识别失败：" + err.message);
    els.organizeSubmitBtn.disabled = false;
    els.organizeSubmitBtn.textContent = "AI 识别";
  }
}

function openCandidatesDialog(bookId, candidates) {
  const book = state.books.find((b) => b.id === bookId);
  _candidatesCurrentBookId = bookId;
  const typeLabel = { excerpt: "摘抄", note: "笔记" };
  const confidenceLabel = { high: "高置信", medium: "中", low: "低置信" };

  if (!candidates || !candidates.length) {
    showToast("未识别出候选内容，请检查粘贴的文本");
    return;
  }

  els.candidatesDialogMeta.textContent = `《${book ? book.title : ""}》共 ${candidates.length} 条候选`;
  els.candidatesList.innerHTML = "";
  candidates.forEach((c) => {
    const item = document.createElement("div");
    item.className = "candidate-item";
    item.id = `candidate-${c.id}`;
    item.dataset.actionId = c.id;
    const tagsHtml = c.data.tags?.length
      ? `<div class="candidate-tags">${c.data.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}</div>`
      : "";
    item.innerHTML = `
      <div class="candidate-meta">
        <span class="candidate-type-badge candidate-type-${escapeHtml(c.type)}">${escapeHtml(typeLabel[c.type] || c.type)}</span>
        <span class="candidate-confidence">${escapeHtml(confidenceLabel[c.confidence] || c.confidence)}</span>
      </div>
      <div class="candidate-content">${escapeHtml(c.data.content)}</div>
      ${tagsHtml}
      <div class="candidate-actions">
        <button type="button" class="button button-primary candidate-btn-save">保存</button>
        <button type="button" class="button button-ghost candidate-btn-ignore">忽略</button>
      </div>`;
    const saveBtn = item.querySelector(".candidate-btn-save");
    const ignoreBtn = item.querySelector(".candidate-btn-ignore");
    saveBtn.addEventListener("click", () => approveCandidateItem(c.id, saveBtn));
    ignoreBtn.addEventListener("click", () => ignoreCandidateItem(c.id, ignoreBtn));
    els.candidatesList.appendChild(item);
  });
  els.candidatesDialog.showModal();
}

async function approveCandidateItem(actionId, btn) {
  btn.disabled = true;
  btn.textContent = "保存中…";
  try {
    const data = await apiFetch(`/api/agent-actions/${actionId}/approve`, { method: "POST" });
    state = normalizeStateShape(data.state || state);
    render();
    const item = document.getElementById(`candidate-${actionId}`);
    if (item) {
      item.classList.add("candidate-item--done");
      item.querySelector(".candidate-actions").innerHTML = '<span class="candidate-done-label">已保存</span>';
    }
  } catch (err) {
    showToast("保存失败：" + err.message);
    btn.disabled = false;
    btn.textContent = "保存";
  }
}

async function ignoreCandidateItem(actionId, btn) {
  btn.disabled = true;
  try {
    await apiFetch(`/api/agent-actions/${actionId}/reject`, { method: "POST" });
    const item = document.getElementById(`candidate-${actionId}`);
    if (item) {
      item.classList.add("candidate-item--ignored");
      item.querySelector(".candidate-actions").innerHTML = '<span class="candidate-done-label">已忽略</span>';
    }
  } catch (err) {
    showToast("操作失败：" + err.message);
    btn.disabled = false;
  }
}

async function changeBookCover(bookId) {
  if (!requireAuth("更换封面")) return;
  const book = state.books.find((item) => item.id === bookId);
  if (!book) return;

  const picker = document.createElement("input");
  picker.type = "file";
  picker.accept = "image/*";

  picker.addEventListener("change", async () => {
    const [file] = picker.files || [];
    if (!file) return;
    const version = stateVersion;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      const payload = await apiFetch(
        "/api/upload-image",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dataUrl, filename: file.name }),
        },
        true
      );
      const coverImageUrl = payload.url || "";
      if (!coverImageUrl) {
        showToast("封面上传失败，请重试");
        return;
      }
      const updated = { ...book, coverImageUrl, updatedAt: new Date().toISOString() };
      await confirmStateSave({ books: state.books.map((item) => item.id === bookId ? updated : item) }, { version });
      render();
      showToast("封面已更新");
    } catch (error) {
      showToast(error.message || "封面更新失败");
    }
  });

  picker.click();
}

async function addQuote(formData) {
  if (!requireAuth("保存摘抄")) return;

  const existingId = String(formData.get("id") || "").trim();
  const bookId = String(formData.get("bookId"));
  const content = normalizeOcrText(formData.get("content"));
  if (!bookId) { showToast("先选择一本书"); return; }

  const pendingImage = pendingQuoteImage;
  const existingQuote = existingId ? state.quotes.find((q) => q.id === existingId) : null;
  if (!content && !pendingImage && !existingQuote?.imageUrl) {
    showToast("请输入内容，或先拍照保存图片草稿");
    return;
  }
  let quoteId = existingId;
  const version = stateVersion;
  const quotes = [...state.quotes];

  if (existingId) {
    const idx = state.quotes.findIndex((q) => q.id === existingId);
    if (idx < 0) { showToast("找不到该摘抄"); return; }
    quotes[idx] = {
      ...quotes[idx],
      bookId,
      page: Number(formData.get("page")) || 0,
      kind: String(formData.get("kind")),
      content,
      reflection: String(formData.get("reflection")).trim(),
      tags: normalizeTags(formData.get("tags")),
      ocrStatus: content && quotes[idx].ocrStatus === "pending" ? "done" : quotes[idx].ocrStatus,
    };
  } else {
    quoteId = createId("quote");
    quotes.unshift({
      id: quoteId,
      bookId,
      page: Number(formData.get("page")) || 0,
      kind: String(formData.get("kind")),
      content,
      reflection: String(formData.get("reflection")).trim(),
      tags: normalizeTags(formData.get("tags")),
      imageUrl: "",
      ocrSource: pendingImage?.ocrSource || "",
      ocrStatus: "",
      createdAt: new Date().toISOString(),
    });
  }

  try {
    let imageUploadFailed = false;
    try {
      const uploadedUrl = await uploadQuoteImage(pendingImage);
      if (uploadedUrl) {
        const quote = quotes.find((q) => q.id === quoteId);
        if (quote) {
          quote.imageUrl = uploadedUrl;
          quote.ocrSource = pendingImage?.ocrSource || quote.ocrSource || "";
        }
      }
    } catch {
      imageUploadFailed = true;
    }
    if (imageUploadFailed && !content && !existingQuote?.imageUrl) {
      showToast("图片没有上传，摘抄未保存；请重试");
      return;
    }
    await confirmStateSave({ quotes }, { version });
    if (quoteDialogIsNew) lastQuoteBookId = bookId;
    // Only a confirmed save can turn the provisional OCR card into a real card.
    ocrProvisionalQuoteId = "";
    closeDialog(els.quoteDialog);
    resetQuoteDraft();
    activateTab("quote");
    renderHero();
    renderSummary();
    renderQuotes();
    if (isTabActive("connections")) renderConnections();
    if (isTabActive("books")) renderBooks();
    if (imageUploadFailed) {
      showToast(existingId ? "摘抄已更新，图片上传失败可补图" : "摘抄已保存，图片上传失败可补图");
    } else {
      showToast(existingId ? "摘抄已更新" : "摘抄卡片已保存");
    }
  } catch (error) {
    showToast(error.message);
  }
}

function exportData() {
  if (!requireAuth("导出数据")) return;
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `paper-reading-backup-${currentUser.username}-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

async function loadPlanInfo() {
  if (!authToken || !els.planSummary) return;
  try {
    const info = await apiFetch("/api/account/plan");
    renderPlanSummary(info);
  } catch (error) {
    // Plan info is non-critical; just log and hide the badge.
    console.debug?.("loadPlanInfo failed:", error.message);
    els.planSummary.hidden = true;
  }
}

function renderPlanSummary(info) {
  if (!els.planSummary || !info) return;
  const chatUsage = info.usage?.chat;
  const ocrUsage = info.usage?.ocr;
  const bookText = info.bookCap
    ? `${info.bookCount}/${info.bookCap} 本`
    : `${info.bookCount} 本（无限）`;
  const chatText = chatUsage
    ? `今日 ${chatUsage.day_count}/${chatUsage.day_limit}`
    : "—";
  const ocrText = ocrUsage
    ? `今日 ${ocrUsage.day_count}/${ocrUsage.day_limit}`
    : "—";
  const upgradeBtn = info.plan === "free"
    ? '<button type="button" class="button button-primary button-small" id="planUpgradeBtn">升级 Plus</button>'
    : "";
  els.planSummary.innerHTML = `
    <div class="plan-row">
      <span class="plan-badge plan-badge--${info.plan}">${info.planLabel}</span>
      ${upgradeBtn}
    </div>
    <div class="plan-stats">
      <div><strong>书架</strong>${bookText}</div>
      <div><strong>AI 对话</strong>${chatText}</div>
      <div><strong>OCR 识别</strong>${ocrText}</div>
    </div>
  `;
  els.planSummary.hidden = false;
  const btn = els.planSummary.querySelector("#planUpgradeBtn");
  if (btn) btn.addEventListener("click", () => startUpgradeFlow(btn));
}

async function startUpgradeFlow(btn) {
  if (btn) {
    btn.disabled = true;
    btn.textContent = "跳转中…";
  }
  try {
    const result = await apiFetch("/api/billing/checkout", { method: "POST" });
    if (result?.url) {
      location.href = result.url;
      return;
    }
    throw new Error("missing_checkout_url");
  } catch (error) {
    if (error?.message?.includes("not_configured") || /503/.test(error?.message || "")) {
      showToast("Plus 升级即将上线，敬请期待 ✨");
    } else {
      showToast(error.message || "无法跳转支付页");
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "升级 Plus";
    }
  }
}

async function exportAccount() {
  if (!requireAuth("导出账号数据")) return;
  try {
    const response = await fetch(buildApiUrl("/api/account/export"), {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || `HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `paper-reading-export-${currentUser.username}-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("完整账号数据已导出");
  } catch (error) {
    showToast(error.message);
  }
}

function deleteAccount() {
  if (!requireAuth("注销账号")) return;
  const expected = currentUser?.username || "";
  showConfirmDialog({
    message:
      `注销账号将永久删除你的所有书籍、记录、摘抄、对话和上传图片，且不可恢复。\n` +
      `请在下方输入用户名「${expected}」确认。`,
    confirmLabel: "永久注销",
    inputConfig: { placeholder: `输入「${expected}」` },
    onConfirm: async (typed) => {
      if (typed !== expected) {
        showToast("用户名不匹配，已取消");
        return;
      }
      try {
        await apiFetch("/api/account", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmUsername: expected }),
        }, true);
        setAuthToken("");
        currentUser = null;
        state = normalizeStateShape(initialState);
        remoteLogs = [];
        render();
        dispatchUserChange();
        activateTab("me");
        showToast("账号已注销");
      } catch (error) {
        showToast(error.message);
      }
    },
  });
}

// Two export formats exist (OPT-040): the lightweight "导出书单备份"
// (exportData) dumps `state` with fields at the top level, while the full
// "完整账号导出（GDPR）" (GET /api/account/export) nests state under `.state`
// and carries an `exportFormat` marker. Detect and unwrap so BOTH files
// restore correctly — otherwise the GDPR file's top-level `books` etc. read as
// undefined and the import silently overwrites the account with empty state.
function resolveImportedState(parsed) {
  const looksLikeFullExport =
    parsed &&
    typeof parsed.state === "object" &&
    parsed.state &&
    (parsed.exportFormat !== undefined || !Array.isArray(parsed.books));
  const source = (looksLikeFullExport ? parsed.state : parsed) || {};
  return normalizeStateShape({
    books: Array.isArray(source.books) ? source.books : [],
    sessions: Array.isArray(source.sessions) ? source.sessions : [],
    quotes: Array.isArray(source.quotes) ? source.quotes : [],
    chatHistories:
      typeof source.chatHistories === "object" && source.chatHistories
        ? source.chatHistories
        : Array.isArray(source.chatHistory)
          ? { "__general__": source.chatHistory }
          : {},
    chatContexts: typeof source.chatContexts === "object" && source.chatContexts ? source.chatContexts : {},
    connections: Array.isArray(source.connections) ? source.connections : [],
    customQuoteTags: Array.isArray(source.customQuoteTags) ? source.customQuoteTags : [],
    memories: Array.isArray(source.memories) ? source.memories : [],
  });
}

function stateContentCount(s) {
  if (!s) return 0;
  return (
    (Array.isArray(s.books) ? s.books.length : 0) +
    (Array.isArray(s.sessions) ? s.sessions.length : 0) +
    (Array.isArray(s.quotes) ? s.quotes.length : 0) +
    (Array.isArray(s.connections) ? s.connections.length : 0) +
    Object.keys(s.chatHistories || {}).length +
    (Array.isArray(s.customQuoteTags) ? s.customQuoteTags.length : 0) +
    (Array.isArray(s.memories) ? s.memories.length : 0)
  );
}

// Import replaces the whole account, so its success gets a prominent,
// must-dismiss dialog with a per-type summary (OPT-041) — the bottom-corner
// toast was too easy to miss. Falls back to a toast if the dialog is absent.
function showImportResult(s) {
  const rows = [
    ["书籍", "本", Array.isArray(s.books) ? s.books.length : 0],
    ["摘抄", "条", Array.isArray(s.quotes) ? s.quotes.length : 0],
    ["记录", "条", Array.isArray(s.sessions) ? s.sessions.length : 0],
    ["关联", "条", Array.isArray(s.connections) ? s.connections.length : 0],
    ["自定义摘抄标签", "个", Array.isArray(s.customQuoteTags) ? s.customQuoteTags.length : 0],
    ["长期记忆", "条", Array.isArray(s.memories) ? s.memories.length : 0],
  ];
  if (!els.importResultDialog || !els.importResultList) {
    showToast("数据已导入");
    return;
  }
  els.importResultList.innerHTML = rows
    .map(
      ([label, unit, n]) =>
        `<li><span class="import-result-label">${label}</span><span class="import-result-count">${n} ${unit}</span></li>`
    )
    .join("");
  els.importResultDialog.showModal();
}

function importData(file) {
  if (!requireAuth("导入数据")) return;
  const reader = new FileReader();
  reader.onload = async () => {
    let resolved;
    try {
      resolved = resolveImportedState(JSON.parse(String(reader.result)));
    } catch (error) {
      showToast("文件解析失败，请选择有效的备份 JSON");
      return;
    }
    const applyImport = async () => {
      try {
        await confirmStateSave(resolved);
        render();
        showImportResult(state);
      } catch (error) {
        showToast(error.message || "导入失败");
      }
    };
    // Footgun guard (OPT-040): an unrecognized / wrong-format file resolves to
    // empty content; applied blindly it would wipe a non-empty account. Require
    // explicit confirmation instead of silently overwriting with nothing.
    if (stateContentCount(resolved) === 0 && stateContentCount(state) > 0) {
      showConfirmDialog({
        message: "该文件未识别到任何书单 / 摘抄 / 记录 / 自定义摘抄标签 / 长期记忆，导入将清空当前账号的全部数据。确定继续？",
        confirmLabel: "仍要清空导入",
        onConfirm: applyImport,
      });
      return;
    }
    // Decrease guard (OPT-043): importing an older backup silently shrinks
    // counts in one or more categories — the most common real data-loss
    // scenario (bug-274). Require explicit confirmation listing what will be lost.
    const _categoryLabels = {
      books: "书籍",
      quotes: "摘抄",
      sessions: "记录",
      connections: "关联",
      chatHistories: "聊天记录",
      customQuoteTags: "自定义摘抄标签",
      memories: "长期记忆",
    };
    const _losses = Object.entries(_categoryLabels)
      .map(([key, label]) => {
        const cur = Array.isArray(state[key]) ? state[key].length : Object.keys(state[key] || {}).length;
        const inc = Array.isArray(resolved[key]) ? resolved[key].length : Object.keys(resolved[key] || {}).length;
        return inc < cur ? `${label} ${cur - inc} 条` : null;
      })
      .filter(Boolean);
    if (_losses.length > 0) {
      showConfirmDialog({
        message: `导入备份后将丢失：${_losses.join("、")}。确定用这份备份覆盖当前数据？`,
        confirmLabel: "确认覆盖（将丢失上述数据）",
        onConfirm: applyImport,
      });
      return;
    }
    await applyImport();
  };
  reader.readAsText(file);
}

// OPT-001: generate the import template client-side with the same SheetJS
// build used for parsing, so the downloaded headers always match what
// importExcel() actually reads.
function downloadExcelTemplate() {
  if (!window.XLSX) {
    showToast("Excel 解析库未加载，请刷新后重试");
    return;
  }
  const headers = ["书名", "作者", "状态", "标签", "总页数", "开始时间", "完成时间", "译者", "简介", "喜欢程度", "读后感"];
  const example = ["示例：百年孤独", "加西亚·马尔克斯", "阅读中", "小说,拉美文学", 360, "2026-06-01", "", "范晔", "布恩迪亚家族七代人的故事", "5", ""];
  const sheet = window.XLSX.utils.aoa_to_sheet([headers, example]);
  sheet["!cols"] = headers.map((h) => ({ wch: h === "书名" || h === "简介" ? 24 : 12 }));
  const workbook = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(workbook, sheet, "书单");
  window.XLSX.writeFile(workbook, "书单导入模板.xlsx");
  showToast("模板已下载，填好后回来选择文件导入");
}

async function importExcel(file) {
  if (!requireAuth("导入 Excel")) return;
  if (!window.XLSX) {
    showToast("Excel 解析库未加载，请刷新后重试");
    return;
  }
  try {
    const buffer = await file.arrayBuffer();
    const workbook = window.XLSX.read(buffer, { type: "array" });
    const firstSheetName = workbook.SheetNames?.[0];
    if (!firstSheetName) {
      showToast("Excel 里没有可读取的工作表");
      return;
    }
    const rows = window.XLSX.utils.sheet_to_json(workbook.Sheets[firstSheetName], { defval: "" });
    if (!rows.length) {
      showToast("Excel 没有数据行");
      return;
    }

    // Track seen books (existing + already-imported rows) for wildcard-aware
    // duplicate detection — a plain signature Set can't express empty-author matches.
    const books = [...state.books];
    const seenBooks = books.map((book) => ({ title: book.title, author: book.author || "" }));
    let imported = 0;

    for (const row of rows) {
      const title = String(getRowField(row, ["书名", "图书名称", "title", "Title"])).trim();
      if (!title) continue;
      // Skip the template's example row if the user forgot to delete it.
      if (title.startsWith("示例：")) continue;
      const author = String(getRowField(row, ["作者", "author", "Author"])).trim();
      if (seenBooks.some((book) => isSameBook(title, author, book.title, book.author))) continue;

      const startedAt = parseExcelDateToIso(getRowField(row, ["开始阅读时间", "开始时间", "startedAt", "startDate"]));
      const finishedAt = parseExcelDateToIso(getRowField(row, ["阅读完时间", "完成时间", "finishedAt", "endDate"]));
      const status = normalizeBookStatus(getRowField(row, ["状态", "status", "Status"]), startedAt, finishedAt);

      const notesParts = [];
      const intro = String(getRowField(row, ["内容简介", "简介", "notes", "备注"])).trim();
      const translator = String(getRowField(row, ["译者", "translator"])).trim();
      if (translator) notesParts.push(`译者：${translator}`);
      if (intro) notesParts.push(`简介：${intro}`);

      const ratingRaw = String(getRowField(row, ["喜欢程度", "评分", "rating"])).trim();
      const rating = Math.min(5, Math.max(0, Math.round(Number(ratingRaw) || 0)));
      const review = String(getRowField(row, ["读后感", "review"])).trim();

      const now = new Date().toISOString();
      books.unshift({
        id: createId("book"),
        title,
        author,
        totalPages: Number(getRowField(row, ["总页数", "页数", "totalPages"])) || 0,
        currentPage: 0,
        status,
        tags: normalizeTags(getRowField(row, ["类别", "标签", "tags"])),
        notes: notesParts.join("\n"),
        review,
        reviewIsAi: false,
        rating,
        coverImageUrl: "",
        createdAt: now,
        updatedAt: now,
        startedAt,
        finishedAt,
        lastReadAt: startedAt,
      });
      seenBooks.push({ title, author });
      imported += 1;
    }

    if (!imported) {
      showToast("未导入新书（可能都已存在或表格缺少书名列）");
      return;
    }
    await confirmStateSave({ books });
    render();
    showToast(`Excel 导入成功：新增 ${imported} 本`);
  } catch (error) {
    showToast(`Excel 导入失败：${error.message || "未知错误"}`);
  }
}

// 极简 CSV 解析（RFC4180 风格）：处理引号包裹、字段内逗号/换行、"" 转义、UTF-8 BOM。
// 豆瓣短评可能含逗号/换行, 故不能简单 split(",")。返回 string[][]。
function parseCsv(text) {
  let s = String(text || "");
  if (s.charCodeAt(0) === 0xfeff) s = s.slice(1); // 去 BOM
  const rows = [];
  let row = [], field = "", inQuotes = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQuotes) {
      if (c === '"') {
        if (s[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
      } else { field += c; }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field); field = "";
    } else if (c === "\n") {
      row.push(field); rows.push(row); row = []; field = "";
    } else if (c !== "\r") {
      field += c;
    }
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}

// 从豆瓣「读过」导出的 CSV 回填已有书的空缺字段（评分/读完日期/读后感），匹配不到则新增。
// 冲突策略：只填空缺——绝不覆盖你已手填/已生成的字段(OPT-105)。
async function importDoubanCsv(file) {
  if (!requireAuth("导入豆瓣")) return;
  try {
    const rows = parseCsv(await file.text()).filter((r) => r.some((c) => String(c).trim() !== ""));
    if (rows.length < 2) { showToast("CSV 没有数据行"); return; }
    const header = rows[0].map((h) => String(h).trim());
    const col = (aliases) => header.findIndex((h) => aliases.includes(h));
    const iTitle = col(["书名", "标题", "title", "Title"]);
    if (iTitle < 0) { showToast("CSV 首行缺「书名」列"); return; }
    const iAuthor = col(["作者", "author"]);
    const iRating = col(["我的评分", "评分", "喜欢程度", "rating"]);
    const iDate = col(["读过日期", "读完日期", "完成时间", "finishedAt"]);
    const iComment = col(["我的短评", "短评", "comment"]);
    const get = (r, i) => (i >= 0 ? String(r[i] || "").trim() : "");

    const books = state.books.map((book) => ({ ...book }));
    let updated = 0, created = 0;
    const now = new Date().toISOString();
    for (const r of rows.slice(1)) {
      const title = get(r, iTitle);
      if (!title || title.startsWith("示例：")) continue;
      const author = get(r, iAuthor);
      const rating = Math.min(5, Math.max(0, Math.round(Number(get(r, iRating)) || 0)));
      const finishedAt = parseExcelDateToIso(get(r, iDate)) || "";
      const doubanComment = get(r, iComment); // 豆瓣「短评」→ 独立字段, 与 AI/手写「读后感」分开并存

      const existing = books.find((b) => isSameBook(title, author, b.title, b.author));
      if (existing) {
        let touched = false;
        if (rating && !(existing.rating > 0)) { existing.rating = rating; touched = true; }
        if (finishedAt && !existing.finishedAt) { existing.finishedAt = finishedAt; touched = true; }
        if (doubanComment && !String(existing.doubanComment || "").trim()) {
          existing.doubanComment = doubanComment; touched = true; // 不碰 review, 读后感与短评并存
        }
        if (touched) { existing.updatedAt = now; updated += 1; }
      } else {
        books.unshift({
          id: createId("book"), title, author,
          totalPages: 0, currentPage: 0, status: "finished", // 豆瓣「读过」= 已读完
          tags: [], notes: "", review: "", reviewIsAi: false, doubanComment, rating,
          coverImageUrl: "", createdAt: now, updatedAt: now,
          startedAt: "", finishedAt, lastReadAt: finishedAt,
        });
        created += 1;
      }
    }
    if (!updated && !created) { showToast("没有可导入的数据（可能都已填过，或书名列为空）"); return; }
    await confirmStateSave({ books });
    render();
    showToast(`豆瓣导入完成：回填 ${updated} 本、新增 ${created} 本`);
  } catch (error) {
    showToast(`豆瓣导入失败：${error.message || "未知错误"}`);
  }
}

// OPT-118: shelf photo -> many books. The confirm step is not optional polish:
// 2026-07-17 testing on real shelves showed the model inventing a whole book for
// a flat-lying spine it couldn't read (and reporting 0.70 confidence for it), so
// confidence gates the default checked state but never the entry's existence —
// the user is the filter. High-confidence rows start checked, the rest don't.
const SHELF_OCR_MAX_PX = 2000; // 1200 (the app default) blurs spine type past legibility
const SHELF_OCR_AUTO_CHECK_CONFIDENCE = 0.8;
let shelfOcrCandidates = [];
// OPT-126: guards against a second pick while the ~20s shelf OCR is still in
// flight. The trigger is a <label> wrapping a hidden file input, so without this
// the user can re-open the picker mid-request and fire a duplicate LLM call.
let shelfOcrRunning = false;

async function runShelfOcr(file) {
  if (!requireAuth("识别书架")) return;
  if (!file) return;
  // OPT-126: mirror runOcrFromImage/runBookOcr — a busy trigger + finally reset so
  // the 20s wait shows progress and can't be re-fired into a duplicate LLM call.
  if (shelfOcrRunning) return;
  shelfOcrRunning = true;
  const trigger = els.shelfOcrInput; // covers the whole label (inset:0); disabling it blocks the picker
  const label = trigger?.closest("label");
  if (trigger) trigger.disabled = true;
  if (label) { label.classList.add("is-busy"); label.setAttribute("aria-busy", "true"); }
  showToast("正在识别书架，约需 20 秒…");
  try {
    const imageDataUrl = await resizeImageToDataUrl(file, SHELF_OCR_MAX_PX);
    const data = await apiFetch("/api/books/shelf-ocr", {
      method: "POST",
      body: JSON.stringify({ imageDataUrl }),
    }, true);
    const books = Array.isArray(data?.books) ? data.books : [];
    if (!books.length) {
      showToast("没认出书名，换个角度让书脊正对镜头再试");
      return;
    }
    shelfOcrCandidates = books.map((b) => {
      const title = String(b.title || "").trim();
      const author = String(b.author || "").trim();
      const confidence = Number(b.confidence) || 0;
      const duplicate = state.books.some((x) => isSameBook(title, author, x.title, x.author));
      // Same title but the author didn't match is the signature of a translation
      // variant (「本吉·沃特豪斯」vs「本吉·沃特斯豪斯」) — the rules can't call it
      // either way, and fuzzy-matching names would risk silently merging 余华 with
      // 余桦. So surface the near-miss and let the reader decide, which is what
      // this dialog is for. Genuinely different same-title books land here too;
      // seeing 「可能与《活着》重复」costs a glance, a silent merge costs a book.
      const nearMiss = duplicate
        ? null
        : state.books.find((x) => titlesAreSame(title, x.title));
      return {
        title,
        author,
        confidence,
        duplicate,
        possibleDuplicateOf: nearMiss ? { title: nearMiss.title, author: nearMiss.author || "" } : null,
        // Already-owned and maybe-owned books stay unchecked so a re-scan can't
        // re-add them by default.
        checked: !duplicate && !nearMiss && confidence >= SHELF_OCR_AUTO_CHECK_CONFIDENCE,
      };
    });
    renderShelfOcrList();
    els.shelfOcrDialog?.showModal(); // 已在上方 requireAuth 过，无需 openDialog 再拦一次
  } catch (error) {
    showToast(`识别失败：${error.message || "未知错误"}`);
  } finally {
    shelfOcrRunning = false;
    if (trigger) trigger.disabled = false;
    if (label) { label.classList.remove("is-busy"); label.removeAttribute("aria-busy"); }
  }
}

function renderShelfOcrList() {
  if (!els.shelfOcrList) return;
  const dupes = shelfOcrCandidates.filter((c) => c.duplicate).length;
  const maybes = shelfOcrCandidates.filter((c) => c.possibleDuplicateOf).length;
  const low = shelfOcrCandidates.filter(
    (c) => !c.duplicate && !c.possibleDuplicateOf && c.confidence < SHELF_OCR_AUTO_CHECK_CONFIDENCE
  ).length;
  if (els.shelfOcrSummary) {
    const parts = [`认出 ${shelfOcrCandidates.length} 本`];
    if (dupes) parts.push(`${dupes} 本书单里已有（默认不选）`);
    if (maybes) parts.push(`${maybes} 本可能重复（默认不选，请核对）`);
    if (low) parts.push(`${low} 本把握不大（默认不选，请核对）`);
    els.shelfOcrSummary.textContent = parts.join(" · ");
  }
  els.shelfOcrList.innerHTML = shelfOcrCandidates
    .map((c, i) => {
      const level = c.duplicate || c.possibleDuplicateOf
        ? "dupe"
        : (c.confidence >= SHELF_OCR_AUTO_CHECK_CONFIDENCE ? "high" : (c.confidence >= 0.5 ? "mid" : "low"));
      const note = c.duplicate
        ? "书单已有"
        : (c.possibleDuplicateOf
          ? `可能重复：${normalizeBookTitle(c.possibleDuplicateOf.title)}${c.possibleDuplicateOf.author ? ` / ${c.possibleDuplicateOf.author}` : ""}`
          : (level === "high" ? "" : "请核对"));
      // Title gets its own full-width row: side by side with the author it was
      // cut off mid-name on a phone, which defeats the point of a confirm step.
      return `<label class="shelf-ocr-row" data-level="${level}">
        <input type="checkbox" data-shelf-index="${i}"${c.checked ? " checked" : ""} />
        <span class="shelf-ocr-fields">
          <input type="text" class="shelf-ocr-title" data-shelf-title="${i}" value="${escapeHtml(c.title)}" aria-label="书名" />
          <span class="shelf-ocr-sub">
            <input type="text" class="shelf-ocr-author" data-shelf-author="${i}" value="${escapeHtml(c.author)}" placeholder="作者" aria-label="作者" />
            ${note ? `<span class="shelf-ocr-note">${note}</span>` : ""}
          </span>
        </span>
      </label>`;
    })
    .join("");
}

async function confirmShelfOcr() {
  if (!requireAuth("加入书单")) return;
  const picked = shelfOcrCandidates.filter((c) => c.checked && c.title.trim());
  if (!picked.length) {
    showToast("没有勾选任何书");
    return;
  }
  const status = els.shelfOcrStatus?.value || "wishlist";
  const now = new Date().toISOString();
  const books = [...state.books];
  let created = 0, skipped = 0;
  for (const c of picked) {
    const title = c.title.trim();
    const author = c.author.trim();
    // Re-check against live state: the user may have edited a title into an
    // existing book, and picked rows can collide with each other.
    if (books.some((x) => isSameBook(title, author, x.title, x.author))) {
      skipped += 1;
      continue;
    }
    books.unshift({
      id: createId("book"), title, author,
      totalPages: 0, currentPage: 0, status,
      tags: [], notes: "", review: "", reviewIsAi: false, doubanComment: "", rating: 0,
      coverImageUrl: "", createdAt: now, updatedAt: now,
      startedAt: status === "wishlist" ? "" : now,
      finishedAt: status === "finished" ? now : "",
      lastReadAt: status === "wishlist" ? "" : now,
    });
    created += 1;
  }
  if (!created) {
    showToast("勾选的书书单里都已有");
    return;
  }
  try {
    await confirmStateSave({ books });
    render();
    closeDialog(els.shelfOcrDialog);
    shelfOcrCandidates = [];
    showToast(skipped ? `已加入 ${created} 本，跳过 ${skipped} 本已有的` : `已加入 ${created} 本`);
  } catch (error) {
    showToast(`未加入书单：${error.message}。勾选已保留，可重试。`);
  }
}

async function clearLogs() {
  if (!requireAuth("清空日志")) return;
  try {
    await apiFetch("/api/model-logs", { method: "DELETE" }, true);
    remoteLogs = [];
    renderModelLogs();
    showToast("模型日志已清空");
  } catch (error) {
    showToast(error.message);
  }
}

async function resizeImageToDataUrl(file, maxPx = 1200, quality = 0.85) {
  // Step 1: FileReader gives us a data URL the browser can always decode (works on iOS Safari)
  const rawDataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("FileReader failed"));
    reader.readAsDataURL(file);
  });
  // Step 2: Load into offscreen Image to get dimensions (memory decode, not DOM display)
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Image decode failed"));
    el.src = rawDataUrl;
  });
  // Step 3: Draw at reduced size on canvas and export as small JPEG (~100-300 KB)
  const scale = Math.min(1, maxPx / Math.max(img.naturalWidth || maxPx, img.naturalHeight || maxPx));
  const w = Math.max(1, Math.round((img.naturalWidth || maxPx) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || maxPx) * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

function quoteCropImageForTarget(target) {
  return target === "second" ? pendingQuoteImage2 : pendingQuoteImage;
}

function renderQuoteCropFrame() {
  if (!quoteCropState || !els.quoteCropFrame) return;
  const { x, y, width, height } = quoteCropState.crop;
  Object.assign(els.quoteCropFrame.style, {
    left: `${x * 100}%`, top: `${y * 100}%`, width: `${width * 100}%`, height: `${height * 100}%`,
  });
}

function setQuoteCrop(crop) {
  if (!quoteCropState) return;
  const min = 0.1;
  const width = Math.min(1, Math.max(min, Number(crop.width) || min));
  const height = Math.min(1, Math.max(min, Number(crop.height) || min));
  const x = Math.min(Math.max(0, Number(crop.x) || 0), 1 - width);
  const y = Math.min(Math.max(0, Number(crop.y) || 0), 1 - height);
  quoteCropState.crop = { x, y, width, height };
  renderQuoteCropFrame();
}

function quoteCropFromRenderedRects(frameRect, imageRect, fallbackCrop) {
  if (!frameRect || !imageRect || !imageRect.width || !imageRect.height) return fallbackCrop;
  return {
    x: (frameRect.left - imageRect.left) / imageRect.width,
    y: (frameRect.top - imageRect.top) / imageRect.height,
    width: frameRect.width / imageRect.width,
    height: frameRect.height / imageRect.height,
  };
}

async function openQuoteImageCrop(target = "first") {
  const image = quoteCropImageForTarget(target);
  if (!image) { showToast("先拍照或选择一张图片"); return; }
  let sourceDataUrl = image.originalDataUrl || quoteImageDataUrl(image) || resolveImageUrl(image.savedUrl || "");
  if (!sourceDataUrl && image.compressionPromise) sourceDataUrl = await image.compressionPromise;
  if (!sourceDataUrl) { showToast("图片还在处理中，请稍候…"); return; }
  if (!image.originalDataUrl) image.originalDataUrl = sourceDataUrl;
  quoteCropState = {
    target,
    sourceDataUrl: image.originalDataUrl,
    crop: image.cropRect || { x: 0.04, y: 0.04, width: 0.92, height: 0.92 },
    drag: null,
  };
  if (els.quoteCropImage) {
    els.quoteCropImage.onload = () => renderQuoteCropFrame();
    els.quoteCropImage.src = quoteCropState.sourceDataUrl;
  }
  els.quoteCropDialog?.showModal();
}

function startQuoteCropDrag(event) {
  if (!quoteCropState || !els.quoteCropImage) return;
  const bounds = els.quoteCropImage.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  event.preventDefault();
  const resizeHandle = event.target.closest("[data-crop-resize]");
  quoteCropState.drag = {
    mode: resizeHandle?.dataset.cropResize || "move",
    startX: event.clientX,
    startY: event.clientY,
    startCrop: { ...quoteCropState.crop },
    bounds,
  };
  els.quoteCropFrame?.setPointerCapture?.(event.pointerId);
}

function resizeQuoteCropFromTopLeft(startCrop, dx, dy) {
  const min = 0.1;
  const right = startCrop.x + startCrop.width;
  const bottom = startCrop.y + startCrop.height;
  const x = Math.min(right - min, Math.max(0, startCrop.x + dx));
  const y = Math.min(bottom - min, Math.max(0, startCrop.y + dy));
  return { x, y, width: right - x, height: bottom - y };
}

function moveQuoteCropDrag(event) {
  const drag = quoteCropState?.drag;
  if (!drag || !quoteCropState) return;
  const dx = (event.clientX - drag.startX) / drag.bounds.width;
  const dy = (event.clientY - drag.startY) / drag.bounds.height;
  if (drag.mode === "bottom-right") {
    setQuoteCrop({ ...drag.startCrop, width: drag.startCrop.width + dx, height: drag.startCrop.height + dy });
  } else if (drag.mode === "top-left") {
    setQuoteCrop(resizeQuoteCropFromTopLeft(drag.startCrop, dx, dy));
  } else {
    setQuoteCrop({ ...drag.startCrop, x: drag.startCrop.x + dx, y: drag.startCrop.y + dy });
  }
}

function stopQuoteCropDrag() {
  if (quoteCropState) quoteCropState.drag = null;
}

function resetQuoteCropSelection() {
  setQuoteCrop({ x: 0, y: 0, width: 1, height: 1 });
}

async function applyQuoteImageCrop() {
  if (!quoteCropState) return;
  const image = quoteCropImageForTarget(quoteCropState.target);
  if (!image) return;
  const source = await new Promise((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error("Image decode failed"));
    element.src = quoteCropState.sourceDataUrl;
  }).catch(() => null);
  if (!source) { showToast("裁剪失败，请重新选择图片"); return; }
  const naturalWidth = source.naturalWidth || source.width;
  const naturalHeight = source.naturalHeight || source.height;
  // 用真实渲染的 <img> 与选框边界换算。iOS 上 dialog/grid 的容器高度可能和
  // 图片实际绘制高度不同；不能再假设 stage 的比例就是图片像素比例。
  const crop = quoteCropFromRenderedRects(
    els.quoteCropFrame?.getBoundingClientRect?.(),
    els.quoteCropImage?.getBoundingClientRect?.(),
    quoteCropState.crop
  );
  setQuoteCrop(crop);
  const { x, y, width, height } = quoteCropState.crop;
  const sx = Math.round(x * naturalWidth);
  const sy = Math.round(y * naturalHeight);
  const sw = Math.max(1, Math.round(width * naturalWidth));
  const sh = Math.max(1, Math.round(height * naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  canvas.getContext("2d").drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
  const croppedDataUrl = canvas.toDataURL("image/jpeg", QUOTE_IMAGE_QUALITY);
  if (quoteCropState.target === "first") setSecondPageOcrRetry(null);
  image.cropDataUrl = croppedDataUrl;
  image.dataUrl = croppedDataUrl;
  image.cropRect = { ...quoteCropState.crop };
  closeDialog(els.quoteCropDialog);
  renderImagePreview();
  showToast("已裁剪，将用于识别和保存");
}

function buildOcrRequestOptions(dataUrl, metadata) {
  // Send compressed bytes directly when the browser supports Blob/atob. Keep
  // JSON data-url fallback for older WebViews and the test harness.
  const hasImageData = typeof dataUrl === "string" && dataUrl.startsWith("data:");
  try {
    if (hasImageData && typeof Blob !== "undefined" && typeof atob === "function") {
      const [header, encoded] = String(dataUrl).split(",", 2);
      const mimeType = header.match(/^data:([^;]+)/i)?.[1] || "image/jpeg";
      const binary = atob(encoded || "");
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      return {
        headers: {
          "Content-Type": "application/octet-stream",
          "X-OCR-Metadata": encodeURIComponent(JSON.stringify({ ...metadata, contentType: mimeType })),
        },
        body: new Blob([bytes], { type: mimeType }),
      };
    }
  } catch (error) {
    console.debug?.("binary OCR upload unavailable, using JSON fallback:", error.message);
  }
  return {
    headers: { "Content-Type": "application/json" },
    // No image bytes = re-OCR reusing an already-uploaded imageUrl (edit mode).
    // Sending a 0-byte blob body would make the backend treat it as an empty
    // new image and clobber the saved one — keep imageDataUrl empty instead so
    // the server falls back to loading the saved image.
    body: JSON.stringify({ ...metadata, imageDataUrl: hasImageData ? dataUrl : "" }),
  };
}

async function handleQuoteImageChange(file) {
  setSecondPageOcrRetry(null);
  if (pendingQuoteImage?.objectUrl) URL.revokeObjectURL(pendingQuoteImage.objectUrl);
  if (!file) {
    pendingQuoteImage = null;
    renderImagePreview();
    return;
  }
  // Show preview immediately via objectUrl (blob URLs render reliably on iOS Safari)
  const objectUrl = URL.createObjectURL(file);
  const image = { name: file.name, objectUrl, dataUrl: null, originalDataUrl: null, cropDataUrl: null, ocrSource: "" };
  pendingQuoteImage = image;
  renderImagePreview();
  showToast("图片已载入，可以直接保存，也可以先做 OCR");
  // Compress in background — needed for OCR/upload
  const compressionPromise = resizeImageToDataUrl(file, QUOTE_IMAGE_MAX_PX, QUOTE_IMAGE_QUALITY);
  image.compressionPromise = compressionPromise;
  compressionPromise.then((dataUrl) => {
    if (pendingQuoteImage === image) {
      image.originalDataUrl = dataUrl;
      if (!image.cropDataUrl) image.dataUrl = dataUrl;
      renderImagePreview();
    }
  }).catch(() => {});
}

async function handleQuoteImage2Change(file) {
  setSecondPageOcrRetry(null);
  if (pendingQuoteImage2?.objectUrl) URL.revokeObjectURL(pendingQuoteImage2.objectUrl);
  if (!file) {
    pendingQuoteImage2 = null;
    renderImagePreview();
    return;
  }
  const objectUrl = URL.createObjectURL(file);
  const image = { name: file.name, objectUrl, dataUrl: null, originalDataUrl: null, cropDataUrl: null, ocrSource: "" };
  pendingQuoteImage2 = image;
  renderImagePreview();
  const compressionPromise = resizeImageToDataUrl(file, QUOTE_IMAGE_MAX_PX, QUOTE_IMAGE_QUALITY);
  image.compressionPromise = compressionPromise;
  compressionPromise.then((dataUrl) => {
    if (pendingQuoteImage2 === image) {
      image.originalDataUrl = dataUrl;
      if (!image.cropDataUrl) image.dataUrl = dataUrl;
      renderImagePreview();
    }
  }).catch(() => {});
}

async function loadQuoteImageSelection(files) {
  const selected = Array.from(files || []).slice(0, 2);
  if (!selected.length) return 0;
  await handleQuoteImageChange(selected[0]);
  if (selected[1]) {
    await handleQuoteImage2Change(selected[1]);
    showToast("已载入 2 张图片，OCR 将按两页拼接内容");
  }
  return selected.length;
}

function setSecondPageOcrRetry(retry) {
  secondPageOcrRetry = retry;
  const button = document.getElementById("retrySecondPageOcrBtn");
  if (button) {
    button.hidden = !retry;
    button.classList?.toggle("is-hidden", !retry);
  }
}

async function recognizeSecondPage(image, bookId) {
  let dataUrl = quoteImageDataUrl(image);
  if (!dataUrl && image?.compressionPromise) dataUrl = await image.compressionPromise;
  if (!dataUrl) throw new Error("照片无法读取，请重新选择");
  const upload = buildOcrRequestOptions(dataUrl, { bookId, engine: "fast", previewOnly: true });
  const data = await apiFetch("/api/quotes/ocr", {
    method: "POST",
    headers: upload.headers,
    body: upload.body,
  }, true);
  const text = String(data.recognizedText || "").trim();
  if (!text) throw new Error("未识别到文字");
  return text;
}

function showTwoPageOcrResult(firstPageText, secondPageText, firstPageRecognized) {
  const pageBreak = endsWithSentencePunctuation(firstPageText) ? "\n\n" : "";
  els.quoteContent.value = [firstPageText, secondPageText].filter(Boolean).join(pageBreak);
  renderOcrLineSelector(firstPageText, secondPageText);
  els.ocrStatus.textContent = firstPageRecognized ? "两页识别完成，文字已拼接。" : "第 2 页识别完成，第 1 页未识别到文字。";
  showToast(els.ocrStatus.textContent);
}

function setOcrRecognitionBusy(busy) {
  els.ocrButton.disabled = busy;
  if (els.aiOcrButton) els.aiOcrButton.disabled = busy;
  const retryButton = document.getElementById("retrySecondPageOcrBtn");
  if (retryButton) retryButton.disabled = busy;
}

async function retrySecondPageOcr() {
  if (els.ocrButton.disabled || !secondPageOcrRetry || !requireAuth("执行 OCR")) return;
  const retry = secondPageOcrRetry;
  const sameDraft = () => secondPageOcrRetry === retry && els.quoteDialog?.open !== false
    && pendingQuoteImage2 === retry.image && pendingQuoteImage === retry.firstImage
    && els.quoteForm.querySelector('[name="bookId"]')?.value === retry.bookId
    && (els.quoteForm.querySelector('[name="id"]')?.value || "") === retry.quoteId;
  if (!sameDraft()) return setSecondPageOcrRetry(null);
  setOcrRecognitionBusy(true);
  els.ocrStatus.textContent = "正在重试第 2 页…";
  try {
    const text = await recognizeSecondPage(retry.image, retry.bookId);
    if (!sameDraft()) return;
    const currentText = normalizeOcrText(els.quoteContent.value);
    showTwoPageOcrResult(currentText === retry.expectedContent ? retry.firstPageText : currentText, text, retry.firstPageRecognized);
    setSecondPageOcrRetry(null);
  } catch (error) {
    if (!sameDraft()) return;
    els.ocrStatus.textContent = `第 2 页识别失败：${error.message}。可只重试第 2 页。`;
    showToast(els.ocrStatus.textContent);
  } finally {
    setOcrRecognitionBusy(false);
    loadRemoteLogs({ quiet: true }).catch(() => {});
  }
}

async function runOcrFromImage(engine = "fast") {
  if (els.ocrButton.disabled || !requireAuth("执行 OCR")) return;
  const isAi = engine === "ai";
  const bookId = String(els.quoteForm.querySelector('[name="bookId"]')?.value || "").trim();
  if (!bookId) {
    showToast("先选择一本书");
    return;
  }
  const existingQuoteId = String(els.quoteForm.querySelector('[name="id"]')?.value || "").trim();
  const ocrRequestId = createId("ocr");
  const existingQuote = existingQuoteId ? state.quotes.find((quote) => quote.id === existingQuoteId) : null;
  const savedImageUrl = pendingQuoteImage?.savedUrl || existingQuote?.imageUrl || "";
  if (!pendingQuoteImage && !savedImageUrl) {
    showToast("先拍照或选择一张图片");
    return;
  }

  setSecondPageOcrRetry(null);
  setOcrRecognitionBusy(true);
  els.ocrStatus.textContent = isAi ? "正在 AI 识别划线句…" : "正在快速识别整页…";
  try {
    let dataUrl = quoteImageDataUrl(pendingQuoteImage);
    if (!dataUrl && pendingQuoteImage?.compressionPromise) {
      dataUrl = await pendingQuoteImage.compressionPromise;
    }
    if (!dataUrl && !savedImageUrl) {
      showToast("图片还在处理中，请稍候…");
      return;
    }
    const requestContent = normalizeOcrText(els.quoteContent.value);
    rememberOcrRequest(ocrRequestId);
    const upload = buildOcrRequestOptions(dataUrl, {
      ocrRequestId,
      quoteId: existingQuoteId,
      bookId,
      engine,
      page: Number(els.quoteForm.querySelector('[name="page"]')?.value || 0),
      kind: String(els.quoteForm.querySelector('[name="kind"]')?.value || "quote"),
      content: requestContent,
      reflection: String(els.quoteForm.querySelector('[name="reflection"]')?.value || "").trim(),
      tags: normalizeTags(els.quoteForm.querySelector('[name="tags"]')?.value || ""),
      imageUrl: savedImageUrl,
      filename: pendingQuoteImage?.name || "quote-image",
    });
    const data = await apiFetch(
      "/api/quotes/ocr",
      {
        method: "POST",
        headers: upload.headers,
        body: upload.body,
      },
      true
    );
    if (data.status !== "pending") forgetOcrRequest(ocrRequestId);
    if (data.state) {
      state = normalizeStateShape(data.state);
    }
    const quoteId = data.quoteId || existingQuoteId;
    const quote = state.quotes.find((item) => item.id === quoteId);
    if (quoteId) {
      els.quoteForm.querySelector('[name="id"]').value = quoteId;
      els.quoteForm.dataset.ocrQuoteId = quoteId;
      els.quoteForm.dataset.ocrBaseContent = requestContent;
      // 若这是 OCR 为一张全新卡片临时创建的 quote（识别前没有 existingQuoteId），记下它；
      // 用户若直接取消，close 监听会静默删除，避免残留未确认的卡片。
      if (!existingQuoteId) ocrProvisionalQuoteId = quoteId;
    }
    if (quote?.imageUrl) {
      // Keep the known-good local blob (objectUrl) as the preview — switching the
      // <img> to the freshly-saved server URL here can make the photo appear to
      // vanish if that URL doesn't load yet. Just record savedUrl and drop the
      // local dataUrl/compressionPromise so the eventual save reuses the
      // already-uploaded image instead of re-uploading it.
      pendingQuoteImage = {
        name: "existing-quote-image",
        savedUrl: quote.imageUrl,
        dataUrl: null,
        compressionPromise: null,
        objectUrl: pendingQuoteImage?.objectUrl || "",
        ocrSource: quote.ocrSource || (isAi ? "后端 OCR" : "快速 OCR"),
      };
      renderImagePreview();
    }
    renderHero();
    renderSummary();
    renderQuotes();
    if (isTabActive("connections")) renderConnections();
    if (isTabActive("books")) renderBooks();

    if (data.status === "pending") {
      // AI path: result lands asynchronously, poll for it.
      scheduleOcrStatusRefresh();
      els.ocrStatus.textContent = "已开始 AI 识别划线句，可以继续编辑我的理解。";
      showToast("已开始 AI 识别划线句，可以继续编辑");
    } else {
      // Fast path: text is already in the response — fill it in synchronously.
      const recognized = String(data.recognizedText || quote?.content || "");
      const currentVal = normalizeOcrText(els.quoteContent.value);
      const guardPass = !!recognized && (!currentVal || currentVal === requestContent);
      if (guardPass) {
        els.quoteContent.value = recognized;
      }
      // OPT-109: keep page 1's raw OCR lines intact until page 2 completes.
      // renderOcrLineSelector() rebuilds quoteContent as a side effect, so
      // rendering page 1 before this request would flatten its line structure.
      const image2 = pendingQuoteImage2;
      if (image2) {
        const firstImage = pendingQuoteImage;
        const stillSameDraft = () => els.quoteDialog?.open !== false && pendingQuoteImage === firstImage && pendingQuoteImage2 === image2
          && els.quoteForm.querySelector('[name="bookId"]')?.value === bookId
          && (els.quoteForm.querySelector('[name="id"]')?.value || "") === quoteId;
        const afterFirstPage = normalizeOcrText(els.quoteContent.value);
        els.ocrStatus.textContent = "正在识别第 2 页…";
        try {
          const text2 = await recognizeSecondPage(image2, bookId);
          if (!stillSameDraft()) return;
          const currentText = normalizeOcrText(els.quoteContent.value);
          const firstPageText = guardPass && currentText === afterFirstPage ? recognized : currentText;
          showTwoPageOcrResult(firstPageText, text2, data.status === "done" && Boolean(recognized));
        } catch (error) {
          if (!stillSameDraft()) return;
          const currentText = normalizeOcrText(els.quoteContent.value);
          const firstPageText = guardPass && currentText === afterFirstPage ? recognized : currentText;
          if (guardPass && currentText === afterFirstPage) renderOcrLineSelector(recognized);
          setSecondPageOcrRetry({
            image: image2, firstImage, bookId, quoteId, firstPageText,
            firstPageRecognized: data.status === "done" && Boolean(recognized),
            expectedContent: normalizeOcrText(els.quoteContent.value),
          });
          const firstStatus = data.status === "done" && recognized ? "第 1 页结果已保留" : "第 1 页未识别到文字";
          els.ocrStatus.textContent = `${firstStatus}；第 2 页识别失败：${error.message}。`;
          showToast(els.ocrStatus.textContent);
        }
        return;
      }
      if (guardPass) renderOcrLineSelector(recognized);
      if (data.status === "done" && recognized) {
        els.ocrStatus.textContent = "整页识别完成，可继续编辑；只想要划线句可点「AI 精识别」。";
        showToast("整页识别完成");
      } else {
        els.ocrStatus.textContent = data.message || "未识别到文字，可点「AI 精识别」试试。";
        showToast(data.message || "未识别到文字，可试试 AI 精识别");
      }
    }
  } catch (error) {
    const recovered = await recoverOcrRequest(ocrRequestId);
    if (recovered) {
      scheduleOcrStatusRefresh();
      els.ocrStatus.textContent = recovered.status === "pending"
        ? "已提交后台识别，切回页面后会自动取回结果。"
        : "已取回后台识别结果。";
      showToast(recovered.status === "pending" ? "识别仍在后台进行" : "已取回识别结果");
      return;
    }
    els.ocrStatus.textContent = `${isAi ? "AI 识别" : "快速识别"}失败：${error.message}`;
    showToast(error.message);
  } finally {
    setOcrRecognitionBusy(false);
    loadRemoteLogs({ quiet: true }).catch(() => {});
  }
}

async function runBookOcr() {
  if (!requireAuth("识别封面")) return;
  if (!pendingBookImage) {
    showToast("先拍照或选择一张封面图片");
    return;
  }
  const btn = els.bookOcrButton;
  if (btn) btn.disabled = true;
  if (els.bookImageStatus) els.bookImageStatus.textContent = "正在识别封面信息…";
  try {
    let dataUrl = pendingBookImage?.dataUrl || "";
    if (!dataUrl && pendingBookImage?.compressionPromise) {
      dataUrl = await pendingBookImage.compressionPromise;
    }
    if (!dataUrl) {
      if (els.bookImageStatus) els.bookImageStatus.textContent = "图片还在处理中，请稍候再识别。";
      showToast("图片还在处理中，请稍候…");
      return;
    }
    const upload = buildOcrRequestOptions(dataUrl, { filename: pendingBookImage?.name || "book-cover" });
    const data = await apiFetch(
      "/api/books/ocr",
      {
        method: "POST",
        headers: upload.headers,
        body: upload.body,
      },
      true
    );
    const titleInput = els.bookForm?.querySelector('[name="title"]');
    const authorInput = els.bookForm?.querySelector('[name="author"]');
    const tagsInput = els.bookForm?.querySelector('[name="tags"]');
    let filled = 0;
    if (titleInput && !titleInput.value.trim() && data.title) {
      titleInput.value = data.title;
      filled += 1;
    }
    if (authorInput && !authorInput.value.trim() && data.author) {
      authorInput.value = data.author;
      filled += 1;
    }
    if (tagsInput && !tagsInput.value.trim() && Array.isArray(data.tags) && data.tags.length) {
      tagsInput.value = data.tags.join(", ");
      filled += 1;
    }
    if (els.bookImageStatus) {
      els.bookImageStatus.textContent = filled
        ? "已根据封面回填信息，可继续修改。"
        : "未识别到可填信息，请手动填写。";
    }
    showToast(filled ? "已根据封面回填信息" : "未识别到可填信息");
  } catch (error) {
    if (els.bookImageStatus) els.bookImageStatus.textContent = `识别失败：${error.message}`;
    showToast(error.message);
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function clearChatHistory() {
  try {
    const context = normalizeChatContext(
      window.paperReadingApp?.getActiveChatContext?.(),
      window.paperReadingApp?.getActiveChatBookId?.() || ""
    );
    const historyKey = chatContextHistoryKey(context);
    await apiFetch(
      "/api/chat-history",
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context, bookId: context.bookId || "" }),
      },
      true
    );
    state.chatHistories = state.chatHistories || {};
    state.chatContexts = state.chatContexts || {};
    state.chatHistories[historyKey] = [];
    state.chatContexts[historyKey] = context;
  } catch (error) {
    showToast(error.message);
    // The chat view must keep rendering its current history when the DELETE
    // request fails. Re-throw so its caller never turns this into a false
    // successful clear that reappears after the next refresh.
    throw error;
  }
}

// 同一时刻只允许一个 combobox 下拉打开。关联对话框里有 4 个 combobox（来源/目标 ×
// 书/摘抄），iOS 上从一个输入框切到另一个时，blur→close 的 200ms 延时与软键盘下
// position:fixed 的重定位会让上一个下拉残留——表现为「在目标摘抄框输入，却弹出并
// 显示来源那一侧的下拉」（bug-406）。打开任一下拉前，先关掉当前打开的那个。
let _activeComboboxCloser = null;
function _registerOpenCombobox(closeFn) {
  if (_activeComboboxCloser && _activeComboboxCloser !== closeFn) _activeComboboxCloser();
  _activeComboboxCloser = closeFn;
}
function _unregisterOpenCombobox(closeFn) {
  if (_activeComboboxCloser === closeFn) _activeComboboxCloser = null;
}

// 计算并设置 combobox 下拉列表位置。列表是 position:fixed，必须按输入框「当前」视口
// 位置定位。iOS 软键盘弹出/输入法预测栏变化会把输入框顶动，触发的是 visualViewport /
// window 滚动而非 .dialog-form 滚动——若不在这些事件上重定位，列表会停在旧坐标、跑到
// 输入框上方（bug-415）。同时：下方被键盘挤得放不下、而上方更宽裕时，向上翻转，避免
// 下拉被键盘遮住。调用前需保证 list 可测高（display 非 none）。
function positionComboboxList(textInput, list) {
  const rect = textInput.getBoundingClientRect();
  const vv = window.visualViewport;
  const viewTop = vv ? vv.offsetTop : 0;
  const viewBottom = viewTop + (vv ? vv.height : window.innerHeight || 0);
  const spaceBelow = viewBottom - rect.bottom;
  const spaceAbove = rect.top - viewTop;
  const preferredHeight = Math.min(list.scrollHeight || 320, 320);
  const openAbove = spaceBelow < preferredHeight + 8 && spaceAbove > spaceBelow;
  const availableHeight = Math.max(120, (openAbove ? spaceAbove : spaceBelow) - 8);
  const listH = Math.min(preferredHeight, availableHeight);
  list.style.left = `${rect.left}px`;
  list.style.width = `${rect.width}px`;
  list.style.maxHeight = `${listH}px`;
  if (openAbove) {
    list.style.top = `${Math.max(viewTop + 4, rect.top - listH - 2)}px`; // 向上翻转
  } else {
    list.style.top = `${rect.bottom + 2}px`;
  }
}

// Keep focus in the text field; arrows announce the candidate, Enter commits
// only an explicitly highlighted option, and Escape first closes the list.
function makeConnectionComboboxKeys(textInput, list, { isOpen, openList, closeList }) {
  let options = [];
  let active = -1;
  list.setAttribute("role", "listbox");
  textInput.setAttribute("role", "combobox");
  textInput.setAttribute("aria-autocomplete", "list");
  if (list.id) textInput.setAttribute("aria-controls", list.id);
  textInput.setAttribute("aria-expanded", "false");

  function clearActive() {
    options[active]?.node.classList.remove("is-keyboard-active");
    textInput.removeAttribute?.("aria-activedescendant");
    active = -1;
  }

  return {
    reset() { clearActive(); options = []; },
    opened() { textInput.setAttribute("aria-expanded", "true"); },
    closed() { clearActive(); textInput.setAttribute("aria-expanded", "false"); },
    add(node, pick, selected) {
      node.id = `${list.id}-${options.length}`;
      node.setAttribute("role", "option");
      node.setAttribute("aria-selected", selected ? "true" : "false");
      options.push({ node, pick });
    },
    handle(event) {
      if (event.isComposing || event.keyCode === 229) return false;
      const { key } = event;
      if (key === "ArrowDown" || key === "ArrowUp") {
        event.preventDefault();
        if (!isOpen()) openList();
        if (options.length) {
          const next = active < 0
            ? (key === "ArrowDown" ? 0 : options.length - 1)
            : Math.min(options.length - 1, Math.max(0, active + (key === "ArrowDown" ? 1 : -1)));
          clearActive();
          active = next;
          const node = options[active].node;
          node.classList.add("is-keyboard-active");
          textInput.setAttribute("aria-activedescendant", node.id);
          node.scrollIntoView?.({ block: "nearest" });
        }
        return true;
      }
      if (key === "Enter" && isOpen() && options[active]) {
        event.preventDefault();
        options[active].pick();
        return true;
      }
      if (key === "Escape" && isOpen()) {
        event.preventDefault();
        event.stopPropagation();
        closeList();
        return true;
      }
      return false;
    },
  };
}

// options.onPick:用户在下拉里选定一本书后的联动回调（如摘抄表单按书刷新标签推荐）。
function initBookCombobox(wrapperEl, hiddenInput, includeWishlist = false, options = {}) {
  if (!wrapperEl || !hiddenInput) return;
  const textInput = wrapperEl.querySelector(".book-combobox-input");
  const list = wrapperEl.querySelector(".book-combobox-list");
  if (!textInput || !list) return;

  let allBooks = [];
  let isOpen = false;
  const keyboard = options.connection ? makeConnectionComboboxKeys(textInput, list, {
    isOpen: () => isOpen, openList, closeList,
  }) : null;

  function bookLabel(b) {
    // 存储约定是裸标题（见 formatBookTitle），显示时才包书名号；但历史上有些录入
    // 路径把《》存进了 title，故先去后包，保证下拉里所有书名号格式一致（bug-415）。
    const bare = (b.title || "").replace(/[《》]/g, "").trim();
    return `《${bare}》` + (b.author ? ` · ${b.author}` : "");
  }

  function filteredBooks(q) {
    const src = includeWishlist ? allBooks : allBooks.filter((b) => b.status !== "wishlist");
    if (!q) {
      return [...src.filter((b) => b.status === "reading"), ...src.filter((b) => b.status !== "reading")];
    }
    const lower = q.toLowerCase();
    return src.filter(
      (b) => (b.title || "").toLowerCase().includes(lower) || (b.author || "").toLowerCase().includes(lower)
    );
  }

  function positionList() {
    positionComboboxList(textInput, list);
  }

  function buildList(q = "") {
    const books = filteredBooks(q);
    keyboard?.reset();
    list.innerHTML = "";
    if (!books.length) {
      const li = document.createElement("li");
      li.className = "book-combobox-empty";
      li.textContent = q ? "没有匹配的书籍" : "暂无书籍";
      list.appendChild(li);
      return;
    }
    books.forEach((book) => {
      const li = document.createElement("li");
      li.className = "book-combobox-item" + (book.id === hiddenInput.value ? " is-selected" : "");
      const nameEl = document.createElement("span");
      nameEl.textContent = bookLabel(book);
      li.appendChild(nameEl);
      if (book.status === "reading") {
        const badge = document.createElement("span");
        badge.className = "book-combobox-badge";
        badge.textContent = "阅读中";
        li.appendChild(badge);
      }
      function doPick(e) { e.preventDefault(); pick(book); }
      if (keyboard) {
        keyboard.add(li, () => pick(book), book.id === hiddenInput.value);
        li.addEventListener("click", doPick);
      } else {
        li.addEventListener("mousedown", doPick);
        li.addEventListener("touchstart", doPick, { passive: false });
      }
      list.appendChild(li);
    });
  }

  function openList() {
    _registerOpenCombobox(closeList); // 关掉其它已打开的下拉，避免残留
    buildList(textInput.value);
    list.classList.add("is-open"); // 先显示再定位，positionList 才能测到列表高度
    positionList();
    isOpen = true;
    keyboard?.opened();
  }

  function closeList() {
    list.classList.remove("is-open");
    isOpen = false;
    keyboard?.closed();
    _unregisterOpenCombobox(closeList);
  }

  function pick(book) {
    hiddenInput.value = book.id;
    textInput.value = bookLabel(book);
    closeList();
    options.onPick?.(book);
  }

  textInput.addEventListener("focus", openList);
  if (keyboard) textInput.addEventListener("keydown", (event) => {
    if (keyboard.handle(event) || event.isComposing || event.keyCode === 229) return;
    if (event.key === "Enter") {
      event.preventDefault();
      textInput.blur();
    }
  });
  textInput.addEventListener("input", () => {
    hiddenInput.value = "";
    buildList(textInput.value);
    if (!isOpen) openList();
    else positionList();
  });
  textInput.addEventListener("blur", () => setTimeout(closeList, 200));

  wrapperEl.closest(".connection-form-body, .dialog-form")?.addEventListener("scroll", () => {
    if (isOpen) positionList();
  }, { passive: true });
  // iOS 键盘弹出/预测栏变化会移动输入框但不触发 dialog-form 滚动——在 visualViewport
  // 与 window（捕获阶段）滚动/尺寸变化时重定位，避免下拉停在旧坐标（bug-415）。
  const _reposition = () => { if (isOpen) positionList(); };
  window.visualViewport?.addEventListener("resize", _reposition);
  window.visualViewport?.addEventListener("scroll", _reposition);
  window.addEventListener("scroll", _reposition, true);

  wrapperEl._comboboxUpdate = (books) => {
    allBooks = books;
    if (isOpen) buildList(textInput.value);
  };
  wrapperEl._comboboxReset = () => {
    textInput.value = "";
    hiddenInput.value = "";
    closeList();
  };
  wrapperEl._comboboxSetValue = (bookId) => {
    const book = allBooks.find((b) => b.id === bookId);
    hiddenInput.value = bookId || "";
    textInput.value = book ? bookLabel(book) : "";
  };
}

function initQuoteCombobox(wrapperEl, hiddenInput, options = {}) {
  if (!wrapperEl || !hiddenInput) return;
  const textInput = wrapperEl.querySelector(".book-combobox-input");
  const list = wrapperEl.querySelector(".book-combobox-list");
  const clearButton = wrapperEl.querySelector(".quote-combobox-clear");
  if (!textInput || !list) return;

  let allQuotes = [];
  let isOpen = false;

  const keyboard = makeConnectionComboboxKeys(textInput, list, {
    isOpen: () => isOpen, openList, closeList,
  });

  // OCR 摘抄正文只存在 ocrText 里（content 为空），回落后标签才不会退化成「书名 · 」，
  // 搜索也才命中得到（OPT-111，与列表/详情/分享卡的 content || ocrText 口径一致）。
  function quoteText(q) {
    return q.content || q.ocrText || "";
  }

  function quoteLabel(q) {
    const book = state.books.find((b) => b.id === q.bookId);
    const bookName = book ? book.title : "未知书籍";
    const text = quoteText(q);
    const content = text.slice(0, 70) + (text.length > 70 ? "…" : "");
    return `${bookName} · ${content}`;
  }

  function searchTerms(query) {
    const terms = String(query || "").toLowerCase().split(/[\s,，。；;、|/]+/).filter(Boolean);
    return [...new Set(terms.flatMap((term) => {
      if (!/[\u3400-\u9fff]/.test(term) || term.length <= 2) return [term];
      return [term, ...Array.from({ length: term.length - 1 }, (_, index) => term.slice(index, index + 2))];
    }))];
  }

  function activeScope() {
    return options.scopeSelect?.value || "all";
  }

  function sourceQuote() {
    const sourceId = String(options.sourceQuoteId?.() || "");
    return allQuotes.find((quote) => String(quote.id) === sourceId);
  }

  function filteredQuotes(q) {
    const lower = String(q || "").trim().toLowerCase();
    const terms = searchTerms(lower);
    const source = sourceQuote();
    const sourceId = String(source?.id || "");
    const sourceBookId = String(source?.bookId || "");
    const scope = activeScope();
    const ranked = allQuotes.map((item, index) => {
      const book = state.books.find((b) => b.id === item.bookId);
      const haystack = [quoteText(item), book?.title || "", ...(item.tags || []), item.reflection || ""]
        .map((value) => String(value).toLowerCase()).join(" ");
      const matchedTerms = terms.filter((term) => haystack.includes(term)).length;
      return { item, index, matchedTerms, exact: Boolean(lower && haystack.includes(lower)) };
    }).filter(({ item, matchedTerms }) => {
      if (sourceId && String(item.id) === sourceId) return false;
      if (scope === "other" && sourceBookId && String(item.bookId) === sourceBookId) return false;
      if (scope.startsWith("book:") && String(item.bookId) !== scope.slice(5)) return false;
      return !terms.length || matchedTerms > 0;
    }).sort((a, b) =>
      b.matchedTerms - a.matchedTerms || Number(b.exact) - Number(a.exact) ||
      Number(sourceBookId && String(b.item.bookId) !== sourceBookId) - Number(sourceBookId && String(a.item.bookId) !== sourceBookId) ||
      a.index - b.index
    );
    // 跨书均衡：排序后仍按书分组（组内保持匹配强度顺序），再在书间轮流各取一条，
    // 避免命中最多的一本书独占前 30 个槽位、把其他匹配书挤得永远不出现（OPT-176）。
    const groups = [];
    const groupOf = new Map();
    for (const entry of ranked) {
      const key = String(entry.item.bookId);
      if (!groupOf.has(key)) { groupOf.set(key, groups.length); groups.push([]); }
      groups[groupOf.get(key)].push(entry);
    }
    const balanced = [];
    const cursor = new Array(groups.length).fill(0);
    let advanced = true;
    while (balanced.length < 30 && advanced) {
      advanced = false;
      for (let g = 0; g < groups.length && balanced.length < 30; g++) {
        if (cursor[g] < groups[g].length) { balanced.push(groups[g][cursor[g]++]); advanced = true; }
      }
    }
    return balanced.map(({ item }) => item);
  }

  function positionList() {
    positionComboboxList(textInput, list);
  }

  function buildList(q = "") {
    const quotes = filteredQuotes(q);
    keyboard.reset();
    list.innerHTML = "";
    if (!quotes.length) {
      const li = document.createElement("li");
      li.className = "book-combobox-empty";
      li.textContent = q ? "没有匹配的摘抄" : "暂无摘抄";
      list.appendChild(li);
      return;
    }
    quotes.forEach((quote) => {
      const li = document.createElement("li");
      li.className = "book-combobox-item quote-combobox-option" + (quote.id === hiddenInput.value ? " is-selected" : "");
      keyboard.add(li, () => pick(quote), quote.id === hiddenInput.value);
      li.dataset.label = quoteLabel(quote);

      const book = state.books.find((item) => item.id === quote.bookId);
      const bookName = document.createElement("span");
      bookName.className = "quote-combobox-book";
      const bareBookName = (book?.title || "未知书籍").replace(/[《》]/g, "").trim();
      bookName.textContent = `《${bareBookName}》`;
      const excerpt = document.createElement("span");
      excerpt.className = "quote-combobox-excerpt";
      excerpt.textContent = quoteText(quote) || "（空摘抄）";
      li.appendChild(bookName);
      li.appendChild(excerpt);

      // 必须等完整 click 才选择。touchstart 会在手指刚落下时触发并取消原生滚动，
      // 导致 iPhone 上无法滑动候选列表，还会误选手指碰到的第一条。
      li.addEventListener("click", (event) => {
        event.stopPropagation();
        pick(quote);
      });
      list.appendChild(li);
    });
  }

  function openList() {
    _registerOpenCombobox(closeList); // 关掉其它已打开的下拉，避免残留
    buildList(textInput.value);
    list.classList.add("is-open"); // 先显示再定位，positionList 才能测到列表高度
    positionList();
    isOpen = true;
    keyboard.opened();
  }

  function closeList() {
    list.classList.remove("is-open");
    isOpen = false;
    keyboard.closed();
    _unregisterOpenCombobox(closeList);
  }

  function pick(quote) {
    hiddenInput.value = quote.id;
    textInput.value = quoteLabel(quote);
    clearButton?.classList.remove("is-hidden");
    closeList();
    options.onPick?.(quote);
  }

  textInput.addEventListener("focus", openList);
  textInput.addEventListener("input", () => {
    hiddenInput.value = "";
    buildList(textInput.value);
    if (!isOpen) openList();
    else positionList();
  });
  textInput.addEventListener("keydown", (event) => {
    if (event.isComposing || event.keyCode === 229 || keyboard.handle(event) || event.key !== "Enter") return;
    // iOS 键盘「完成」会提交所在 form。搜索框内按下时只收起键盘，既不提交关联，
    // 也不猜测用户想选哪一条；候选列表继续保留，便于无遮挡地滑动后明确点选。
    event.preventDefault();
    event.stopPropagation();
    if (!isOpen) openList();
    textInput.blur();
    // Safari 收起软键盘后 visualViewport 的最终尺寸通常晚于 keydown/blur；延后再构建
    // 与定位一次，避免使用键盘尚在时的旧视口。列表本身不依赖 blur 保活。
    setTimeout(() => {
      if (isOpen) positionList();
    }, 350);
  });

  // iOS 的键盘「完成」也会触发 blur，不能把 blur 当作用户放弃选择。只有用户明确
  // 点到组件外部时才关闭；选中、清除、切换其它 combobox 和关闭 dialog 仍会显式关闭。
  if (typeof document.addEventListener === "function" && typeof wrapperEl.contains === "function") {
    document.addEventListener("pointerdown", (event) => {
      if (isOpen && !wrapperEl.contains(event.target)) closeList();
    });
  }

  wrapperEl.closest(".connection-form-body, .dialog-form")?.addEventListener("scroll", () => {
    if (isOpen) positionList();
  }, { passive: true });
  // iOS 键盘弹出/预测栏变化会移动输入框但不触发 dialog-form 滚动——在 visualViewport
  // 与 window（捕获阶段）滚动/尺寸变化时重定位，避免下拉停在旧坐标（bug-415）。
  const _reposition = () => { if (isOpen) positionList(); };
  window.visualViewport?.addEventListener("resize", _reposition);
  window.visualViewport?.addEventListener("scroll", _reposition);
  window.addEventListener("scroll", _reposition, true);

  wrapperEl._comboboxUpdate = (quotes) => {
    allQuotes = (quotes || []).filter(isRegularQuote);
    if (isOpen) buildList(textInput.value);
  };
  wrapperEl._comboboxReset = () => {
    textInput.value = "";
    hiddenInput.value = "";
    clearButton?.classList.add("is-hidden");
    closeList();
  };
  wrapperEl._comboboxSetValue = (quoteId) => {
    const quote = allQuotes.find((q) => q.id === quoteId);
    hiddenInput.value = quoteId || "";
    textInput.value = quote ? quoteLabel(quote) : "";
    clearButton?.classList.toggle("is-hidden", !quote);
  };
  wrapperEl._comboboxRefresh = () => buildList(textInput.value);
  clearButton?.addEventListener("click", () => {
    textInput.value = "";
    hiddenInput.value = "";
    clearButton.classList.add("is-hidden");
    buildList();
    if (!isOpen) openList();
    textInput.focus();
  });
  options.scopeSelect?.addEventListener("change", () => {
    hiddenInput.value = "";
    textInput.value = "";
    clearButton?.classList.add("is-hidden");
    buildList();
    if (!isOpen) openList();
  });
}

let connSourceBookComboWrap = null;
let connSourceQuoteComboWrap = null;
let connTargetBookComboWrap = null;
let connTargetQuoteComboWrap = null;

let connectionInitialDraft = "";

function connectionDraftSnapshot() {
  const form = els.connectionForm;
  const read = (name) => form?.querySelector(`[name="${name}"]`)?.value || "";
  const sourceType = read("sourceType");
  const targetType = read("targetType");
  return JSON.stringify([
    sourceType, read(sourceType === "quote" ? "sourceQuoteId" : "sourceId"),
    targetType, read(targetType === "quote" ? "targetQuoteId" : "targetId"),
    read("kind"), read("thought").trim(), read("tags").trim(),
  ]);
}

function showPreparedConnectionDialog(hasSource) {
  const source = document.getElementById("connectionSourceDetails");
  if (source) source.open = !hasSource;
  updateConnectionSourceSummary();
  const status = document.getElementById("connectionSaveStatus");
  if (status) status.textContent = "";
  connectionInitialDraft = connectionDraftSnapshot();
  els.connectionDialog.showModal();
  const body = els.connectionForm?.querySelector(".connection-form-body");
  if (body) {
    body.scrollTop = 0;
    body.focus?.({ preventScroll: true });
  }
}

function updateConnectionSourceSummary() {
  const type = document.getElementById("connSourceType")?.value;
  const wrap = type === "quote" ? connSourceQuoteComboWrap : connSourceBookComboWrap;
  const control = wrap?.querySelector(".book-combobox-input");
  const selected = wrap?.querySelector('input[type="hidden"]')?.value;
  const summary = document.getElementById("connectionSourceValue");
  if (summary) summary.textContent = selected ? (control?.value || "") : "";
}

function requestCloseConnectionDialog() {
  if (els.connectionDialog?.dataset?.saving === "true") return;
  if (connectionDraftSnapshot() === connectionInitialDraft) {
    closeDialog(els.connectionDialog);
    return;
  }
  if (els.confirmDialog?.open) return;
  showConfirmDialog({
    message: "关联尚未保存，关闭会放弃本次修改。继续编辑还是放弃？",
    confirmLabel: "放弃修改",
    onConfirm: () => closeDialog(els.connectionDialog),
  });
}

function resetTargetQuoteScope(targetBookId = "") {
  const select = document.getElementById("connTargetQuoteScope");
  if (!select) return;
  select.querySelectorAll('option[data-book-scope="true"]').forEach((option) => option.remove());
  state.books.forEach((book) => {
    const option = document.createElement("option");
    option.value = `book:${book.id}`;
    option.textContent = book.title || "未命名书籍";
    option.dataset.bookScope = "true";
    select.appendChild(option);
  });
  select.value = targetBookId ? `book:${targetBookId}` : "other";
}

function openConnectionDialog({ sourceType, sourceId, targetType, targetId } = {}) {
  if (!requireAuth("记录思想碰撞")) return;
  document.getElementById("connectionId").value = "";
  document.getElementById("connSourceType").value = sourceType || "book";
  // OPT-140: 未显式指定目标类型时，让目标默认跟随来源类型——从摘抄发起关联时
  // 目标默认「摘抄」而非「书籍」，命中 quote-to-quote 主场景，省去每次手动切下拉
  // （2026-06-29 owner 信号）。无来源的手动入口仍回落「书籍」。
  const resolvedTargetType = targetType || sourceType || "book";
  document.getElementById("connTargetType").value = resolvedTargetType;
  connSourceBookComboWrap?._comboboxReset?.();
  connSourceQuoteComboWrap?._comboboxReset?.();
  connTargetBookComboWrap?._comboboxReset?.();
  connTargetQuoteComboWrap?._comboboxReset?.();
  const presetTargetQuote = targetType === "quote" && targetId
    ? state.quotes.find((quote) => quote.id === targetId)
    : null;
  resetTargetQuoteScope(presetTargetQuote?.bookId || "");
  els.connectionForm.querySelector('[name="kind"]').value = "异曲同工";
  els.connectionForm.querySelector('[name="thought"]').value = "";
  els.connectionForm.querySelector('[name="tags"]').value = "";
  toggleConnComboboxes("source", sourceType || "book");
  toggleConnComboboxes("target", resolvedTargetType);
  if (sourceType === "book" && sourceId) {
    connSourceBookComboWrap?._comboboxSetValue?.(sourceId);
  } else if (sourceType === "quote" && sourceId) {
    connSourceQuoteComboWrap?._comboboxSetValue?.(sourceId);
  }
  if (targetType === "book" && targetId) {
    connTargetBookComboWrap?._comboboxSetValue?.(targetId);
  } else if (targetType === "quote" && targetId) {
    connTargetQuoteComboWrap?._comboboxSetValue?.(targetId);
  }
  showPreparedConnectionDialog(Boolean(sourceId));
}

function toggleConnComboboxes(side, type) {
  const bookWrap = document.getElementById(`conn${side.charAt(0).toUpperCase() + side.slice(1)}BookCombobox`);
  const quoteWrap = document.getElementById(`conn${side.charAt(0).toUpperCase() + side.slice(1)}QuoteCombobox`);
  if (!bookWrap || !quoteWrap) return;
  if (type === "quote") {
    bookWrap.classList.add("is-hidden");
    quoteWrap.classList.remove("is-hidden");
  } else {
    bookWrap.classList.remove("is-hidden");
    quoteWrap.classList.add("is-hidden");
  }
}

let connectionDraftSaveId = "";

async function addConnection(formData) {
  if (!requireAuth("保存关联")) return;
  const connId = String(formData.get("id") || "").trim();
  const sourceType = String(formData.get("sourceType") || "book");
  const targetType = String(formData.get("targetType") || "book");
  const sourceId = sourceType === "quote"
    ? String(formData.get("sourceQuoteId") || "").trim()
    : String(formData.get("sourceId") || "").trim();
  const targetId = targetType === "quote"
    ? String(formData.get("targetQuoteId") || "").trim()
    : String(formData.get("targetId") || "").trim();
  const kind = String(formData.get("kind") || "延伸");
  const thought = String(formData.get("thought") || "").trim();
  const tagsRaw = String(formData.get("tags") || "").trim();
  const tags = tagsRaw ? tagsRaw.split(/[,，\s]+/).map((t) => t.trim()).filter(Boolean) : [];

  if (!sourceId) { showToast("请选择来源"); return; }
  if (!targetId) { showToast("请选择目标"); return; }
  if (sourceType === targetType && sourceId === targetId) { showToast("来源和目标不能相同"); return; }
  if (!thought) { showToast("请填写你的想法"); return; }

  const current = state.connections || [];
  // Keep a new association's ID stable across an uncertain reply: if the
  // server wrote it before the network dropped, retry updates that same row.
  const id = connId || (connectionDraftSaveId || (connectionDraftSaveId = createId("conn")));
  const existing = current.find((c) => c.id === id);
  if (connId && !existing) {
    showToast("这条关联已在其他设备删除，当前修改未保存");
    return;
  }
  const connection = {
    ...(existing || { id, createdAt: new Date().toISOString() }),
    sourceType, sourceId, targetType, targetId, kind, thought, tags,
  };
  const connections = existing
    ? current.map((item) => item.id === id ? connection : item)
    : [connection, ...current];
  const status = document.getElementById("connectionSaveStatus");
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const slow = setTimeout(() => {
    if (status) status.textContent = "网络较慢，仍在确认。请勿重复提交。";
  }, 1200);
  const deadline = controller ? setTimeout(() => controller.abort(), 12000) : null;
  if (status) status.textContent = "正在确认保存…";
  try {
    const result = await syncState({ connections }, { signal: controller?.signal });
    if (!result?.saved) {
      const message = connId ? "关联未更新，请根据最新数据重试" : "关联未保存，请根据最新数据重试";
      if (status) status.textContent = message;
      showToast(message);
      return;
    }
    if (status) status.textContent = "";
    closeDialog(els.connectionDialog);
    renderConnections();
    renderSummary();
    if (!connId) activateTab("connections");
    // Keep quote link badges in sync without making the dialog wait for the
    // hidden list to rebuild before the first post-save paint.
    requestAnimationFrame(() => setTimeout(renderQuotes, 0));
    showToast(connId ? "关联已更新" : "关联已保存");
  } catch (error) {
    const message = controller?.signal.aborted
      ? "未收到保存确认，输入已保留，可重试"
      : `未收到保存确认，输入已保留：${error.message || "请重试"}`;
    if (status) status.textContent = message;
    showToast(message);
  } finally {
    clearTimeout(slow);
    if (deadline !== null) clearTimeout(deadline);
  }
}

async function deleteConnection(connId) {
  if (!requireAuth("删除关联")) return;
  showConfirmDialog({
    message: "确定删除这条关联记录吗？",
    onConfirm: async () => {
      const connections = (state.connections || []).filter((c) => c.id !== connId);
      try {
        const result = await syncState({ connections });
        if (!result?.saved) {
          showToast("关联未删除，请根据最新数据重试");
          return;
        }
        renderConnections();
        renderQuotes();
        renderSummary();
        showToast("关联已删除");
      } catch (error) {
        renderConnections();
        showToast(error.message);
      }
    },
  });
}

function openConnectionForEdit(connId) {
  if (!requireAuth("编辑关联")) return;
  const conn = (state.connections || []).find((c) => c.id === connId);
  if (!conn) { showToast("关联不存在"); return; }
  document.getElementById("connectionId").value = connId;
  document.getElementById("connSourceType").value = conn.sourceType;
  document.getElementById("connTargetType").value = conn.targetType;
  els.connectionForm.querySelector('[name="kind"]').value = conn.kind || "延伸";
  els.connectionForm.querySelector('[name="thought"]').value = conn.thought || "";
  els.connectionForm.querySelector('[name="tags"]').value = (conn.tags || []).join(", ");
  connSourceBookComboWrap?._comboboxReset?.();
  connSourceQuoteComboWrap?._comboboxReset?.();
  connTargetBookComboWrap?._comboboxReset?.();
  connTargetQuoteComboWrap?._comboboxReset?.();
  const targetQuote = conn.targetType === "quote"
    ? state.quotes.find((quote) => quote.id === conn.targetId)
    : null;
  resetTargetQuoteScope(targetQuote?.bookId || "");
  toggleConnComboboxes("source", conn.sourceType);
  toggleConnComboboxes("target", conn.targetType);
  if (conn.sourceType === "book") {
    connSourceBookComboWrap?._comboboxSetValue?.(conn.sourceId);
  } else {
    connSourceQuoteComboWrap?._comboboxSetValue?.(conn.sourceId);
  }
  if (conn.targetType === "book") {
    connTargetBookComboWrap?._comboboxSetValue?.(conn.targetId);
  } else {
    connTargetQuoteComboWrap?._comboboxSetValue?.(conn.targetId);
  }
  showPreparedConnectionDialog(Boolean(conn.sourceId));
}

function bindEvents() {
  // Initialize book comboboxes for session and quote forms
  const sessionComboWrap = document.querySelector("#sessionBookCombobox");
  const quoteComboWrap = document.querySelector("#quoteBookCombobox");
  initBookCombobox(sessionComboWrap, els.sessionBookSelect, false);
  // onPick：换书后按新书收窄标签推荐（已选中的词保留，见 renderQuoteTagPicker）。
  initBookCombobox(quoteComboWrap, els.quoteBookSelect, true, {
    onPick: () => renderQuoteTagPicker(selectedQuoteTags),
  });

  // Initialize connection dialog comboboxes
  connSourceBookComboWrap = document.querySelector("#connSourceBookCombobox");
  connSourceQuoteComboWrap = document.querySelector("#connSourceQuoteCombobox");
  connTargetBookComboWrap = document.querySelector("#connTargetBookCombobox");
  connTargetQuoteComboWrap = document.querySelector("#connTargetQuoteCombobox");
  initBookCombobox(connSourceBookComboWrap, document.getElementById("connSourceBookId"), true, { connection: true, onPick: updateConnectionSourceSummary });
  initBookCombobox(connTargetBookComboWrap, document.getElementById("connTargetBookId"), true, { connection: true });
  initQuoteCombobox(connSourceQuoteComboWrap, document.getElementById("connSourceQuoteId"), { onPick: updateConnectionSourceSummary });
  initQuoteCombobox(connTargetQuoteComboWrap, document.getElementById("connTargetQuoteId"), {
    scopeSelect: document.getElementById("connTargetQuoteScope"),
    sourceQuoteId: () => document.getElementById("connSourceQuoteId")?.value || "",
  });

  els.openBookDialogBtn?.addEventListener("click", () => {
    resetBookDraft();
    openDialog(els.bookDialog, "新增书籍");
  });
  els.refreshReadingInsightsBtn?.addEventListener("click", () => loadReadingInsights({ force: true }));
  els.shareReadingInsightsBtn?.addEventListener("click", shareReadingInsightsCard);
  els.clearSampleBtn?.addEventListener("click", () => {
    if (window.confirm("清除所有示例内容？你自己添加的书和摘抄不受影响。")) {
      clearSampleData();
    }
  });
  els.demoLoginBtn?.addEventListener("click", () => {
    openMeDrawer(); // 直接弹出登录/注册抽屉
  });
  els.openSessionDialogBtn?.addEventListener("click", () => {
    if (!requireAuth("记录阅读")) return;
    document.getElementById("sessionId").value = "";
    sessionComboWrap?._comboboxReset?.();
    els.sessionDialog.showModal();
  });
  els.openQuoteDialogBtn?.addEventListener("click", () => {
    if (!requireAuth("新增摘抄")) return;
    resetQuoteDraft();
    quoteDialogIsNew = true;
    document.getElementById("quoteId").value = "";
    if (lastQuoteBookId) {
      els.quoteForm.querySelector('[name="bookId"]').value = lastQuoteBookId;
      quoteComboWrap?._comboboxSetValue?.(lastQuoteBookId);
      els.quoteForm.querySelector('[name="page"]').value = quotePagePrefill(lastQuoteBookId);
    }
    // resetQuoteDraft 渲染时 bookId 已被清空（全量库兜底）；设回默认书后按书收窄标签推荐。
    renderQuoteTagPicker(selectedQuoteTags);
    els.quoteDialog.showModal();
  });

  els.openConnectionDialogBtn?.addEventListener("click", () => openConnectionDialog());

  els.connectionDialog?.addEventListener("close", () => {
    connectionDraftSaveId = "";
    const status = document.getElementById("connectionSaveStatus");
    if (status) status.textContent = "";
  });
  els.connectionForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    submitDialogSave(els.connectionForm, addConnection);
  });

  document.getElementById("connSourceType")?.addEventListener("change", (e) => {
    toggleConnComboboxes("source", e.target.value);
    updateConnectionSourceSummary();
  });
  document.getElementById("connTargetType")?.addEventListener("change", (e) => {
    toggleConnComboboxes("target", e.target.value);
  });

  els.connectionKindChips?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-kind-filter]");
    if (!button) return;
    selectedConnectionKindFilter = button.dataset.kindFilter;
    els.connectionKindChips.querySelectorAll("[data-kind-filter]").forEach((item) => {
      item.classList.toggle("active", item.dataset.kindFilter === selectedConnectionKindFilter);
    });
    renderConnections();
  });

  els.connectionSearch?.addEventListener("input", renderConnections);

  els.connectionsList?.addEventListener("click", (event) => {
    const shareBtn = event.target.closest(".conn-share-btn");
    if (shareBtn) { event.stopPropagation(); shareConnectionCard(shareBtn.dataset.connId); return; }
    const delBtn = event.target.closest(".conn-delete-btn");
    if (delBtn) { event.stopPropagation(); deleteConnection(delBtn.dataset.connId); return; }
    const editBtn = event.target.closest(".conn-edit-btn");
    if (editBtn) { event.stopPropagation(); openConnectionForEdit(editBtn.dataset.connId); return; }
    const navSide = event.target.closest(".conn-nav-side[data-nav-id]");
    if (navSide) {
      event.stopPropagation();
      const { navType, navId } = navSide.dataset;
      if (navType === "book") openBookDetailDialog(navId);
      else if (navType === "quote") openQuoteDetail(navId);
    }
  });

  els.quoteDetailConnectBtn?.addEventListener("click", () => {
    const quoteId = document.getElementById("quoteDetailDialog")?.dataset?.openQuoteId || "";
    document.getElementById("quoteDetailDialog").close();
    openConnectionDialog({ sourceType: "quote", sourceId: quoteId });
  });

  els.quoteDetailChatBtn?.addEventListener("click", () => {
    const quoteId = document.getElementById("quoteDetailDialog")?.dataset?.openQuoteId || "";
    goToQuoteChat(quoteId);
  });

  document.getElementById("quoteDetailResearchBtn")?.addEventListener("click", () => {
    const quoteId = document.getElementById("quoteDetailDialog")?.dataset?.openQuoteId || "";
    const quote = state.quotes.find((item) => item.id === quoteId);
    document.getElementById("quoteDetailDialog")?.close();
    if (!quote || !requireAuth("使用深度共读")) return;
    activateTab("chat");
    window.paperReadingApp?.switchChatToDeepResearch?.({ bookId: quote.bookId, quoteId: quote.id });
  });

  document.getElementById("quoteDetailShareBtn")?.addEventListener("click", () => {
    const quoteId = document.getElementById("quoteDetailDialog")?.dataset?.openQuoteId || "";
    document.getElementById("quoteDetailDialog").close();
    shareQuoteCard(quoteId);
  });

  // OPT-027: quote detail delete (action center now owns the full action set)
  document.getElementById("quoteDetailDeleteBtn")?.addEventListener("click", () => {
    const quoteId = document.getElementById("quoteDetailDialog")?.dataset?.openQuoteId || "";
    document.getElementById("quoteDetailDialog").close();
    deleteQuote(quoteId);
  });

  // OPT-027: session detail footer
  document.getElementById("sessionDetailChatBtn")?.addEventListener("click", () => {
    const session = state.sessions.find((s) => s.id === _sessionDetailCurrentId);
    document.getElementById("sessionDetailDialog").close();
    if (!session || !requireAuth("使用探讨功能")) return;
    activateTab("chat");
    window.paperReadingApp?.switchChatToBook?.(session.bookId);
  });
  document.getElementById("sessionDetailEditBtn")?.addEventListener("click", () => {
    const id = _sessionDetailCurrentId;
    document.getElementById("sessionDetailDialog").close();
    editSession(id);
  });
  document.getElementById("sessionDetailDeleteBtn")?.addEventListener("click", () => {
    const id = _sessionDetailCurrentId;
    document.getElementById("sessionDetailDialog").close();
    deleteSession(id);
  });

  // OPT-027: book detail footer (book detail is now an action center, not read-only)
  document.getElementById("bookDetailChatBtn")?.addEventListener("click", () => {
    const id = _bookDetailCurrentId;
    els.bookDetailDialog.close();
    if (!requireAuth("使用探讨功能")) return;
    activateTab("chat");
    window.paperReadingApp?.switchChatToBook?.(id);
  });
  document.getElementById("bookDetailResearchBtn")?.addEventListener("click", () => {
    const id = _bookDetailCurrentId;
    els.bookDetailDialog.close();
    if (!requireAuth("使用深度共读")) return;
    activateTab("chat");
    window.paperReadingApp?.switchChatToDeepResearch?.({ bookId: id });
  });
  document.getElementById("bookDetailEditBtn")?.addEventListener("click", () => {
    const id = _bookDetailCurrentId;
    els.bookDetailDialog.close();
    openBookEditDialog(id);
  });
  document.getElementById("bookDetailConnectBtn")?.addEventListener("click", () => {
    const id = _bookDetailCurrentId;
    els.bookDetailDialog.close();
    openConnectionDialog({ sourceType: "book", sourceId: id });
  });
  document.getElementById("bookDetailShareBtn")?.addEventListener("click", () => {
    const id = _bookDetailCurrentId;
    els.bookDetailDialog.close();
    shareBookCard(id);
  });
  document.getElementById("bookDetailAddQuoteBtn")?.addEventListener("click", () => {
    const id = _bookDetailCurrentId;
    els.bookDetailDialog.close();
    openNewQuoteForBook(id);
  });
  document.getElementById("bookDetailAddSessionBtn")?.addEventListener("click", () => {
    const id = _bookDetailCurrentId;
    els.bookDetailDialog.close();
    openNewSessionForBook(id);
  });
  document.getElementById("bookDetailDeleteBtn")?.addEventListener("click", () => {
    const id = _bookDetailCurrentId;
    els.bookDetailDialog.close();
    deleteBook(id);
  });

  document.getElementById("quoteDetailConnections")?.addEventListener("click", (event) => {
    const card = event.target.closest(".conn-mini-nav[data-nav-id]");
    if (!card) return;
    const { navType, navId } = card.dataset;
    document.getElementById("quoteDetailDialog").close();
    if (navType === "book") openBookDetailDialog(navId);
    else if (navType === "quote") openQuoteDetail(navId);
  });

  els.bookDetailQuotes?.addEventListener("click", (event) => {
    const action = event.target.closest("[data-book-detail-action]");
    if (action?.dataset.bookDetailAction === "quotes") {
      goToBookQuotes();
      return;
    }
    const quoteBtn = event.target.closest("[data-detail-quote-id]");
    if (!quoteBtn) return;
    els.bookDetailDialog.close();
    openQuoteDetail(quoteBtn.dataset.detailQuoteId);
  });

  document.getElementById("bookDetailConnections")?.addEventListener("click", (event) => {
    const action = event.target.closest("[data-book-detail-action]");
    if (action?.dataset.bookDetailAction === "connections") {
      goToBookConnections();
      return;
    }
    const card = event.target.closest(".conn-mini-nav[data-conn-id]");
    if (!card) return;
    goToConnection(card.dataset.connId);
  });

  els.mobileTabs.forEach((button) => {
    button.addEventListener("click", () => activateTab(button.dataset.tab));
  });

  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => closeDialog(document.getElementById(button.dataset.closeDialog)));
  });

  document.getElementById("connectionCancelBtn")?.addEventListener("click", requestCloseConnectionDialog);
  els.connectionDialog?.addEventListener("cancel", (event) => {
    event.preventDefault();
    requestCloseConnectionDialog();
  });
  els.connectionDialog?.addEventListener("close", () => _activeComboboxCloser?.());

  // 摘抄对话框的两个关闭入口（取消按钮 / Esc）统一走 requestCloseQuoteDialog：
  // 新增流程已有照片 / 识别内容时先弹「保存卡片 / 继续编辑 / 放弃」确认，防止误触丢卡。
  els.quoteCancelBtn?.addEventListener("click", () => requestCloseQuoteDialog());
  els.quoteDialog?.addEventListener("cancel", (event) => {
    // Esc 的默认行为是直接关 dialog；先拦下，有内容走确认，空表单照常关闭。
    event.preventDefault();
    requestCloseQuoteDialog();
  });
  // 未保存就真正关闭时，删除 OCR 临时创建但未确认的卡片。
  // 保存路径已在 addQuote 里先清空 ocrProvisionalQuoteId，故这里只命中真正的取消
  //（含 quoteDiscardDialog 里「放弃」后的 close）。
  els.quoteDialog?.addEventListener("close", discardProvisionalOcrQuote);

  els.bookForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    submitDialogSave(els.bookForm, addBook);
  });
  els.sessionForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    submitDialogSave(els.sessionForm, addSession);
  });
  els.quoteForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (els.quoteDialog?.dataset.saving === "true") return;
    if (els.ocrButton?.disabled) { showToast("照片仍在识别，请等结果出现后再保存"); return; }
    submitDialogSave(els.quoteForm, addQuote);
  });

  document.getElementById("quoteTagChips")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick-tag]");
    if (!btn) return;
    const tag = btn.dataset.pickTag;
    if (selectedQuoteTags.includes(tag)) {
      selectedQuoteTags = selectedQuoteTags.filter((t) => t !== tag);
    } else {
      selectedQuoteTags = [...selectedQuoteTags, tag];
    }
    btn.classList.toggle("tag-chip-pick--active", selectedQuoteTags.includes(tag));
    _syncQuoteTagsInput();
  });

  document.getElementById("quoteTagInput")?.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const val = e.target.value.trim();
    if (!val) return;
    const custom = getCustomQuoteTags();
    if (!custom.includes(val) && !DEFAULT_QUOTE_TAGS.includes(val)) {
      saveCustomQuoteTags([...custom, val]);
    }
    if (!selectedQuoteTags.includes(val)) {
      selectedQuoteTags = [...selectedQuoteTags, val];
      _syncQuoteTagsInput();
    }
    e.target.value = "";
    renderQuoteTagPicker(selectedQuoteTags);
  });

  // 自定义标签管理：列表渲染后打开。删除 = 移出推荐库（state.customQuoteTags + 镜像 + 同步），
  // 不打到已保存的卡片上——卡片标签保留，编辑那张卡时以 selected-only 形态展示。
  els.quoteManageTagsBtn?.addEventListener("click", () => {
    renderManageTagsList();
    els.manageTagsDialog?.showModal?.();
  });
  els.manageTagsList?.addEventListener("click", handleCustomQuoteTagDelete);
  els.registerForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const btn = els.registerForm.querySelector('[type="submit"]');
    withSavingState(btn, "注册中…", () => handleRegister(new FormData(els.registerForm)));
  });
  els.loginForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const btn = els.loginForm.querySelector('[type="submit"]');
    withSavingState(btn, "登录中…", () => handleLogin(new FormData(els.loginForm)));
  });
  els.forgotPasswordBtn?.addEventListener("click", () => {
    els.forgotPasswordDialog?.showModal();
  });
  els.forgotPasswordCancelBtn?.addEventListener("click", () => {
    els.forgotPasswordDialog?.close();
  });
  els.forgotPasswordForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const btn = els.forgotPasswordForm.querySelector('[type="submit"]');
    withSavingState(btn, "发送中…", () => handleForgotPassword(new FormData(els.forgotPasswordForm)));
  });
  els.resetPasswordCancelBtn?.addEventListener("click", () => {
    els.resetPasswordDialog?.close();
  });
  els.resetPasswordForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const btn = els.resetPasswordForm.querySelector('[type="submit"]');
    withSavingState(btn, "设置中…", () => handlePasswordReset(new FormData(els.resetPasswordForm)));
  });
  els.bookEditForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    submitDialogSave(els.bookEditForm, saveBookEdit);
  });

  els.meAvatarBtn?.addEventListener("click", openMeDrawer);
  els.meAvatarBtn?.addEventListener("click", renderMemories);
  els.meImportExcelBtn?.addEventListener("click", () => {
    if (!requireMeHomepageAuth()) return;
    if (els.importExcelDialog) els.importExcelDialog.showModal();
    else els.importExcelInput?.click();
  });
  els.memoryForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    withSavingState(els.memoryForm.querySelector('[type="submit"]'), "保存中…", () => saveMemory(new FormData(els.memoryForm)));
  });
  els.memoriesList?.addEventListener("click", async (event) => {
    const id = event.target.dataset.deleteMemory || event.target.dataset.editMemory;
    if (!id) return;
    const memory = (state.memories || []).find((item) => item.id === id);
    if (event.target.dataset.editMemory && memory) {
      els.memoryForm.elements.id.value = memory.id;
      els.memoryForm.elements.kind.value = memory.kind;
      els.memoryForm.elements.content.value = memory.content;
      return;
    }
    if (event.target.dataset.deleteMemory) {
      try {
        const memories = (state.memories || []).filter((item) => item.id !== id);
        await confirmStateSave({ memories });
        renderMemories();
        renderSummary();
      } catch (error) {
        showToast(error.message);
      }
    }
  });
  els.meDrawerOverlay?.addEventListener("click", closeMeDrawer);
  els.logoutBtn?.addEventListener("click", () => { logout(); closeMeDrawer(); });
  els.logoutAllBtn?.addEventListener("click", () => { closeMeDrawer(); logoutAllDevices(); });
  els.exportButton?.addEventListener("click", exportData);
  els.exportAccountBtn?.addEventListener("click", () => { closeMeDrawer(); exportAccount(); });
  els.deleteAccountBtn?.addEventListener("click", () => { closeMeDrawer(); deleteAccount(); });
  els.clearLogsBtn?.addEventListener("click", clearLogs);
  els.sessionSearch?.addEventListener("input", () => {
    window.clearTimeout(sessionSearchDebounceTimer);
    sessionSearchDebounceTimer = window.setTimeout(renderTimeline, 250);
  });
  els.quoteSearch?.addEventListener("input", () => {
    window.clearTimeout(quoteSearchDebounceTimer);
    quoteSearchDebounceTimer = window.setTimeout(renderQuotes, 250);
  });
  els.quoteTypeChips?.querySelectorAll('.filter-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      els.quoteTypeChips.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderQuotes();
    });
  });

  // Auth tab toggle (Fix 5)
  document.querySelectorAll(".auth-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.authTab;
      document.querySelectorAll(".auth-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.authTab === target));
      document.querySelectorAll(".auth-form-panel").forEach((panel) => {
        panel.classList.toggle("active", panel.id === `authTab${target.charAt(0).toUpperCase() + target.slice(1)}`);
      });
    });
  });
  document.getElementById("sessionReconnectBtn")?.addEventListener("click", () => loadSession());
  document.getElementById("retrySecondPageOcrBtn")?.addEventListener("click", () => retrySecondPageOcr());
  els.ocrButton?.addEventListener("click", () => runOcrFromImage("fast"));
  els.aiOcrButton?.addEventListener("click", () => runOcrFromImage("ai"));
  els.bookOcrButton?.addEventListener("click", () => runBookOcr());

  els.quotesList?.addEventListener("click", (event) => {
    const toggle = event.target.closest("[data-card-menu-toggle]");
    if (toggle) { event.stopPropagation(); toggleCardMenu(toggle); return; }
    const menuItem = event.target.closest("[data-quote-menu]");
    if (menuItem) {
      event.stopPropagation();
      const id = menuItem.closest("[data-quote-id]")?.dataset.quoteId;
      closeAllCardMenus();
      const action = menuItem.dataset.quoteMenu;
      if (action === "edit") editQuote(id);
      else if (action === "delete") deleteQuote(id);
      else if (action === "chat") goToQuoteChat(id);
      else if (action === "connect") openConnectionDialog({ sourceType: "quote", sourceId: id });
      else if (action === "share") shareQuoteCard(id);
      return;
    }
    const card = event.target.closest("[data-quote-id]");
    if (card) openQuoteDetail(card.dataset.quoteId);
  });

  els.statusFilterChips?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-status-filter]");
    if (!button) return;
    selectedStatusFilter = button.dataset.statusFilter;
    syncStatusFilterChips();
    renderBooks();
  });

  els.clearBookFiltersBtn?.addEventListener("click", clearAllBookFilters);
  els.tagFilterSearchInput?.addEventListener("input", (event) => renderTagFilterDialog(event.target.value));
  els.clearSessionFiltersBtn?.addEventListener("click", clearAllSessionFilters);
  els.clearQuoteFiltersBtn?.addEventListener("click", clearAllQuoteFilters);
  els.clearConnectionFiltersBtn?.addEventListener("click", clearAllConnectionFilters);

  document.querySelector("#booksSearchInput")?.addEventListener("input", (event) => {
    window.clearTimeout(searchDebounceTimer);
    searchDebounceTimer = window.setTimeout(() => {
      globalSearch(event.target.value);
    }, 200);
  });

  // chat.js 执行 action 后触发此事件，app.js 响应并重渲染
  window.addEventListener("paper-reading-data-changed", () => {
    render();
  });

  els.importInput?.addEventListener("change", (event) => {
    const [file] = event.target.files || [];
    if (file) {
      importData(file);
    }
    event.target.value = "";
  });

  els.importResultOkBtn?.addEventListener("click", () => {
    els.importResultDialog?.close();
  });

  els.importExcelInput?.addEventListener("change", async (event) => {
    const [file] = event.target.files || [];
    if (!file) return;
    await importExcel(file);
    event.target.value = "";
  });

  els.importDoubanInput?.addEventListener("change", async (event) => {
    const [file] = event.target.files || [];
    if (!file) return;
    await importDoubanCsv(file);
    event.target.value = "";
  });

  els.shelfOcrInput?.addEventListener("change", async (event) => {
    const [file] = event.target.files || [];
    if (!file) return;
    await runShelfOcr(file);
    event.target.value = "";
  });
  // Delegated: the candidate rows are re-rendered, so bind once on the container.
  els.shelfOcrList?.addEventListener("change", (event) => {
    const index = Number(event.target?.dataset?.shelfIndex);
    if (Number.isInteger(index) && shelfOcrCandidates[index]) {
      shelfOcrCandidates[index].checked = Boolean(event.target.checked);
    }
  });
  els.shelfOcrList?.addEventListener("input", (event) => {
    const titleIndex = Number(event.target?.dataset?.shelfTitle);
    if (Number.isInteger(titleIndex) && shelfOcrCandidates[titleIndex]) {
      shelfOcrCandidates[titleIndex].title = event.target.value;
      return;
    }
    const authorIndex = Number(event.target?.dataset?.shelfAuthor);
    if (Number.isInteger(authorIndex) && shelfOcrCandidates[authorIndex]) {
      shelfOcrCandidates[authorIndex].author = event.target.value;
    }
  });
  els.shelfOcrConfirmBtn?.addEventListener("click", () =>
    runDialogSave(els.shelfOcrDialog, els.shelfOcrDialog, els.shelfOcrConfirmBtn, "加入中…", confirmShelfOcr));

  // OPT-001: books-page secondary entry opens a guide dialog first (format
  // help + downloadable template); "选择文件" forwards to the drawer's hidden
  // Excel input so both entries share one change handler.
  els.importExcelBooksBtn?.addEventListener("click", () => {
    if (els.importExcelDialog) {
      els.importExcelDialog.showModal();
    } else {
      els.importExcelInput?.click();
    }
  });

  els.chooseExcelFileBtn?.addEventListener("click", () => {
    els.importExcelDialog?.close();
    els.importExcelInput?.click();
  });

  els.importExcelCancelBtn?.addEventListener("click", () => {
    els.importExcelDialog?.close();
  });

  els.downloadExcelTemplateBtn?.addEventListener("click", () => {
    downloadExcelTemplate();
  });

  els.bookEditImageInput?.addEventListener("change", async (event) => {
    const [file] = event.target.files || [];
    if (!file) return;
    if (pendingBookEditImage?.objectUrl) URL.revokeObjectURL(pendingBookEditImage.objectUrl);
    const objectUrl = URL.createObjectURL(file);
    const compressionPromise = resizeImageToDataUrl(file);
    pendingBookEditImage = { name: file.name, objectUrl, dataUrl: null, compressionPromise };
    renderBookEditImagePreview();
    if (els.bookEditImageStatus) els.bookEditImageStatus.textContent = "新封面已选择，保存后生效。";
    compressionPromise.then((dataUrl) => {
      if (pendingBookEditImage) pendingBookEditImage.dataUrl = dataUrl;
    }).catch(() => {});
  });

  els.bookImageInput?.addEventListener("change", async (event) => {
    const [file] = event.target.files || [];
    if (!file) return;
    if (pendingBookImage?.objectUrl) URL.revokeObjectURL(pendingBookImage.objectUrl);
    const objectUrl = URL.createObjectURL(file);
    const compressionPromise = resizeImageToDataUrl(file);
    pendingBookImage = { name: file.name, objectUrl, dataUrl: null, compressionPromise };
    renderBookImagePreview();
    if (els.bookImageStatus) els.bookImageStatus.textContent = "封面已选择，保存书籍后会自动上传。";
    showToast("封面已载入");
    compressionPromise.then((dataUrl) => {
      if (pendingBookImage) pendingBookImage.dataUrl = dataUrl;
    }).catch(() => {});
  });

  els.quoteImageInput?.addEventListener("change", async (event) => {
    try {
      await loadQuoteImageSelection(event.target.files);
    } catch {
      showToast("图片读取失败");
    } finally {
      event.target.value = "";
    }
  });

  els.quoteImageInput2?.addEventListener("change", async (event) => {
    const [file] = event.target.files || [];
    if (!file) return;
    try {
      await handleQuoteImage2Change(file);
      showToast("第二张图片已载入，OCR 将按两页拼接内容");
    } catch {
      showToast("第二张图片读取失败");
    } finally {
      event.target.value = "";
    }
  });

  els.quoteCropFirstButton?.addEventListener("click", () => openQuoteImageCrop("first"));
  els.quoteCropSecondButton?.addEventListener("click", () => openQuoteImageCrop("second"));
  els.quoteCropFrame?.addEventListener("pointerdown", startQuoteCropDrag);
  document.addEventListener("pointermove", moveQuoteCropDrag);
  document.addEventListener("pointerup", stopQuoteCropDrag);
  els.quoteCropResetButton?.addEventListener("click", resetQuoteCropSelection);
  els.quoteCropCancelButton?.addEventListener("click", () => closeDialog(els.quoteCropDialog));
  els.quoteCropApplyButton?.addEventListener("click", applyQuoteImageCrop);
  els.quoteCropDialog?.addEventListener("close", () => { quoteCropState = null; });

  document.addEventListener("click", closeAllCardMenus);

  // 星级评分：全局点击委托
  document.addEventListener("click", (e) => {
    const starBtn = e.target.closest(".star-btn");
    if (!starBtn) return;
    const container = starBtn.closest("[data-star-rating]");
    if (!container) return;
    const v = Number(starBtn.dataset.star);
    const hidden = container.querySelector('input[type="hidden"]');
    container.querySelectorAll(".star-btn").forEach((b) =>
      b.classList.toggle("is-filled", Number(b.dataset.star) <= v));
    if (hidden) hidden.value = v;
  });

  // AI 读后感：「✨ AI 起草」按钮委托
  document.addEventListener("click", (e) => {
    const genBtn = e.target.closest("[data-generate-review]");
    if (!genBtn || genBtn.disabled) return;
    const dialog = genBtn.closest("dialog");
    const bookIdInput = dialog?.querySelector('input[name="bookId"]');
    const bookId = bookIdInput?.value || "";
    const textarea = genBtn.closest("label")?.querySelector("textarea");
    if (!bookId) {
      showToast("请先保存书籍后再生成 AI 读后感");
      return;
    }
    generateBookReview(bookId, textarea);
  });
}

window.paperReadingApp = {
  getCurrentUser: () => currentUser,
  getState: () => state,
  showToast,
  activateTab,
  requireAuth,
  apiFetch,
  buildApiUrl,
  getAuthToken: () => authToken,
  // OPT-029 Layer B / E35: lets chat.js refresh the optimistic-locking token
  // from the SSE stream's done event (which bypasses apiFetch).
  setStateVersion: (v) => { if (typeof v === "string") stateVersion = v; },
  getStateVersion: () => stateVersion,
  refreshSessionState,
  loadRemoteLogs,
  getRemoteLogs: () => remoteLogs,
  clearChatHistory,
  showConfirmDialog,
  normalizeChatContext,
  chatContextHistoryKey,
  getChatHistoryForContext(context) {
    return state.chatHistories?.[chatContextHistoryKey(context)] || [];
  },
  setChatHistoryForContext(context, history) {
    const normalized = normalizeChatContext(context);
    const historyKey = chatContextHistoryKey(normalized);
    state.chatHistories = state.chatHistories || {};
    state.chatContexts = state.chatContexts || {};
    state.chatHistories[historyKey] = Array.isArray(history) ? history : [];
    state.chatContexts[historyKey] = normalized;
  },
  getChatHistoryForBook(bookId) {
    return state.chatHistories?.[chatContextHistoryKey(normalizeChatContext(null, bookId))] || [];
  },
  setChatHistoryForBook(bookId, history) {
    const context = normalizeChatContext(null, bookId);
    const historyKey = chatContextHistoryKey(context);
    state.chatHistories = state.chatHistories || {};
    state.chatContexts = state.chatContexts || {};
    state.chatHistories[historyKey] = Array.isArray(history) ? history : [];
    state.chatContexts[historyKey] = context;
  },
};

bindEvents();
render();
activateTab("books");
loadSession();
maybeOpenResetPasswordDialog();
maybeShowPlusReturnToast();
if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("hashchange", maybeOpenResetPasswordDialog);
  window.addEventListener("online", () => { if (authToken && sessionNeedsRetry) loadSession(); });
}
