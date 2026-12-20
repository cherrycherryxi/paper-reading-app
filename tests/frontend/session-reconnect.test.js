const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../app.js"), "utf8")
  .replace(/\nbindEvents\(\);\nrender\(\);[\s\S]*$/, "\n");

function sessionHarness() {
  const nodes = new Map();
  const node = id => {
    if (!nodes.has(id)) {
      const classes = new Set();
      nodes.set(id, {
        classList: { toggle(k, on) { return on ? classes.add(k) : classes.delete(k); }, contains: k => classes.has(k) },
        value: "",
        textContent: "",
        disabled: false,
      });
    }
    return nodes.get(id);
  };
  const local = new Map([["paper-reading-auth-token-v1", "old-token"]]);
  const notices = [];
  const user = { id: "u", username: "reader" };
  const latest = { books: [{ id: "b", title: "Reading" }] };
  let mode = "offline";
  const context = {
    window: { addEventListener() {}, dispatchEvent() {} },
    document: { body: node("body"), querySelector: s => node(s.slice(1)), querySelectorAll: () => [], getElementById: node, addEventListener() {} },
    localStorage: { getItem: k => local.get(k) || "", setItem: (k, v) => local.set(k, v), removeItem: k => local.delete(k) },
    console, structuredClone, setTimeout, clearTimeout,
    CustomEvent: function(t) { this.type = t; },
    fetch: async (url, options) => {
      if (String(url).endsWith("/api/session")) {
        assert.equal(options.headers.Authorization, "Bearer old-token");
        if (mode === "offline") throw new TypeError("Failed to fetch");
        const status = mode === "expired" ? 401 : mode === "unavailable" ? 503 : 200;
        return { status, ok: status === 200, headers: { get: () => "application/json" }, json: async () => ({ user, state: latest, stateVersion: "v1" }) };
      }
      return { status: 200, ok: true, headers: { get: () => "application/json" }, json: async () => ({ logs: [] }) };
    },
    notices,
  };
  vm.runInNewContext(source + `
render = () => renderAuthPanels();
showToast = text => notices.push(text);
maybeHandleSignupIntent = () => {};
scheduleOcrStatusRefresh = () => {};
migrateLocalCustomTagsIntoState = () => {};
recoverRememberedOcrRequests = async () => {};
recoverStalePendingOcr = async () => {};
renderModelLogs = () => {};
globalThis.h = { loadSession, token: () => authToken, user: () => currentUser, state: () => state };
`, context);
  return { h: context.h, node, notices, local, setMode: v => { mode = v; } };
}

test("initial refresh offline keeps existing token and shows reconnect, then recovers without logging in", async () => {
  const { h, node, notices, setMode, local } = sessionHarness();
  await h.loadSession();
  assert.equal(h.token(), "old-token");
  assert.equal(local.get("paper-reading-auth-token-v1"), "old-token");
  assert.equal(h.user(), null, "a persisted token does not imply a verified user");
  assert.equal(node("authPanel").classList.contains("is-hidden"), true);
  assert.equal(node("sessionReconnectPanel").classList.contains("is-hidden"), false);
  assert.equal(node("sessionReconnectBtn").disabled, false);
  assert.match(notices.at(-1), /登录状态已保留/);
  setMode("ok");
  await h.loadSession();
  assert.equal(h.user().id, "u");
  assert.equal(h.state().books[0].id, "b");
  assert.equal(node("sessionReconnectPanel").classList.contains("is-hidden"), true);
});

test("temporary server failure does not erase an already loaded user; 401 still ends the session", async () => {
  const { h, setMode, node, local } = sessionHarness();
  setMode("ok");
  await h.loadSession();
  setMode("unavailable");
  await h.loadSession();
  assert.equal(h.token(), "old-token");
  assert.equal(h.user().id, "u");
  assert.equal(h.state().books[0].id, "b");
  setMode("expired");
  await h.loadSession();
  assert.equal(h.token(), "");
  assert.equal(h.user(), null);
  assert.equal(local.has("paper-reading-auth-token-v1"), false);
  assert.equal(node("authPanel").classList.contains("is-hidden"), false);
});
