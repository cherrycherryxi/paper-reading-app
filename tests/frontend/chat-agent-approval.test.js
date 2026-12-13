const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const chatJsPath = path.join(__dirname, "..", "..", "chat.js");
const chatSource = fs.readFileSync(chatJsPath, "utf8");

function createElementStub(tagName = "div") {
  let innerHTML = "";
  const children = [];
  const listeners = new Map();
  const classSet = new Set();

  const element = {
    tagName: tagName.toUpperCase(),
    value: "",
    disabled: false,
    textContent: "",
    scrollTop: 0,
    scrollHeight: 0,
    children,
    style: {},
    dataset: {},
    parentNode: null,
    _removed: false,
    classList: {
      add(...names) {
        names.forEach((name) => classSet.add(name));
      },
      remove(...names) {
        names.forEach((name) => classSet.delete(name));
      },
      contains(name) {
        return classSet.has(name);
      },
    },
    get innerHTML() {
      return innerHTML;
    },
    set innerHTML(value) {
      innerHTML = String(value);
      children.length = 0;
      if (innerHTML.includes("agent-confirm-btn")) {
        const confirmBtn = createElementStub("button");
        confirmBtn.className = "agent-confirm-btn button button-primary button-small";
        confirmBtn.textContent = "确认执行";
        confirmBtn.parentNode = element;
        children.push(confirmBtn);
      }
      if (innerHTML.includes("agent-cancel-btn")) {
        const cancelBtn = createElementStub("button");
        cancelBtn.className = "agent-cancel-btn button button-ghost button-small";
        cancelBtn.textContent = "忽略";
        cancelBtn.parentNode = element;
        children.push(cancelBtn);
      }
      if (innerHTML.includes("chat-welcome")) {
        const welcome = createElementStub("div");
        welcome.className = "chat-welcome";
        welcome.parentNode = element;
        children.push(welcome);
      }
    },
    appendChild(child) {
      child.parentNode = element;
      children.push(child);
      element.scrollHeight += 1;
      return child;
    },
    remove() {
      element._removed = true;
      if (element.parentNode) {
        const index = element.parentNode.children.indexOf(element);
        if (index >= 0) {
          element.parentNode.children.splice(index, 1);
        }
      }
    },
    addEventListener(type, handler) {
      listeners.set(type, handler);
    },
    dispatch(type, event = {}) {
      const handler = listeners.get(type);
      if (handler) {
        return handler(event);
      }
      return undefined;
    },
    querySelector(selector) {
      if (selector.startsWith(".")) {
        const className = selector.slice(1);
        return children.find((child) => (child.className || "").split(/\s+/).includes(className)) || null;
      }
      return null;
    },
    querySelectorAll(selector) {
      if (selector.startsWith(".")) {
        const className = selector.slice(1);
        return children.filter((child) => (child.className || "").split(/\s+/).includes(className));
      }
      return [];
    },
  };

  return element;
}

