// OPT-109: cross-page OCR — when two images are loaded, fast OCR runs serially on
// both, keeping their visual lines independent of paragraph reflow.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const appSource = fs.readFileSync(path.join(__dirname, "..", "..", "app.js"), "utf8");

const PAGE1_LINES = ["第一页第一行。", "第一页第二行。", "第一页第三行。"];
const PAGE2_LINES = ["第二页第一行。", "第二页第二行。", "第二页第三行。"];
const TEXT1 = PAGE1_LINES.join("\n");
const TEXT2 = PAGE2_LINES.join("\n");
const TEXT1_FLAT = PAGE1_LINES.join("");
const TEXT2_FLAT = PAGE2_LINES.join("");

function fieldStub(value = "") {
  return { value, dataset: {} };
}

function createOcrSelectorStub() {
  const state = { hidden: true, oninput: null, onclick: null };
  let html = "";
  let rows = [];
  return {
    get hidden() { return state.hidden; },
    set hidden(v) { state.hidden = v; },
    get innerHTML() { return html; },
    set innerHTML(v) {
      html = String(v);
      rows = [];
      const rowPattern = /data-section="(\d+)"[^>]*>\s*<textarea[^>]*>([\s\S]*?)<\/textarea>/g;
      let match;
      while ((match = rowPattern.exec(html))) {
        const row = { dataset: { section: match[1] } };
        const input = {
          value: match[2],
          style: {},
          scrollHeight: 24,
          closest: () => row,
        };
        row.input = input;
        rows.push(row);
      }
    },
    get oninput() { return state.oninput; },
    set oninput(v) { state.oninput = v; },
    get onclick() { return state.onclick; },
    set onclick(v) { state.onclick = v; },
    querySelector() { return null; },
    querySelectorAll(selector) {
      if (selector === ".ocr-line-selector__input") return rows.map((row) => row.input);
      if (selector === ".ocr-line-selector__row") return rows;
      return [];
    },
    get rows() { return rows; },
  };
}

