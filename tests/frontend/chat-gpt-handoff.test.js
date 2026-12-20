const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const root = join(__dirname, "../..");
const js = readFileSync(join(root, "chat.js"), "utf8");
const html = readFileSync(join(root, "index.html"), "utf8");
const { build, format } = vm.runInNewContext(
  js.slice(js.indexOf("  function buildChatGptHandoff("), js.indexOf("  function bindChatGptHandoff(")) +
    "\n({ build: buildChatGptHandoff, format: formatChatGptHandoff });"
);

const state = {
  books: [
    { id: "b1", title: "示例书", author: "作者", notes: "书籍备注", review: "读后感" },
    { id: "b2", title: "不相干的书", notes: "不相干的书笔记" },
  ],
  quotes: [
    { id: "q1", bookId: "b1", kind: "quote", content: "摘抄一\n第二行", page: "171–172", reflection: "我的理解一",
      imageUrl: "data:private-image", ocrText: "整页原始 OCR" },
    { id: "q2", bookId: "b1", kind: "quote", content: "摘抄二", reflection: "我的理解二" },
    { id: "n1", bookId: "b1", kind: "note", content: "本书独立笔记" },
    { id: "x1", bookId: "b2", kind: "quote", content: "不相干的内容" },
  ],
  sessionToken: "private-token",
};

function full(packet) {
  return format(packet, new Set(packet.sections.map((section) => section.key)));
}

test("book handoff keeps all saved excerpts, notes, pages, and ordered current chat", () => {
  const packet = build(state, { type: "book", bookId: "b1" }, [
    { role: "user", content: "原来的提问" }, { role: "assistant", content: "原来的回答" },
  ], "现在的问题");
  const text = full(packet);
  for (const wanted of ["示例书", "作者", "171–172", "摘抄一\n> 第二行", "摘抄二", "我的理解一",
    "我的理解二", "本书独立笔记", "书籍备注", "读后感", "现在的问题"]) assert.ok(text.includes(wanted), wanted);
  assert.ok(text.indexOf("原来的提问") < text.indexOf("原来的回答"));
  assert.doesNotMatch(text, /不相干|private-image|private-token|整页原始 OCR/);
});

test("quote handoff exports only the selected quote, reflection, and saved history", () => {
  const text = full(build(state, { type: "quote", bookId: "b1", quoteId: "q1" }, [
    { role: "assistant", content: "[对话历史摘要]\n这是旧摘要" },
    { role: "tool", content: "internal tool log" },
    { role: "user", content: "单条摘抄对话" },
  ], ""));
  assert.match(text, /摘抄一[\s\S]*我的理解一[\s\S]*这是旧摘要[\s\S]*单条摘抄对话/);
  assert.doesNotMatch(text, /摘抄二|我的理解二|本书独立笔记|书籍备注|读后感|internal tool log/);
  assert.equal(build(state, { type: "quote", bookId: "b2", quoteId: "q1" }, []), null);
  assert.equal(build(state, { type: "quote", bookId: "b1", quoteId: "missing" }, []), null);
  assert.equal(build(state, { type: "global" }, []), null);
});

test("selection removes categories from exported bytes; long history is not silently trimmed", () => {
  const replies = Array.from({ length: 45 }, (_, index) => ({ role: "assistant", content: "第" + index + "轮：" + "段".repeat(220) }));
  const packet = build(state, { type: "book", bookId: "b1" }, replies, "不带这个问题");
  const text = format(packet, new Set(["history"]));
  assert.ok(text.length > 5000);
  for (const item of replies) assert.ok(text.includes(item.content));
  assert.doesNotMatch(text, /本书独立笔记|我的理解一|不带这个问题/);
  assert.match(text, /请等我追问/);
});

test("handoff is in the daily chat, and opens only a fixed noreferrer ChatGPT URL", () => {
  assert.match(html, /class="chat-composer chat-daily-only"[\s\S]*?id="chatGptHandoffBtn"[\s\S]*?id="chatResearchWorkspace"/);
  assert.match(html, /<dialog id="chatGptHandoffDialog"[\s\S]*?<textarea id="chatGptHandoffPreview"[^>]*\breadonly\b/);
  assert.match(html, /href="https:\/\/chatgpt\.com\/" target="_blank" rel="noopener noreferrer"/);
});

test("book notes count includes remarks and reviews even without standalone note cards", () => {
  const packet = build({ books: state.books, quotes: [] }, { type: "book", bookId: "b1" }, [], "");
  const notes = packet.sections.find((section) => section.key === "notes");
  assert.equal(notes.label, "本书笔记与读后感（2 项）");
  assert.match(notes.markdown, /书籍备注[\s\S]*读后感/);
});

test("handoff keeps a labelled selection group and separates the iOS Universal Link from the web", () => {
  assert.match(html, /<header class="chat-gpt-handoff-header">[\s\S]*?id="chatGptHandoffClose"[^>]*aria-label="关闭"[\s\S]*?<\/header>/);
  assert.match(html, /<fieldset id="chatGptHandoffOptions"><legend>带上这些内容<\/legend><div id="chatGptHandoffChoices"><\/div><\/fieldset>/);
  assert.match(html, /id="chatGptHandoffApp"[^>]*href="https:\/\/chatgpt\.com\/open-app"[^>]*>打开 ChatGPT App/);
  assert.match(html, /href="https:\/\/chatgpt\.com\/"[^>]*>打开网页版/);
});

test("legacy copy selects only the requested text inside the dialog and checks whether copy succeeded", () => {
  let focused = "button";
  let command = "";
  let copied = "";
  let removed = false;
  let start;
  let end;
  const input = {
    style: {}, focus() { focused = "textarea"; }, select() {},
    setSelectionRange(a, b) { start = a; end = b; },
    remove() { removed = true; },
  };
  const dialog = { appendChild(node) { assert.equal(node, input); } };
  let copyAllowed = true;
  const document = {
    activeElement: { focus() { focused = "button"; } },
    createElement(tag) { assert.equal(tag, "textarea"); return input; },
    execCommand(name) { command = name; copied = input.value.slice(start, end); return copyAllowed; },
  };
  const code = js.slice(js.indexOf("  function copyHandoffTextLegacy("), js.indexOf("  function bindChatGptHandoff("));
  const copy = vm.runInNewContext(code + "\ncopyHandoffTextLegacy", { document });
  assert.equal(copy(dialog, "摘抄\n当前问题"), true);
  assert.equal(command, "copy");
  assert.equal(copied, "摘抄\n当前问题");
  assert.equal(input.readOnly, true);
  assert.equal(removed, true);
  assert.equal(focused, "button");
  copyAllowed = false;
  assert.equal(copy(dialog, "不要误报成功"), false);
});