function createHarness(overrides = {}) {
  const elements = new Map();
  const toasts = [];
  const apiCalls = [];
  const dispatchedEvents = [];
  let remoteLogLoads = 0;

  function getElement(selector) {
    if (!elements.has(selector)) {
      const element = createElementStub("div");
      if (selector === "#chatMessages") {
        element.innerHTML = '<div class="chat-welcome">选择一本书，开始探讨。</div>';
      }
      elements.set(selector, element);
    }
    return elements.get(selector);
  }

  const document = {
    querySelector(selector) {
      return getElement(selector);
    },
    querySelectorAll() {
      return [];
    },
    createElement(tagName) {
      return createElementStub(tagName);
    },
  };

  const appState = {
    books: [{ id: "book-1", title: "Test Book", author: "Author", tags: [], notes: "" }],
    quotes: [],
    sessions: [],
    chatHistories: {},
  };

  const defaultApiFetch = async (url, options) => {
    apiCalls.push({ url, options });
    if (url === "/api/chat") {
      return {
        reply: "assistant reply",
        history: [
          { role: "user", content: "hello" },
          { role: "assistant", content: "assistant reply" },
        ],
        actions: [
          {
            id: "action-1",
            type: "tag",
            data: { tags: ["哲学"] },
            status: "PENDING_APPROVAL",
          },
        ],
      };
    }
    if (url === "/api/agent-actions/action-1/approve") {
      return {
        ok: true,
        action: { id: "action-1", status: "EXECUTED" },
        state: {
          ...appState,
          books: [{ ...appState.books[0], tags: ["哲学"] }],
        },
      };
    }
    if (url === "/api/agent-actions/action-1/reject") {
      return { ok: true, action: { id: "action-1", status: "REJECTED" } };
    }
    throw new Error(`Unhandled apiFetch: ${url}`);
  };

  const apiFetch = overrides.apiFetch || defaultApiFetch;
  const windowListeners = new Map();

  const window = {
    paperReadingApp: {
      requireAuth() {
        return true;
      },
      apiFetch,
      getState() {
        return appState;
      },
      setChatHistoryForBook(bookId, history) {
        appState.chatHistories[bookId || "__general__"] = history;
      },
      getChatHistoryForBook(bookId) {
        return appState.chatHistories[bookId || "__general__"] || [];
      },
      loadRemoteLogs: async () => {
        remoteLogLoads += 1;
      },
      getActiveChatBookId: () => "book-1",
      showToast(message) {
        toasts.push(message);
      },
      clearChatHistory: async () => {},
      getStateForTest: () => appState,
      ...overrides.paperReadingApp,
    },
    addEventListener(type, handler) {
      if (!windowListeners.has(type)) {
        windowListeners.set(type, []);
      }
      windowListeners.get(type).push(handler);
    },
    dispatchEvent(event) {
      dispatchedEvents.push(event.type);
      for (const handler of windowListeners.get(event.type) || []) {
        handler(event);
      }
    },
    CustomEvent: function CustomEvent(type) {
      this.type = type;
    },
    confirm() {
      return true;
    },
    setTimeout(fn) {
      fn();
      return 1;
    },
    clearTimeout() {},
  };

  const context = {
    console: overrides.console || console,
    document,
    window,
    CustomEvent: window.CustomEvent,
    setTimeout: window.setTimeout,
    clearTimeout: window.clearTimeout,
  };
  if (overrides.AbortSignal) {
    context.AbortSignal = overrides.AbortSignal;
  }

  vm.runInNewContext(chatSource, context, { filename: "chat.js" });

  const input = getElement("#chatInput");
  const sendBtn = getElement("#chatSendBtn");
  const messages = getElement("#chatMessages");
  const bookSelect = getElement("#chatBookSelect");
  bookSelect.value = "book-1";

  return {
    input,
    sendBtn,
    messages,
    bookSelect,
    apiCalls,
    toasts,
    dispatchedEvents,
    getRemoteLogLoads() {
      return remoteLogLoads;
    },
    getConfirmContainer() {
      return messages.children.find((child) => child.className === "agent-confirm") || null;
    },
    getAppState() {
      return appState;
    },
  };
}

test("e2e: approving an agent action calls backend execute endpoint and updates state", async () => {
  const harness = createHarness();
  harness.input.value = "hello";

  await harness.sendBtn.dispatch("click");

  const confirmContainer = harness.getConfirmContainer();
  assert.ok(confirmContainer, "expected confirm container");
  const confirmBtn = confirmContainer.querySelector(".agent-confirm-btn");
  assert.ok(confirmBtn);

  await confirmBtn.onclick();

  assert.deepEqual(
    harness.apiCalls.map((call) => call.url),
    ["/api/chat", "/api/agent-actions/action-1/approve"]
  );
  assert.deepEqual(harness.getAppState().books[0].tags, ["哲学"]);
  assert.ok(harness.toasts.includes("操作已执行"));
  assert.ok(harness.dispatchedEvents.includes("paper-reading-data-changed"));
  assert.equal(harness.getRemoteLogLoads(), 2);
});

test("OPT-155: tag confirmation escapes model-provided HTML before inserting it", async () => {
  const maliciousTag = '<img src=x onerror="window.injected=1">&\"';
  let harness;
  harness = createHarness({
    apiFetch: async (url, options) => {
      harness.apiCalls.push({ url, options });
      if (url === "/api/chat") {
        return {
          reply: "assistant reply",
          history: [],
          actions: [{ id: "action-1", type: "tag", data: { tags: [maliciousTag] }, status: "PENDING_APPROVAL" }],
        };
      }
      throw new Error(`Unhandled apiFetch: ${url}`);
    },
  });
  harness.input.value = "hello";

  await harness.sendBtn.dispatch("click");

  const cardHtml = harness.getConfirmContainer().innerHTML;
  assert.match(cardHtml, /&lt;img src=x onerror=&quot;window\.injected=1&quot;&gt;&amp;&quot;/);
  assert.doesNotMatch(cardHtml, /<img/);
});

