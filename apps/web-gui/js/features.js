/* Guided setup, login, simple mode, diff, undo, files, search, progress, QR, alerts, settings. */
function box_(title, build) {
  const d = el("dialog", "", document.body, "sheet");
  el("h3", title, d);
  build(d, () => d.close());
  el("button", "Close", d).onclick = () => d.close();
  d.onclose = () => d.remove();
  d.showModal();
  return d;
}
const input = (p, hint, value = "", type = "text") => { const i = el("input", "", p, "field"); Object.assign(i, { placeholder: hint, value, type }); i.setAttribute("aria-label", hint); return i; };
const button = (p, text, fn, c) => { const b = el("button", text, p, c); b.onclick = fn; return b; };
const note = (text) => { const n = el("div", text, document.body, "toast"); n.setAttribute("role", "status"); setTimeout(() => n.remove(), 4000); };
const online = (o) => send(o) || note("Not connected. Start Spider first.");
let host = true, testOut = null, hitsOut = null, inviteOut = null, jump = 0, step = 0;

// Login (replaces the browser popups)
addEventListener("needlogin", () => {
  const d = box_("Join the team", (d) => {
    if (pw) el("p", "Wrong password, or this link has expired. Try again.", d, "bad");
    const n = input(d, "Your name", load("name", "")), p = input(d, "Team password (host: leave empty)", "", "password");
    const go_ = () => { keep("name", n.value.trim().slice(0, 20) || "spider"); try { sessionStorage.pw = p.value; } catch {} location.reload(); };
    p.onkeydown = (e) => e.key === "Enter" && go_();
    button(d, "Join", go_, "primary");
  });
  d.oncancel = (e) => e.preventDefault();
});

// Guided setup, then a short tour
function setup() {
  box_("Set up your AI model", (d, close) => {
    el("p", "1. Pick a provider. 2. Type the model name. 3. Test, then start.", d);
    const p = el("select", "", d, "field");
    for (const k in URLS) p.add(new Option(k));
    const m = input(d, "Model name"), u = input(d, "Base URL", URLS.ollama), k = input(d, "API key (not saved)", "", "password");
    p.onchange = () => (u.value = URLS[p.value]);
    const model_ = () => ({ provider: p.value, model: m.value.trim(), baseUrl: u.value.trim(), apiKey: k.value });
    testOut = el("p", "", d);
    button(d, "Test connection", () => { if (!m.value.trim()) return m.focus(); testOut.textContent = "Testing…"; online({ type: "test", model: model_() }); });
    button(d, "Save and start", () => {
      if (!m.value.trim()) return m.focus();
      const { apiKey, ...saved } = model_();
      main_ = models.push(saved) - 1;
      if (apiKey) keys[main_] = apiKey;
      saveModels(); close(); tour();
    }, "primary");
  });
}
function tour() {
  if (load("toured", false)) return;
  keep("toured", true);
  box_("Three things to know", (d) => {
    for (const t of ["Type a task in the command box, or tap a quick action.", "The spider asks before it changes files. Green is added, red is removed.", "Changed your mind? Press Undo. Settings holds everything else."]) el("p", t, d);
  });
}

// Simple / Pro
let simple = load("simple", true);
const essential = ["w-cmd", "right"];
function setSimple(on_) {
  simple = on_;
  keep("simple", on_);
  for (const w of document.querySelectorAll(".win")) {
    const extra = !essential.includes(w.id);
    w.task.classList.toggle("pro", extra);
    if (on_ && extra) w.classList.add("off");
  }
  document.body.classList.toggle("simple", on_);
}

// Quick actions and agent progress
const quick = el("div", "", $("composer"), "quick");
$("composer").prepend(quick);
for (const t of ["Explain project", "Find bugs", "Add tests"]) button(quick, t, () => { $("q").value = TEMPLATES[t]; reveal(out); run(); });
const prog = el("div", "", document.body, "progress");
prog.hidden = true;
const progText = el("span", "", prog), meter = el("progress", "", prog);
meter.max = 25;
button(prog, "Stop", () => online({ type: "stop" }));
const show = (what) => { prog.hidden = false; meter.value = step; progText.textContent = `Step ${step}/25 · ${what} · ${tokens} tokens`; };

// Colored diff in the approval dialog
function diff(a, b) {
  if (a.length * b.length > 4e6) return [...a.map((l) => ["del", l]), ...b.map((l) => ["add", l])];
  const t = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length; i--;) for (let j = b.length; j--;) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const rows = [];
  for (let i = 0, j = 0; i < a.length || j < b.length;) {
    if (i < a.length && j < b.length && a[i] === b[j]) rows.push(["", a[i++]]), j++;
    else if (i < a.length && (j === b.length || t[i + 1][j] >= t[i][j + 1])) rows.push(["del", a[i++]]);
    else rows.push(["add", b[j++]]);
  }
  return rows;
}
function paintDiff(detail) {
  const [before, after] = detail.split("\n\n+++ AFTER\n");
  if (after === undefined) return;
  const old = before.replace("--- BEFORE\n", ""), view_ = $("adetail");
  view_.replaceChildren();
  for (const [kind, l] of diff(old === "(new file)" ? [] : old.split(/\r?\n/), after.split(/\r?\n/))) el("div", (kind === "add" ? "+ " : kind === "del" ? "- " : "  ") + l, view_, kind);
}

