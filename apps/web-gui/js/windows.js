// Window manager: drag, minimize, maximize, close, taskbar and drawer.
let zTop = 2;
const layout = load("layout", {});
function front(w) {
  document.querySelectorAll(".win.front").forEach((x) => x.classList.remove("front"));
  w.classList.add("front");
  w.style.zIndex = zTop = Math.min(zTop + 1, 49);
}
function setState(w, state, value) {
  w.classList.toggle(state, value);
  const on = w.classList.contains(state);
  if (w.task) {
    w.task.classList.toggle("dim", w.matches(".off,.min"));
    (layout[w.id] ??= {})[state] = on;
    keep("layout", layout);
  }
  (on ? SFX.close : SFX.open)();
}
const reveal = (w) => { w.classList.remove("off", "min"); w.task.classList.remove("dim"); front(w); };
function makeWindow(w) {
  const bar = document.createElement("div");
  bar.className = "bar";
  w.prepend(bar);
  el("b", w.dataset.title, bar);
  for (const [text, label, act] of [["_", "Minimize", () => { w.classList.remove("max"); setState(w, "min"); }],
    ["□", "Maximize", () => { w.classList.remove("min"); setState(w, "max"); }],
    ["×", "Close", () => (w.classList.contains("shell") ? (SFX.close(), w.task.remove(), w.remove()) : setState(w, "off", true))]]) {
    const b = el("button", text, bar);
    b.title = label;
    b.onclick = act;
  }
  w.task = el("button", w.dataset.title, $("tasks"));
  w.task.onclick = () => (w.matches(".off,.min") ? (reveal(w), SFX.open()) : setState(w, "min", true));
  const saved = layout[w.id] ?? {};
  for (const s of ["min", "max", "off"]) w.classList.toggle(s, !!saved[s]);
  w.task.classList.toggle("dim", w.matches(".off,.min"));
  w.addEventListener("pointerdown", () => front(w));
  bar.ondblclick = (e) => { if (e.target === bar) setState(w, "max"); };
  bar.onpointerdown = (e) => {
    if (e.target.closest("button") || w.classList.contains("max") || innerWidth <= 800) return;
    const r = w.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    bar.setPointerCapture(e.pointerId);
    bar.onpointermove = (m) => Object.assign(w.style, { translate: "none", right: "auto", bottom: "auto",
      left: Math.max(0, Math.min(innerWidth - 80, m.clientX - dx)) + "px", top: Math.max(0, Math.min(innerHeight - 70, m.clientY - dy)) + "px" });
    bar.onlostpointercapture = () => (bar.onpointermove = null);
  };
}
document.querySelectorAll(".win").forEach(makeWindow);
const out = $("right"), grip = el("div", "", out);
grip.id = "grip";
grip.title = "Drag to resize";
grip.onpointerdown = (e) => grip.setPointerCapture(e.pointerId);
grip.onpointermove = (e) => {
  if (grip.hasPointerCapture(e.pointerId)) out.style.width = Math.max(260, out.getBoundingClientRect().right - e.clientX) + "px";
};
const drawer = (open) => { $("drawer").classList.toggle("open", open); $("burger").setAttribute("aria-expanded", open); };
$("burger").onclick = () => { drawer(!$("drawer").classList.contains("open")); SFX.open(); };
addEventListener("pointerdown", (e) => { if (!e.target.closest("#drawer,#burger")) drawer(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape") drawer(false); });
$("drawer").addEventListener("click", (e) => { if (e.target.closest("button")) drawer(false); });
const flip = (id) => () => { const w = $(id); w.matches(".off,.min") ? reveal(w) : setState(w, "off", true); };
Object.assign(CMDS, {
  Explorer: flip("w-menu"), "Terminal panel": flip("bottom"), "Prompt dock": flip("w-cmd"),
  "Manage models": () => { reveal($("w-menu")); tab = "Models"; side(); },
  Help: () => { reveal($("bottom")); bview = "Terminal"; terminal("help"); },
});
$("go").addEventListener("click", () => reveal(out));
$("reset").onclick = () => { keep("layout", {}); location.reload(); };
follow = true;