function createHarness(opts = {}) {
  const { secondImageDataUrl = "data:image/jpeg;base64,img2", fetchReturnsText2 = true, firstResponseStatus = "done", firstText = TEXT1, secondText = TEXT2, failSecondOnce = false, holdLogs = false } = opts;

  const ocrSel = createOcrSelectorStub();
  const quoteContent = fieldStub("");
  const ocrStatus = { textContent: "" };
  const ocrButton = { disabled: false };
  const aiOcrButton = { disabled: false };
  const retryButton = { hidden: true, disabled: false };

  const formFields = {
    '[name="bookId"]': fieldStub("b1"),
    '[name="id"]': fieldStub("q1"),
    '[name="page"]': fieldStub("10"),
    '[name="kind"]': fieldStub("quote"),
    '[name="reflection"]': fieldStub(""),
    '[name="tags"]': fieldStub(""),
  };
  const quoteForm = {
    dataset: {},
    querySelector: (sel) => formFields[sel] || fieldStub(""),
  };

  const elsOverrides = { ocrLineSelector: ocrSel, quoteContent, ocrStatus, ocrButton, aiOcrButton, quoteForm };

  const document = {
    querySelector: () => ({ value: "", dataset: {}, classList: { add() {}, remove() {} }, querySelector: () => null }),
    querySelectorAll: () => [],
    createElement: () => ({ getContext: () => ({ drawImage() {} }), toDataURL: () => "data:image/jpeg;base64,x" }),
    getElementById: id => id === "retrySecondPageOcrBtn" ? retryButton : ({ value: "" }),
    body: {},
    addEventListener() {},
  };
  const window = {
    PAPER_READING_APP_CONFIG: { backendBaseUrl: "" },
    dispatchEvent() {}, addEventListener() {}, removeEventListener() {},
    setTimeout: () => 0, clearTimeout() {}, confirm: () => true, location: {},
  };

  const fetchCalls = [];
  const ocrPayloads = [];
  let logRefreshes = 0;
  // First call returns TEXT1, subsequent calls return TEXT2.
  let callIndex = 0;
  const context = {
    console, document, window,
    mockLoadRemoteLogs: () => { logRefreshes++; return holdLogs ? new Promise(() => {}) : Promise.resolve(); },
    localStorage: { getItem: () => "tok", setItem() {}, removeItem() {} },
    fetch: async (url, opts2) => {
      fetchCalls.push(String(url));
      if (String(url).includes("/api/quotes/ocr")) {
        const isFirstCall = callIndex === 0;
        const payload = JSON.parse(opts2.body);
        ocrPayloads.push(payload);
        const recognizedText = isFirstCall ? firstText
          : (fetchReturnsText2 && !(failSecondOnce && callIndex === 1) ? secondText : "");
        const responseStatus = isFirstCall ? firstResponseStatus : (recognizedText ? "done" : "failed");
        callIndex++;
        return {
          ok: true, status: 200,
          headers: { get: () => "application/json" },
          json: async () => payload.previewOnly
            ? ({ status: responseStatus, recognizedText })
            : ({
            state: {
              books: [{ id: "b1", title: "B" }], sessions: [],
              quotes: [{ id: "q1", bookId: "b1", content: recognizedText, imageUrl: "/media/u/x.jpg", ocrStatus: responseStatus }],
              chatHistories: {}, connections: [],
            },
            stateVersion: "v1",
            quoteId: "q1",
            status: responseStatus,
            recognizedText: responseStatus === "pending" ? "" : recognizedText,
          }),
        };
      }
      return { ok: true, status: 200, headers: { get: () => "application/json" }, json: async () => ({ logs: [] }) };
    },
    CustomEvent: function(t) { this.type = t; },
    URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} },
    FormData, structuredClone, Date, Math, JSON, Array, Object, String, Number, Boolean, RegExp,
    setTimeout, clearTimeout,
  };

  const sourceWithoutBoot = appSource.replace(/\nbindEvents\(\);\nrender\(\);[\s\S]*$/, "\n");
  const instrumented = `${sourceWithoutBoot}
renderHero = () => {};
renderSummary = () => {};
renderQuotes = () => {};
renderConnections = () => {};
renderBooks = () => {};
renderImagePreview = () => {};
resizeImageToDataUrl = async () => "data:image/jpeg;base64,compressed";
renderModelLogs = () => {};
loadRemoteLogs = mockLoadRemoteLogs;
scheduleOcrStatusRefresh = () => {};
showToast = () => {};
isTabActive = () => false;
globalThis.__hooks = {
  els,
  runOcrFromImage,
  retrySecondPageOcr,
  rebuildQuoteContentFromOcrPanel,
  handleQuoteImage2Change,
  loadQuoteImageSelection,
  setState(v) { state = v; },
  getState() { return state; },
  setCurrentUser(v) { currentUser = v; },
  setAuthToken(v) { authToken = v; },
  setPendingImage(v) { pendingQuoteImage = v; },
  setPendingImage2(v) { pendingQuoteImage2 = v; },
  getPendingImages() { return { first: pendingQuoteImage, second: pendingQuoteImage2 }; },
};
`;
  vm.runInNewContext(instrumented, context, { filename: "app.js" });
  const hooks = context.__hooks;
  Object.assign(hooks.els, elsOverrides);
  hooks.setCurrentUser({ id: "u1", username: "t" });
  hooks.setAuthToken("tok");
  hooks.setState({ books: [{ id: "b1", title: "B" }], sessions: [], quotes: [], chatHistories: {}, connections: [] });
  hooks.setPendingImage({ name: "p1.jpg", dataUrl: "data:image/jpeg;base64,img1", ocrSource: "" });
  if (secondImageDataUrl) {
    hooks.setPendingImage2({ name: "p2.jpg", dataUrl: secondImageDataUrl, ocrSource: "" });
  }
  return { hooks, ocrSel, quoteContent, ocrStatus, fetchCalls, ocrPayloads, ocrButton, aiOcrButton, retryButton, getLogRefreshes: () => logRefreshes };
}