// Files: create, rename, delete, undo
function fileBox(op, path = "") {
  box_({ new: "New file", rename: "Rename file", delete: "Delete file?" }[op], (d, close) => {
    let i;
    if (op === "delete") el("p", path + " will be deleted. Undo can bring it back.", d);
    else i = input(d, "File path, for example src/app.js", path);
    button(d, op === "delete" ? "Delete" : "Save", () => {
      if (i && !i.value.trim()) return i.focus();
      if (online({ type: "fs", op, path: op === "new" ? i.value.trim() : path, to: i?.value.trim() })) close();
    }, "primary");
  });
}
button(acts, "rename", () => current && fileBox("rename", current));
button(acts, "delete", () => current && fileBox("delete", current));

// Search every file
function searchBox() {
  box_("Search all files", (d, close) => {
    const i = input(d, "Type a word, then press Enter");
    hitsOut = el("div", "", d, "hits");
    hitsOut.close_ = close;
    i.onkeydown = (e) => e.key === "Enter" && i.value && online({ type: "find", query: i.value });
  });
}
function showHits(text) {
  if (!hitsOut?.isConnected) return;
  hitsOut.replaceChildren();
  for (const line of text.split("\n")) {
    const m = line.match(/^(.+?):(\d+) (.*)/);
    if (!m) { el("p", "No matches. Try another word.", hitsOut); continue; }
    button(hitsOut, line, () => { jump = +m[2]; hitsOut.close_(); online({ type: "open", path: m[1] }); }, "row");
  }
}

// Phone QR, notifications, settings
function invite() {
  box_("Open on your phone", (d) => { inviteOut = el("div", "Loading…", d); online({ type: "invite" }); });
}
function showInvite({ url, qr, passwords }) {
  if (!inviteOut?.isConnected) return;
  inviteOut.replaceChildren();
  if (!url) return void el("p", "Restart with SPIDER_HOST=0.0.0.0 and SPIDER_PUBLIC=http://<laptop-ip>:4747 to get a QR code.", inviteOut);
  const img = el("img", "", inviteOut); img.src = qr; img.alt = "QR code for " + url;
  el("p", url, inviteOut);
  for (const r in passwords) el("div", `${r}: ${passwords[r]}`, inviteOut);
}
let alerts = load("alerts", false);
const notify = (text) => { note(text); if (alerts && document.hidden && window.Notification?.permission === "granted") new Notification("Spider Agents", { body: text }); };
const look = load("look", { acc: "#4dffa6", size: 13 });
function paintLook() {
  document.documentElement.style.setProperty("--acc", look.acc);
  document.documentElement.style.setProperty("--fs", look.size + "px");
  keep("look", look);
}
function settings() {
  box_("Settings", (d, close) => {
    const toggle = (label, get, flip_) => { const b = button(d, "", () => { flip_(); paint_(); }, "field"), paint_ = () => (b.textContent = `${label}: ${get() ? "on" : "off"}`); paint_(); };
    toggle("Simple mode", () => simple, () => setSimple(!simple));
    toggle("Sound", () => sound, CMDS.Sound);
    toggle("Lite mode", () => lite, CMDS["Lite mode"]);
    toggle("Notifications", () => alerts, async () => {
      if (!window.Notification) return note("This browser needs localhost or HTTPS for notifications.");
      alerts = !alerts && (await Notification.requestPermission()) === "granted"; keep("alerts", alerts); close(); settings();
    });
    for (const [key, label, type] of [["size", "Font size", "range"], ["acc", "Theme color", "color"]]) {
      el("label", label, d);
      const i = input(d, label, "", type);
      if (type === "range") Object.assign(i, { min: 11, max: 18 });
      i.value = look[key];
      i.oninput = () => { look[key] = i.value; paintLook(); };
    }
    button(d, "Add an AI model", () => { close(); setup(); }, "field");
    if (host) button(d, "Phone QR code", () => { close(); invite(); }, "field");
  });
}

const tools = el("div", "", $("bar"), "tools");
$("bar").insertBefore(tools, $("tasks"));
for (const [text, fn] of [["settings", settings], ["search", searchBox], ["+ file", () => fileBox("new")], ["undo", () => online({ type: "undo" })]]) button(tools, text, fn);
Object.assign(CMDS, { Settings: settings, "Search files": searchBox, "New file": () => fileBox("new"), "Undo AI change": () => online({ type: "undo" }), "Phone QR code": invite });

const featureOn = on;
on = (e) => {
  if (e.type === "test") { if (testOut) testOut.textContent = e.ok ? "Connected. You are ready." : "Failed: " + e.text; return; }
  if (e.type === "found") return showHits(e.hits);
  if (e.type === "invite") return showInvite(e);
  if (e.type === "gone") { nodes.delete(e.path); drafts.delete(e.path); if (tabsOpen.delete(e.path)) showTab(current === e.path ? null : current); relayout(); return side(); }
  featureOn(e);
  if (e.type === "hello") { host = e.owner; if (host && !models.length) setup(); }
  if (e.type === "file" && jump) { ta.scrollTop = (jump - 3) * (small() ? 22 : 19); sync(); jump = 0; }
  if (e.type === "thinking") { step++; show("thinking"); }
  if (e.type === "leg") show(`${e.tool} ${e.target}`);
  if (e.type === "approval") { paintDiff(e.detail); notify("The spider needs your approval."); }
  if (e.type === "final") notify("The agent finished.");
  if (e.type === "idle") { step = 0; prog.hidden = true; }
};
for (const [node, id] of [[msgs, "chatlog"], [rows, "changes"]]) node.id = id;
paintLook();
setSimple(simple);
