/* Lite mode, phone layout and touch gestures. Loaded last. */
const small = () => matchMedia("(max-width:800px)").matches;

// Lite mode: no glow, 1x canvas, 30 fps. On by default on weak devices.
let lite = load("lite", calm || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4);
const realDpr = devicePixelRatio;
const blur = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "shadowBlur");
Object.defineProperty(g, "shadowBlur", { get: () => blur.get.call(g), set: (v) => blur.set.call(g, lite ? 0 : v) });
const setDpr = () => Object.defineProperty(window, "devicePixelRatio", { configurable: true, get: () => (lite ? 1 : Math.min(realDpr, 2)) });
const fullFrame = frame;
let drawn = 0;
frame = (t) => (lite && t - drawn < 32 ? requestAnimationFrame(frame) : fullFrame((drawn = t)));
const liteBtn = el("button", "", $("bar"));
$("bar").insertBefore(liteBtn, $("reset"));
const paintLite = () => { liteBtn.textContent = lite ? "lite: on" : "lite: off"; setDpr(); keep("lite", lite); };
CMDS["Lite mode"] = liteBtn.onclick = () => { lite = !lite; paintLite(); };
paintLite();

// Phones: the map fills the screen, one window at a time opens as a bottom sheet.
const sheets = () => [...document.querySelectorAll(".win")];
const activate = (w) => sheets().forEach((x) => x.classList.toggle("active", x === w));
const baseFront = front;
front = (w) => { baseFront(w); if (small()) activate(w); };
$("tasks").addEventListener("click", (e) => {
  if (!small()) return;
  const w = sheets().find((x) => x.task === e.target);
  if (!w) return;
  e.stopPropagation();
  if (w.classList.contains("active") && !w.matches(".off,.min")) return activate(null);
  reveal(w);
}, true);

// Pinch to zoom, and recover cleanly when the browser cancels a touch.
const fingers = new Map();
let gap = 0;
cv.addEventListener("pointerdown", (e) => fingers.set(e.pointerId, e));
cv.addEventListener("pointermove", (e) => {
  if (!fingers.has(e.pointerId)) return;
  fingers.set(e.pointerId, e);
  if (fingers.size !== 2) return;
  const [a, b] = [...fingers.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  if (gap) cam.z = Math.min(2.6, Math.max(0.35, cam.z * d / gap));
  gap = d;
  drag = held = null;
  follow = false;
});
for (const type of ["pointerup", "pointercancel"]) addEventListener(type, (e) => { fingers.delete(e.pointerId); gap = 0; });
cv.addEventListener("pointercancel", () => { drag = held = null; });

// Do not lose unsaved editor work on refresh.
addEventListener("beforeunload", (e) => { if ([...drafts.keys()].some(dirty)) e.preventDefault(); });