test("OPT-155: executed and rejected tag status bubbles keep raw text", async () => {
  const tag = "R&D";
  function createTagHarness() {
    let harness;
    harness = createHarness({
      apiFetch: async (url, options) => {
        harness.apiCalls.push({ url, options });
        if (url === "/api/chat") {
          return {
            reply: "assistant reply",
            history: [],
            actions: [{ id: "action-1", type: "tag", data: { tags: [tag] }, status: "PENDING_APPROVAL" }],
          };
        }
        if (url === "/api/agent-actions/action-1/approve") {
          return { ok: true, state: harness.getAppState() };
        }
        if (url === "/api/agent-actions/action-1/reject") {
          return { ok: true };
        }
        throw new Error(`Unhandled apiFetch: ${url}`);
      },
    });
    return harness;
  }

  for (const [buttonSelector, expectedPrefix] of [[".agent-confirm-btn", "✅ 已执行"], [".agent-cancel-btn", "⏭ 已忽略"]]) {
    const harness = createTagHarness();
    harness.input.value = "hello";
    await harness.sendBtn.dispatch("click");
    await harness.getConfirmContainer().querySelector(buttonSelector).onclick();
    const statusBubble = harness.messages.children.find((child) => child.className === "chat-bubble chat-bubble-system");
    assert.equal(statusBubble.textContent, `${expectedPrefix}：🏷 添加标签：${tag}`);
    assert.doesNotMatch(statusBubble.textContent, /&amp;/);
  }
});

test("e2e: approving add_book action preserves current associated book selection", async () => {
  const harness = createHarness({
    apiFetch: async (url, options) => {
      harness.apiCalls.push({ url, options });
      if (url === "/api/chat") {
        return {
          reply: "assistant reply",
          history: [],
          actions: [
            {
              id: "action-1",
              type: "add_book",
              data: { title: "New Book", author: "Writer" },
              status: "PENDING_APPROVAL",
            },
          ],
        };
      }
      if (url === "/api/agent-actions/action-1/approve") {
        return {
          ok: true,
          action: { id: "action-1", status: "EXECUTED" },
          state: {
            ...harness.getAppState(),
            books: [
              ...harness.getAppState().books,
              { id: "book-2", title: "New Book", author: "Writer", tags: [], notes: "" },
            ],
          },
        };
      }
      throw new Error(`Unhandled apiFetch: ${url}`);
    },
  });
  harness.input.value = "hello";

  await harness.sendBtn.dispatch("click");
  const confirmContainer = harness.getConfirmContainer();
  const confirmBtn = confirmContainer.querySelector(".agent-confirm-btn");
  await confirmBtn.onclick();

  assert.equal(harness.bookSelect.value, "book-1");
  assert.equal(harness.getAppState().books.length, 2);
});

test("e2e: paper-reading-data-changed event does not reset current associated book selection", async () => {
  const harness = createHarness({
    apiFetch: async (url, options) => {
      harness.apiCalls.push({ url, options });
      if (url === "/api/chat") {
        return {
          reply: "assistant reply",
          history: [],
          actions: [
            {
              id: "action-1",
              type: "add_book",
              data: { title: "New Book", author: "Writer" },
              status: "PENDING_APPROVAL",
            },
          ],
        };
      }
      if (url === "/api/agent-actions/action-1/approve") {
        return {
          ok: true,
          action: { id: "action-1", status: "EXECUTED" },
          state: {
            ...harness.getAppState(),
            books: [
              ...harness.getAppState().books,
              { id: "book-2", title: "New Book", author: "Writer", tags: [], notes: "" },
            ],
          },
        };
      }
      throw new Error(`Unhandled apiFetch: ${url}`);
    },
  });
  harness.input.value = "hello";

  await harness.sendBtn.dispatch("click");
  const confirmContainer = harness.getConfirmContainer();
  const confirmBtn = confirmContainer.querySelector(".agent-confirm-btn");
  await confirmBtn.onclick();

  assert.ok(harness.dispatchedEvents.includes("paper-reading-data-changed"));
  assert.equal(harness.bookSelect.value, "book-1");
});