test("two images: fast OCR preserves both pages' Baidu visual lines before rebuilding content", async () => {
  const { hooks, ocrSel, quoteContent, fetchCalls } = createHarness();
  await hooks.runOcrFromImage("fast");

  const ocrCalls = fetchCalls.filter((u) => u.includes("/api/quotes/ocr"));
  assert.equal(ocrCalls.length, 2, "must call OCR API twice — once per image");
  assert.equal(quoteContent.value, `${TEXT1_FLAT}\n\n${TEXT2_FLAT}`, "textarea must reflow each page and retain the page break");
  assert.deepEqual(
    Array.from(ocrSel.rows, (row) => row.dataset.section),
    ["0", "0", "0", "1", "1", "1"],
    "line editor must receive all original lines from page 1 and page 2",
  );
});

test("two images: sentence split across the page boundary joins seamlessly (no blank gap)", async () => {
  // 照片把同一句裁到两页：页 1 末行无句末标点。页边界绝不能插空行——
  // 句子中间出现空白段是用户必须手动删的坏结果（bug 修复）。
  const SPLIT_TEXT1 = ["第一页第一行。", "第一页第二行。", "……正常和"].join("\n");
  const SPLIT_TEXT2 = ["可以接受，或者根本无法被看见，直接隐形。", "第二页第二行。"].join("\n");
  const { hooks, ocrSel, quoteContent } = createHarness({ firstText: SPLIT_TEXT1, secondText: SPLIT_TEXT2 });
  await hooks.runOcrFromImage("fast");

  assert.equal(
    quoteContent.value,
    "第一页第一行。第一页第二行。……正常和可以接受，或者根本无法被看见，直接隐形。第二页第二行。",
    "split sentence must join without a blank line, keeping the paragraph continuous",
  );
  assert.deepEqual(
    Array.from(ocrSel.rows, (row) => row.dataset.section),
    ["0", "0", "0", "1", "1"],
    "the editor keeps separate sections even though the final paragraph is continuous",
  );
  assert.equal(ocrSel.rows[2].input.value, "……正常和");
  assert.equal(ocrSel.rows[3].input.value, "可以接受，或者根本无法被看见，直接隐形。");
  const firstLineOnPage2 = ocrSel.rows[3].input;
  firstLineOnPage2.classList = { contains: (name) => name === "ocr-line-selector__input" };
  firstLineOnPage2.value = "可以接受。";
  ocrSel.oninput({ target: firstLineOnPage2 });
  assert.equal(ocrSel.rows[2].input.value, "……正常和", "editing page 2 does not change page 1");
  assert.equal(quoteContent.value, "第一页第一行。第一页第二行。……正常和可以接受。第二页第二行。");
});

test("two images: one recognized line per page produces two editable rows", async () => {
  const { hooks, ocrSel, quoteContent } = createHarness({ firstText: "前半句", secondText: "后半句。" });
  await hooks.runOcrFromImage("fast");

  assert.equal(ocrSel.hidden, false);
  assert.deepEqual(ocrSel.rows.map((row) => row.input.value), ["前半句", "后半句。"]);
  assert.equal(quoteContent.value, "前半句后半句。");
});

test("two images: status text reflects two-page completion", async () => {
  const { hooks, ocrStatus } = createHarness();
  await hooks.runOcrFromImage("fast");
  assert.ok(ocrStatus.textContent.includes("两页"), "status text must mention 两页 when second page succeeds");
});

