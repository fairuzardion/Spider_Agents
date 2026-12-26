// Extra terminal windows with history (arrows) and Tab completion.
let shellCount = 0;
function newShell() {
  const n = ++shellCount, w = document.createElement("section");
  w.className = "win shell";
  w.id = "shell" + n;
  w.dataset.title = "term-" + n;
  w.style.translate = `${(n % 6) * 24}px ${(n % 6) * 24}px`;
  document.body.append(w);
  const screen = el("pre", "Type help. Tab completes, arrows recall.", w);
  const row = el("label", "spider@web:~$", w, "prompt"), input = el("input", "", row);
  input.setAttribute("aria-label", "Terminal " + n);
  const buffer = [], past = [];
  let at = 0;
  input.onkeydown = (e) => {
    if (e.key === "Enter" && input.value.trim()) {
      const line = input.value;
      at = past.push(line);
      input.value = "";
      if (line.trim() === "clear") buffer.length = 0;
      else {
        // Borrow the shared interpreter, capturing its output into this window.
        const main = logs.Terminal;
        logs.Terminal = buffer;
        try { terminal(line); } finally { logs.Terminal = main; drawBottom(); }
      }
      screen.textContent = buffer.join("\n");
      screen.scrollTop = screen.scrollHeight;
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      at = Math.max(0, Math.min(past.length, at + (e.key === "ArrowUp" ? -1 : 1)));
      input.value = past[at] ?? "";
    } else if (e.key === "Tab" && input.value) {
      const hit = ["help", "ls", "open ", "ask ", "clear", ...Object.keys(CMDS)].find((c) => c.toLowerCase().startsWith(input.value.toLowerCase()));
      if (hit) { e.preventDefault(); input.value = hit; }
    }
  };
  makeWindow(w);
  front(w);
  input.focus();
}
CMDS["New terminal"] = () => { newShell(); SFX.open(); };
$("newterm").onclick = CMDS["New terminal"];
el("button", "New terminal", $("drawer")).onclick = CMDS["New terminal"];
