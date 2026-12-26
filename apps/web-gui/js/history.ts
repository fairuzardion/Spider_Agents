// Run records: a redacted timeline per task, kept in this browser.
declare const badges: Map<string, string>;
declare let on: (e: RunEvent) => void, hist: string[], demo: boolean;
declare const PANES: Record<string, (s: HTMLElement) => void>;
declare function el<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, parent?: Element, cls?: string): HTMLElementTagNameMap[K];
interface RunEvent { type: string; tool?: string; target?: string; text?: string; title?: string }
interface RunRecord { prompt: string; at: string; events: string[] }

const clean = (s: string) => s.replace(/(sk-[\w-]{8,}|gh[pousr]_\w{20,}|AKIA[0-9A-Z]{16}|Bearer\s+\S+)/g, "[REDACTED]").slice(0, 400);
let runs: RunRecord[] = [], cur: RunRecord | null = null;
try { runs = JSON.parse(localStorage.getItem("runs") ?? "[]"); } catch {}
const store = () => { try { localStorage.setItem("runs", JSON.stringify(runs.slice(0, 20))); } catch {} };

const prevOn = on;
on = (e) => {
  prevOn(e);
  if (e.type === "thinking" && !cur) {
    cur = { prompt: clean(demo ? "Demo" : hist[0] ?? "Task"), at: new Date().toLocaleString(), events: [] };
    runs.unshift(cur);
  }
  if (e.type === "leg" && e.target) badges.set(e.target, e.tool === "write" ? "#d9a75f" : "#67c7d9");
  const line = e.type === "leg" ? `${e.tool} ${e.target}` : e.type === "approval" ? `approval: ${e.title}` : e.type === "problem" || e.type === "final" ? `${e.type}: ${e.text}` : "";
  if (cur && line) { cur.events.push(clean(line)); store(); }
  if (e.type === "idle") cur = null;
};
document.getElementById("stop")!.addEventListener("click", () => { cur = null; });

PANES.History = (s) => {
  el("h3", "Past runs", s);
  if (!runs.length) el("p", "No runs yet. Send a task or type /demo.", s);
  else el("button", "Export records", s, "row").onclick = () => {
    const a = el("a");
    a.download = "spider-runs.json";
    a.href = "data:application/json," + encodeURIComponent(JSON.stringify(runs, null, 2));
    a.click();
  };
  for (const r of runs) {
    const card = el("details", "", s, "card");
    el("summary", r.prompt, card);
    el("small", r.at, card);
    for (const line of r.events) el("div", line, card, "step");
    el("button", "Reuse prompt", card).onclick = () => { (document.getElementById("q") as HTMLTextAreaElement).value = r.prompt; };
  }
};