test("e2e: rejecting an agent action calls backend reject endpoint and removes confirmation UI", async () => {
  const harness = createHarness();
  harness.input.value = "hello";

  await harness.sendBtn.dispatch("click");

  const confirmContainer = harness.getConfirmContainer();
  assert.ok(confirmContainer, "expected confirm container");
  const cancelBtn = confirmContainer.querySelector(".agent-cancel-btn");
  assert.ok(cancelBtn);

  await cancelBtn.onclick();

  assert.deepEqual(
    harness.apiCalls.map((call) => call.url),
    ["/api/chat", "/api/agent-actions/action-1/reject"]
  );
  assert.equal(harness.getConfirmContainer(), null);
});

test("OPT-156: reject failure keeps confirmation card and allows retry", async () => {
  let rejectAttempts = 0;
  const harness = createHarness({
    apiFetch: async (url, options) => {
      harness.apiCalls.push({ url, options });
      if (url === "/api/chat") {
        return {
          reply: "assistant reply",
          history: [],
          actions: [{ id: "action-1", type: "tag", data: { tags: ["哲学"] }, status: "PENDING_APPROVAL" }],
        };
      }
      if (url === "/api/agent-actions/action-1/reject") {
        rejectAttempts += 1;
        if (rejectAttempts === 1) throw new Error("backend failed");
        return { ok: true, action: { id: "action-1", status: "REJECTED" } };
      }
      throw new Error(`Unhandled apiFetch: ${url}`);
    },
  });
  harness.input.value = "hello";

  await harness.sendBtn.dispatch("click");
  const confirmContainer = harness.getConfirmContainer();
  const cancelBtn = confirmContainer.querySelector(".agent-cancel-btn");
  const confirmBtn = confirmContainer.querySelector(".agent-confirm-btn");

  await cancelBtn.onclick();

  assert.equal(harness.getConfirmContainer(), confirmContainer);
  assert.equal(cancelBtn.textContent, "重试忽略");
  assert.equal(cancelBtn.disabled, false);
  assert.equal(confirmBtn.disabled, false);
  assert.ok(harness.toasts.includes("忽略失败，请重试"));
  assert.equal(
    harness.messages.children.some((child) => child.className === "chat-bubble chat-bubble-system"),
    false
  );

  await cancelBtn.onclick();

  assert.equal(rejectAttempts, 2);
  assert.equal(harness.getConfirmContainer(), null);
  assert.ok(harness.messages.children.some((child) => child.className === "chat-bubble chat-bubble-system"));
});

test("e2e: execution failure is surfaced in the confirmation button state", async () => {
  const errors = [];
  const harness = createHarness({
    console: {
      ...console,
      error(...args) {
        errors.push(args.join(" "));
      },
    },
    apiFetch: async (url, options) => {
      harness?.apiCalls?.push?.({ url, options });
      if (url === "/api/chat") {
        return {
          reply: "assistant reply",
          history: [],
          actions: [{ id: "action-1", type: "tag", data: { tags: ["哲学"] }, status: "PENDING_APPROVAL" }],
        };
      }
      if (url === "/api/agent-actions/action-1/approve") {
        throw new Error("backend failed");
      }
      throw new Error(`Unhandled apiFetch: ${url}`);
    },
  });
  harness.input.value = "hello";

  await harness.sendBtn.dispatch("click");
  const confirmContainer = harness.getConfirmContainer();
  const confirmBtn = confirmContainer.querySelector(".agent-confirm-btn");

  await confirmBtn.onclick();

  // After P0 retry support, failures show "重试" instead of a terminal error.
  assert.equal(confirmBtn.textContent, "重试");
  assert.equal(confirmBtn.disabled, false);
  assert.ok(errors.some((line) => line.includes("approveAction error:")));
});

