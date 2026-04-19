// Theme toggle
const root = document.documentElement;
const themeBtn = document.getElementById("themeToggle");
const sun = themeBtn.querySelector(".sun");
const moon = themeBtn.querySelector(".moon");

function syncThemeIcons() {
  const dark = root.classList.contains("dark");
  sun.classList.toggle("hidden", !dark);
  moon.classList.toggle("hidden", dark);
}
syncThemeIcons();

themeBtn.addEventListener("click", () => {
  root.classList.toggle("dark");
  syncThemeIcons();
});

// Clock + greeting
function pad(n) { return String(n).padStart(2, "0"); }
function tick() {
  const now = new Date();
  document.getElementById("clock").textContent =
    `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  const h = now.getHours();
  const greet = h < 5 ? "night" : h < 12 ? "morning" : h < 17 ? "afternoon" : h < 21 ? "evening" : "night";
  document.getElementById("greetTime").textContent = greet;

  const fmt = now.toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric",
  });
  document.getElementById("dateLine").textContent = fmt;
}
tick();
setInterval(tick, 1000);

// Calendar grid — current month
(function renderCalendar() {
  const grid = document.getElementById("calGrid");
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const today = now.getDate();
  const eventDays = new Set([4, 11, 15, 19, 22, 26]);

  const cells = [];
  for (let i = offset - 1; i >= 0; i--) {
    cells.push(`<div class="cal-day muted">${prevMonthDays - i}</div>`);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const classes = ["cal-day"];
    if (d === today) classes.push("today");
    if (eventDays.has(d)) classes.push("has-event");
    cells.push(`<div class="${classes.join(" ")}">${d}</div>`);
  }
  while (cells.length % 7 !== 0) {
    cells.push(`<div class="cal-day muted">${cells.length - offset - daysInMonth + 1}</div>`);
  }
  grid.innerHTML = cells.join("");
})();

// Steps chart — smooth area
(function renderSteps() {
  const svg = document.getElementById("stepsChart");
  const data = [7200, 8900, 10400, 6300, 12100, 9800, 8412];
  const labels = ["M", "T", "W", "T", "F", "S", "S"];
  const w = 320, h = 130, pad = 18;
  const max = Math.max(...data) * 1.15;
  const stepX = (w - pad * 2) / (data.length - 1);

  const pts = data.map((v, i) => [pad + i * stepX, h - pad - (v / max) * (h - pad * 2 - 14)]);

  // smooth path
  function smooth(points) {
    let d = `M ${points[0][0]} ${points[0][1]}`;
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      const cx = (x0 + x1) / 2;
      d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
    }
    return d;
  }

  const linePath = smooth(pts);
  const areaPath = `${linePath} L ${pts[pts.length - 1][0]} ${h - pad} L ${pts[0][0]} ${h - pad} Z`;

  svg.innerHTML = `
    <defs>
      <linearGradient id="gSteps" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stop-color="hsl(var(--accent))" stop-opacity="0.5" />
        <stop offset="100%" stop-color="hsl(var(--accent))" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path d="${areaPath}" fill="url(#gSteps)" />
    <path d="${linePath}" fill="none" stroke="hsl(var(--accent))" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
      style="stroke-dasharray: 800; stroke-dashoffset: 800; animation: drawLine 1.6s ease-out 0.4s forwards" />
    ${pts.map(([x, y], i) => `
      <g>
        <circle cx="${x}" cy="${y}" r="3" fill="hsl(var(--accent))" opacity="${i === pts.length - 1 ? 1 : 0.5}" />
        <text x="${x}" y="${h - 4}" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.5" font-family="JetBrains Mono, monospace">${labels[i]}</text>
      </g>
    `).join("")}
  `;

  // Inject keyframe once
  if (!document.getElementById("chartKeyframes")) {
    const style = document.createElement("style");
    style.id = "chartKeyframes";
    style.textContent = "@keyframes drawLine { to { stroke-dashoffset: 0; } }";
    document.head.appendChild(style);
  }
})();

// Sleep bars
(function renderSleep() {
  const g = document.getElementById("sleepBars");
  const stages = [
    { h: 10, c: "hsl(260 70% 65%)" }, // light
    { h: 20, c: "hsl(260 70% 55%)" },
    { h: 30, c: "hsl(260 80% 45%)" }, // deep
    { h: 14, c: "hsl(260 70% 55%)" },
    { h: 24, c: "hsl(260 80% 45%)" },
    { h: 12, c: "hsl(280 75% 70%)" }, // rem
    { h: 18, c: "hsl(260 70% 55%)" },
    { h: 28, c: "hsl(260 80% 45%)" },
    { h: 10, c: "hsl(280 75% 70%)" },
    { h: 16, c: "hsl(260 70% 65%)" },
  ];
  const barW = 200 / stages.length - 1;
  g.innerHTML = stages.map((s, i) => {
    const x = i * (barW + 1);
    const y = 36 - s.h;
    return `<rect x="${x}" y="${y}" width="${barW}" height="${s.h}" rx="2" fill="${s.c}" opacity="0.85">
      <animate attributeName="height" from="0" to="${s.h}" dur="0.8s" begin="${i * 0.04}s" fill="freeze" />
      <animate attributeName="y" from="36" to="${y}" dur="0.8s" begin="${i * 0.04}s" fill="freeze" />
    </rect>`;
  }).join("");
})();

// World map — simple dot grid silhouette
(function renderMap() {
  const svg = document.getElementById("worldMap");
  // Crude continent mask using overlapping ellipses
  const continents = [
    // North America
    { cx: 170, cy: 140, rx: 90, ry: 65 },
    { cx: 150, cy: 195, rx: 40, ry: 30 },
    // South America
    { cx: 230, cy: 260, rx: 32, ry: 55 },
    // Europe
    { cx: 410, cy: 130, rx: 45, ry: 30 },
    // Africa
    { cx: 420, cy: 220, rx: 55, ry: 70 },
    // Asia
    { cx: 560, cy: 140, rx: 120, ry: 55 },
    { cx: 600, cy: 200, rx: 70, ry: 40 },
    // Oceania
    { cx: 660, cy: 275, rx: 45, ry: 22 },
  ];

  // Generate a dot grid, keep dots that fall inside any continent ellipse
  const dots = [];
  const step = 10;
  for (let y = 60; y < 320; y += step) {
    for (let x = 60; x < 760; x += step) {
      for (const c of continents) {
        const dx = (x - c.cx) / c.rx;
        const dy = (y - c.cy) / c.ry;
        if (dx * dx + dy * dy <= 1) {
          const jitter = (Math.sin(x * 12.9898 + y * 78.233) * 0.5 + 0.5);
          dots.push({ x: x + (jitter - 0.5) * 2, y: y + (jitter - 0.5) * 2, o: 0.35 + jitter * 0.35 });
          break;
        }
      }
    }
  }

  svg.innerHTML = dots
    .map(d => `<circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="1.2" fill="currentColor" opacity="${d.o.toFixed(2)}"/>`)
    .join("");
})();

// Music play/pause toggle
(function music() {
  const btn = document.querySelector(".btn-play");
  const album = document.querySelector(".album");
  let playing = true;
  btn.addEventListener("click", () => {
    playing = !playing;
    album.style.animationPlayState = playing ? "running" : "paused";
    btn.innerHTML = playing
      ? '<svg viewBox="0 0 24 24" class="h-5 w-5" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
      : '<svg viewBox="0 0 24 24" class="h-5 w-5" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  });
})();

// Mood selection
document.querySelectorAll(".mood").forEach(el => {
  el.addEventListener("click", () => {
    document.querySelectorAll(".mood").forEach(m => m.classList.remove("active"));
    el.classList.add("active");
  });
});
