// The page is built bottom to top, so the reading order starts on the ground and the scroll starts at the end.
const $ = (id) => document.getElementById(id), root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
const down = () => scrollTo({ top: root.scrollHeight, behavior: "instant" });
const sections = [...document.querySelectorAll("section")];
const SKY = [[0, "#ffa9c6"], [0.1, "#f58fd0"], [0.2, "#a86be0"], [0.33, "#5a2f9e"], [0.45, "#35165a"], [0.7, "#22093f"], [1, "#13042a"]];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (t) => { const i = Math.max(1, SKY.findIndex((s) => s[0] >= t)), [a, x] = SKY[i - 1], [b, y] = SKY[i], k = (t - a) / (b - a), p = hex(x), q = hex(y); return `rgb(${p.map((v, j) => Math.round(v + (q[j] - v) * k))})`; };
const nice = (km) => km < 1 ? "0 km" : km < 1e6 ? Math.round(km < 100 ? km : +km.toPrecision(3)).toLocaleString("en-US") + " km" : km < 1e9 ? +(km / 1e6).toPrecision(3) + " million km" : +(km / 1e9).toPrecision(2) + " billion km";

let last = 0, burn = 0, stops = [], timer;
const measure = () => { stops = sections.map((s) => [root.scrollHeight - (s.offsetTop + s.offsetHeight / 2), +s.dataset.km]).sort((a, b) => a[0] - b[0]); };
const draw = () => {
  const y = scrollY, max = root.scrollHeight - innerHeight, t = 1 - y / max, at = root.scrollHeight - (y + innerHeight / 2);
  root.style.setProperty("--sky", mix(Math.min(1, Math.max(0, t)))); root.style.setProperty("--st", Math.min(1, Math.max(0, (t - 0.28) * 4)).toFixed(2));
  root.style.setProperty("--tx", t > 0.17 ? "#fff" : "#2a0f47"); root.style.setProperty("--y", max - y + "px");
  let i = stops.findIndex((s) => s[0] >= at); if (i < 0) i = stops.length - 1;
  const [b, kb] = stops[i], [a, ka] = stops[Math.max(0, i - 1)], k = b === a ? 1 : Math.min(1, Math.max(0, (at - a) / (b - a)));
  $("alt").textContent = nice(Math.exp(Math.log(ka + 1) + (Math.log(kb + 1) - Math.log(ka + 1)) * k) - 1);
  const v = last - y; last = y; burn = v > 0 ? Math.min(1, v / 40 + 0.35) : 0;
  $("rocket").style.setProperty("--burn", burn); $("rocket").style.setProperty("--tilt", Math.max(-9, Math.min(9, -v / 6)) + "deg");
  clearTimeout(timer); timer = setTimeout(() => { $("rocket").style.setProperty("--burn", 0); $("rocket").style.setProperty("--tilt", "0deg"); }, 160);
};
const long = (h) => {
  const say = (n, w) => `${n.toLocaleString("en-US")} ${w}${n === 1 ? "" : "s"}`;
  if (h < 1) return say(Math.max(1, Math.round(h * 60)), "minute"); if (h < 48) return say(Math.round(h), "hour");
  const d = h / 24; if (d < 60) return say(Math.round(d), "day"); if (d < 730) return say(Math.round(d / 30.4), "month"); return say(Math.round(d / 365.25), "year");
};
const HOW = { 5: "Walking there, without a break", 100: "By car at 100 km an hour", 900: "By plane at 900 km an hour" };
const trips = () => { const v = +document.querySelector("#how :checked").value; for (const b of document.querySelectorAll(".trip b")) b.textContent = `${HOW[v]}: ${long(b.dataset.km / v)}.`; };
$("how").onchange = trips; trips();
$("go").onclick = () => sections[1].scrollIntoView({ block: "center", behavior: still ? "instant" : "smooth" });
const home = (e) => { e.preventDefault(); scrollTo({ top: root.scrollHeight, behavior: still ? "instant" : "smooth" }); };
$("fall").onclick = home; document.querySelector(".brand").onclick = home;
let touched = false; for (const n of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(n, () => (touched = true), { passive: true, once: true });
addEventListener("scroll", draw, { passive: true }); addEventListener("resize", () => { measure(); draw(); });
down(); measure(); draw(); addEventListener("load", () => { if (!touched) down(); measure(); draw(); });