test("bug-615: approve timeout surfaces a retryable error instead of hanging on 执行中...", async () => {
  let approveCalls = 0;
  const toasts = [];
  const fakeSignal = { aborted: false, timeoutMs: 0 };
  let harness;

  harness = createHarness({
    AbortSignal: {
      timeout(ms) {
        fakeSignal.timeoutMs = ms;
        return fakeSignal;
      },
    },
    paperReadingApp: {
      showToast(message) {
        toasts.push(message);
      },
    },
    apiFetch: async (url, options) => {
      harness.apiCalls.push({ url, options });
      if (url === "/api/chat") {
        return {
          reply: "assistant reply",
          history: [],
          actions: [{ id: "action-1", type: "tag", data: { tags: ["哲学"] }, status: "PENDING_APPROVAL" }],
        };
      }
      if (url === "/api/agent-actions/action-1/approve") {
        approveCalls += 1;
        if (approveCalls === 1) {
          // Simulate a lost response: AbortSignal.timeout fires, fetch rejects.
          assert.equal(options.signal, fakeSignal);
          fakeSignal.aborted = true;
          throw new Error("The operation was aborted");
        }
        return { ok: true, action: { id: "action-1", status: "EXECUTED" }, state: harness.getAppState() };
      }
      throw new Error(`Unhandled apiFetch: ${url}`);
    },
  });

  harness.input.value = "hello";
  await harness.sendBtn.dispatch("click");
  const confirmContainer = harness.getConfirmContainer();
  const confirmBtn = confirmContainer.querySelector(".agent-confirm-btn");

  await confirmBtn.onclick();

  assert.equal(confirmBtn.textContent, "重试");
  assert.equal(confirmBtn.disabled, false);
  assert.equal(fakeSignal.timeoutMs, 30000);
  assert.ok(toasts.includes("请求超时，操作可能已执行，请刷新确认"));

  // Retry succeeds: the backend treats an already-EXECUTED approve as idempotent.
  await confirmBtn.onclick();
  assert.equal(approveCalls, 2);
  assert.equal(harness.getConfirmContainer(), null);
});

// E24: streaming chat inactivity timeout + retry.
//
// The default createHarness exposes no global fetch (so chat.js falls back to
// the non-streaming apiFetch path). This streaming case needs its own context
// with: a real-ish global fetch whose reader never resolves, controllable
// timers (so we can fast-forward the 30s idle window), and AbortController +
// TextDecoder. We build that minimal context here and reuse createElementStub.
function createStreamHarness({ stallingFetch }) {
  const elements = new Map();
  function getElement(selector) {
    if (!elements.has(selector)) {
      const element = createElementStub("div");
      if (selector === "#chatMessages") {
        element.innerHTML = '<div class="chat-welcome">选择一本书，开始探讨。</div>';
      }
      elements.set(selector, element);
    }
    return elements.get(selector);
  }

  const document = {
    querySelector(selector) {
      return getElement(selector);
    },
    querySelectorAll() {
      return [];
    },
    createElement(tagName) {
      return createElementStub(tagName);
    },
  };

  const appState = {
    books: [{ id: "book-1", title: "Test Book", author: "Author", tags: [], notes: "" }],
    quotes: [],
    sessions: [],
    chatHistories: {},
  };

  // Controllable fake timers. Each setTimeout registers a timer keyed by id;
  // tick(ms) fires any timer whose delay has elapsed.
  let now = 0;
  let nextId = 1;
  const timers = new Map();
  const fakeSetTimeout = (fn, delay) => {
    const id = nextId++;
    timers.set(id, { fn, at: now + (delay || 0) });
    return id;
  };
  const fakeClearTimeout = (id) => {
    timers.delete(id);
  };
  const tick = (ms) => {
    now += ms;
    for (const [id, timer] of [...timers.entries()]) {
      if (timer.at <= now) {
        timers.delete(id);
        timer.fn();
      }
    }
  };

  const window = {
    paperReadingApp: {
      requireAuth: () => true,
      getState: () => appState,
      setChatHistoryForBook(bookId, history) {
        appState.chatHistories[bookId || "__general__"] = history;
      },
      getChatHistoryForBook(bookId) {
        return appState.chatHistories[bookId || "__general__"] || [];
      },
      loadRemoteLogs: async () => {},
      getActiveChatBookId: () => "book-1",
      showToast: () => {},
      clearChatHistory: async () => {},
      buildApiUrl: (p) => `http://test${p}`,
      getAuthToken: () => "tok",
    },
    addEventListener() {},
    dispatchEvent() {},
    CustomEvent: function CustomEvent(type) {
      this.type = type;
    },
    setTimeout: fakeSetTimeout,
    clearTimeout: fakeClearTimeout,
  };

  const context = {
    console,
    document,
    window,
    CustomEvent: window.CustomEvent,
    setTimeout: fakeSetTimeout,
    clearTimeout: fakeClearTimeout,
    fetch: stallingFetch,
    AbortController,
    TextDecoder,
    Promise,
  };

  vm.runInNewContext(chatSource, context, { filename: "chat.js" });

  const input = getElement("#chatInput");
  const sendBtn = getElement("#chatSendBtn");
  const messages = getElement("#chatMessages");
  const bookSelect = getElement("#chatBookSelect");
  bookSelect.value = "book-1";

  return { input, sendBtn, messages, bookSelect, tick };
}

