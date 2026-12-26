// Folders are planets, files are moons. Uses the globals of the classic scripts.
declare const g: CanvasRenderingContext2D, nodes: Map<string, Planet>, S: { goal: unknown; x: number; y: number; mode: string };
const badges = new Map<string, string>();
const TETHER: Record<string, string> = { eat: "#67c7d9", search: "#67c7d9", write: "#d9a75f", run: "#d9a75f", wait: "#d9a75f", confused: "#d46a7e", think: "#8b9bb8" };
declare function shake(x: number, y: number): number;
interface Planet { path: string; dir: boolean; parent?: string; x: number; y: number; hit: number }
const HUES = [205, 172, 228, 30, 262];
const seed = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

function planet(x: number, y: number, r: number, key: number, t: number) {
  const h = HUES[key % HUES.length];
  const sea = g.createRadialGradient(x - r * 0.4, y - r * 0.4, 1, x, y, r);
  sea.addColorStop(0, `hsl(${h} 45% 58%)`); sea.addColorStop(1, `hsl(${h} 50% 17%)`);
  g.save(); g.shadowColor = `hsl(${h} 70% 60%)`; g.shadowBlur = r * 0.7;
  g.fillStyle = sea; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.shadowBlur = 0; g.clip();
  g.fillStyle = `hsl(${(h + 300) % 360} 28% 48% / .55)`;
  for (let i = 0; i < 5; i++) {
    const k = key >> (i * 3), px = ((t / 90 + k * 17) % (r * 4)) - r * 2;
    g.beginPath(); g.ellipse(x + px, y + ((k % 13) / 13 - 0.5) * r * 1.6, r * 0.45, r * 0.22, k % 3, 0, 7); g.fill();
  }
  const night = g.createLinearGradient(x - r, y - r, x + r, y + r);
  night.addColorStop(0.45, "#0000"); night.addColorStop(1, "#000c");
  g.fillStyle = night; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}

function drawEarth(t: number) {
  g.lineWidth = 1; g.strokeStyle = "#8b9bb826";
  for (const r of [155, 310, 465]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  planet(0, 0, 78, 5, t);
  g.strokeStyle = "#bfe4f02e";
  for (let i = 0; i < 6; i++) {
    g.beginPath(); g.ellipse(0, 0, Math.abs(Math.cos(t / 9000 + (i * Math.PI) / 6)) * 78, 78, 0, 0, 7); g.stroke();
  }
  for (const lat of [-0.66, -0.33, 0, 0.33, 0.66]) {
    const w = Math.sqrt(1 - lat * lat) * 78;
    g.beginPath(); g.ellipse(0, lat * 78, w, w * 0.12, 0, 0, 7); g.stroke();
  }
  g.strokeStyle = "#67c7d966"; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.stroke();
}

function drawPlanets(t: number, step: number, accent: string) {
  g.textAlign = "center"; g.font = '12px "Instrument Sans",sans-serif';
  let i = 0;
  drawEarth(t);
  for (const n of nodes.values()) {
    n.hit *= Math.pow(0.98, step);
    const p = nodes.get(n.parent ?? ""), hot = n === S.goal, s = shake(n.x, n.y), x = n.x + s, y = n.y + s;
    if (p) {
      g.strokeStyle = hot ? accent : "#7f9bc433"; g.lineWidth = hot ? 1.6 : 1;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(x, y); g.stroke();
      const q = (t / (hot ? 700 : 4000) + i++ * 0.19) % 1;
      g.fillStyle = hot ? accent : "#7f9bc4";
      g.beginPath(); g.arc(p.x + (x - p.x) * q, p.y + (y - p.y) * q, 1.6, 0, 7); g.fill();
    }
    const root = n.path === ".", r = (root ? 34 : n.dir ? 22 : 8) + n.hit * 4;
    if (!root) planet(x, y, r, seed(n.path), t);
    const badge = badges.get(n.path);
    if (badge) { g.fillStyle = badge; g.beginPath(); g.arc(x + r, y - r, 3.5, 0, 7); g.fill(); }
    g.lineWidth = 1;
    if (n.dir || hot) {
      g.strokeStyle = hot ? accent : "#9fb4d844";
      g.beginPath(); g.ellipse(x, y, r * 1.6, r * 0.45, -0.35, 0, 7); g.stroke();
    }
    g.fillStyle = hot ? "#fff" : "#aab6cc";
    g.fillText(root ? "project" : n.path.split("/").pop()!, x, root ? 98 : y + r + 16);
  }
  const goal = S.goal as Planet | null, color = TETHER[S.mode];
  if (color) {
    g.strokeStyle = color; g.lineWidth = 1.4; g.setLineDash(S.mode === "confused" ? [4, 6] : []);
    g.beginPath(); g.moveTo(S.x, S.y); g.quadraticCurveTo(S.x / 2, S.y / 2 - 40, goal?.x ?? 0, goal?.y ?? 0); g.stroke();
    g.setLineDash([]);
  }
}