test("single image: fast OCR calls API once, no concatenation", async () => {
  const { hooks, quoteContent, fetchCalls } = createHarness({ secondImageDataUrl: null });
  await hooks.runOcrFromImage("fast");

  const ocrCalls = fetchCalls.filter((u) => u.includes("/api/quotes/ocr"));
  assert.equal(ocrCalls.length, 1, "must call OCR API exactly once when only one image is loaded");
  assert.equal(quoteContent.value, TEXT1_FLAT, "textarea contains the reflowed first-image text");
});

test("two images: second page returns no text — only first page text kept", async () => {
  const { hooks, quoteContent } = createHarness({ fetchReturnsText2: false });
  await hooks.runOcrFromImage("fast");
  assert.equal(quoteContent.value, TEXT1_FLAT, "textarea keeps first page text when second page OCR returns nothing");
});

test("AI path ignores second image (second API call not made)", async () => {
  // AI path returns status "pending" — the second-page branch is in the fast-path
  // else block, so a "pending" response skips it entirely.
  const { hooks, fetchCalls } = createHarness({ firstResponseStatus: "pending" });
  await hooks.runOcrFromImage("ai");

  const ocrCalls = fetchCalls.filter((u) => u.includes("/api/quotes/ocr"));
  assert.equal(ocrCalls.length, 1, "AI path must not trigger second-page OCR (async path, out of Phase 1 scope)");
});

test("separate captures: adding the second photo keeps the first photo intact", async () => {
  const { hooks } = createHarness({ secondImageDataUrl: null });
  hooks.setPendingImage(null);
  hooks.setPendingImage2(null);

  await hooks.loadQuoteImageSelection([{ name: "page-1.jpg" }]);
  await hooks.handleQuoteImage2Change({ name: "page-2.jpg" });

  const { first, second } = hooks.getPendingImages();
  assert.equal(first.name, "page-1.jpg");
  assert.equal(second.name, "page-2.jpg");
});

test("OCR line editor retains the blank separator between two photo pages", () => {
  const { hooks, quoteContent } = createHarness({ secondImageDataUrl: null });
  const input = (value, section) => ({
    value,
    closest: () => ({ dataset: { section: String(section) } }),
  });
  const selector = {
    querySelectorAll: () => [
      input("第一页第一行", 0),
      input("第一页第二行", 0),
      input("第二页第一行", 1),
      input("第二页第二行", 1),
    ],
  };

  hooks.rebuildQuoteContentFromOcrPanel(selector);
  assert.equal(quoteContent.value, "第一页第一行第一页第二行\n\n第二页第一行第二页第二行");
});


test("OCR completion restores controls even if diagnostic refresh never settles", { timeout: 400 }, async () => {
  const h = createHarness({ secondImageDataUrl: null, holdLogs: true });
  await h.hooks.runOcrFromImage();
  assert.match(h.ocrStatus.textContent, /整页识别完成/);
  assert.equal(h.ocrButton.disabled, false);
  assert.equal(h.aiOcrButton.disabled, false);
  assert.equal(h.getLogRefreshes(), 1);
});

test("page two has a persistent independent retry and does not rewrite first-page state", async () => {
  const h = createHarness({ failSecondOnce: true });
  await h.hooks.runOcrFromImage();
  assert.match(h.ocrStatus.textContent, /第 1 页结果已保留；第 2 页识别失败/);
  assert.equal(h.retryButton.hidden, false);
  assert.equal(h.quoteContent.value, TEXT1_FLAT);
  assert.equal(h.hooks.getState().quotes[0].content, TEXT1);
  h.quoteContent.value = "手动修改的第 1 页。";
  await h.hooks.retrySecondPageOcr();
  assert.match(h.ocrStatus.textContent, /两页识别完成/);
  assert.equal(h.retryButton.hidden, true);
  assert.equal(h.quoteContent.value, "手动修改的第 1 页。\n\n" + TEXT2_FLAT);
  assert.deepEqual(h.ocrPayloads.map(p => Boolean(p.previewOnly)), [false, true, true]);
  assert.equal(h.hooks.getState().quotes[0].content, TEXT1);
});