test("e2e: a stalled stream is aborted after the idle timeout and shows a retry control", async () => {
  let abortedSignal = null;
  // A fetch whose reader.read() never resolves on its own, simulating a
  // silently half-closed connection. We mirror real fetch behaviour: when the
  // AbortController fires, the pending read() rejects with an AbortError.
  const stallingFetch = (_url, opts) => {
    abortedSignal = opts.signal;
    return Promise.resolve({
      ok: true,
      body: {
        getReader: () => ({
          read: () =>
            new Promise((_resolve, reject) => {
              opts.signal.addEventListener("abort", () => {
                const err = new Error("The operation was aborted");
                err.name = "AbortError";
                reject(err);
              });
            }),
        }),
      },
    });
  };

  const harness = createStreamHarness({ stallingFetch });
  harness.input.value = "hello";

  // Fire send; it will hang on reader.read(). Don't await — it never resolves
  // until we trip the idle timer.
  const sending = harness.sendBtn.dispatch("click");

  // Let the fetch promise resolve so resetIdle() schedules the idle timer.
  // Flush several microtask rounds so the async function advances past the
  // awaited fetch() and the resetIdle() call before we tick the fake timer.
  for (let i = 0; i < 10; i++) await Promise.resolve();

  assert.ok(abortedSignal, "expected fetch to receive an AbortSignal");
  assert.equal(abortedSignal.aborted, false, "should not be aborted before timeout");

  // Fast-forward past the 30s inactivity window.
  harness.tick(30000);

  assert.equal(abortedSignal.aborted, true, "idle timeout should abort the fetch");

  // The send promise should now settle (AbortError caught -> timeout render).
  await sending;

  const bubbles = harness.messages.children.filter((c) =>
    (c.className || "").includes("chat-bubble-assistant"),
  );
  const thinking = bubbles[bubbles.length - 1];
  assert.ok(thinking, "expected an assistant bubble");
  assert.ok(thinking.textContent.includes("超时"), `expected timeout text, got: ${thinking.textContent}`);
  assert.ok(thinking.classList.contains("chat-error"), "expected chat-error class");

  const retryBtn = thinking.children.find((c) => (c.className || "").includes("chat-retry-btn"));
  assert.ok(retryBtn, "expected an inline retry control");
  assert.equal(retryBtn.textContent, "重试");
});

// OPT-073: a non-timeout streaming error (a server-sent `data: {error}` event,
// a dropped connection, an HTTP failure) must also surface an inline retry
// control — not just the idle-timeout path.
test("e2e: a non-timeout streaming error shows an inline retry control", async () => {
  const encoder = new TextEncoder();
  let readCount = 0;
  // Streams one SSE error event then closes; chat.js throws on evt.error and
  // lands in the generic (non-AbortError) catch branch.
  const errorFetch = () =>
    Promise.resolve({
      ok: true,
      body: {
        getReader: () => ({
          read: () => {
            readCount += 1;
            if (readCount === 1) {
              return Promise.resolve({
                done: false,
                value: encoder.encode('data: {"error": "上游服务异常"}\n'),
              });
            }
            return Promise.resolve({ done: true, value: undefined });
          },
        }),
      },
    });

  const harness = createStreamHarness({ stallingFetch: errorFetch });
  harness.input.value = "hello";

  await harness.sendBtn.dispatch("click");

  const bubbles = harness.messages.children.filter((c) =>
    (c.className || "").includes("chat-bubble-assistant"),
  );
  const thinking = bubbles[bubbles.length - 1];
  assert.ok(thinking, "expected an assistant bubble");
  assert.ok(thinking.textContent.includes("出错了"), `expected error text, got: ${thinking.textContent}`);
  assert.ok(thinking.classList.contains("chat-error"), "expected chat-error class");
  assert.ok(!thinking.classList.contains("chat-bubble-loading"), "loading class should be cleared on error");

  const retryBtn = thinking.children.find((c) => (c.className || "").includes("chat-retry-btn"));
  assert.ok(retryBtn, "expected an inline retry control on a non-timeout error");
  assert.equal(retryBtn.textContent, "重试");
});
