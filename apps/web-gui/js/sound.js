// Synthesized UI sounds, no audio files needed.
sound = load("sfx", true);
function tone(freq, len = 0.07, type = "square", vol = 0.025) {
  if (!sound || !navigator.userActivation?.hasBeenActive) return;
  ac ??= new AudioContext();
  ac.resume();
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + len);
}
beep = (f) => tone(f, 0.15);
const SFX = { click: () => tone(660), open: () => tone(880, 0.12, "triangle", 0.05), close: () => tone(220, 0.12), key: () => tone(1200 + Math.random() * 200, 0.02, "square", 0.012) };
addEventListener("click", (e) => { if (e.target.closest("button,summary")) SFX.click(); });
addEventListener("keydown", (e) => { if (!e.repeat && e.target.matches("input:not([type=password]),textarea")) SFX.key(); });
const paintSfx = () => { $("sfx").textContent = sound ? "sound: on" : "sound: off"; keep("sfx", sound); };
CMDS.Sound = () => { sound = !sound; paintSfx(); SFX.open(); };
$("sfx").onclick = CMDS.Sound;
paintSfx();
