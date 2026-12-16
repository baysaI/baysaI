// Builds the profile's SVG graphics (header, tech stack, project cards) in one
// palette. Runs daily from .github/workflows/profile-graphics.yml; no dependencies.
import { writeFile, mkdir } from "node:fs/promises";

const USER = "baysaI";
const C = {
  bg: "#0d1117", panel: "#161b22", border: "#30363d",
  text: "#e6edf3", muted: "#8b949e", accent: "#58a6ff", accent2: "#1f6feb",
};
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Consolas, 'Liberation Mono', monospace";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const headers = { "User-Agent": "profile-builder", Accept: "application/vnd.github+json" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const repos = await (await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`, { headers })).json();
if (!Array.isArray(repos)) throw new Error(JSON.stringify(repos));
const repo = (name) => repos.find((r) => r.name === name);

// ---------- header: name on the left, a slowly turning particle globe on the right ----------
function header() {
  const W = 960, H = 260, cx = 790, cy = 130, R = 100, N = 260, FRAMES = 36, DUR = 24;
  const golden = Math.PI * (3 - Math.sqrt(5));
  let dots = "";
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), phi = i * golden;
    const xs = [], os = [], rs = [];
    for (let f = 0; f <= FRAMES; f++) {
      const a = phi + (f / FRAMES) * Math.PI * 2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r; // z: -1 back, 1 front
      xs.push((cx + x * R).toFixed(1));
      os.push((0.12 + 0.88 * ((z + 1) / 2) ** 2).toFixed(2));
      rs.push((0.9 + 1.3 * ((z + 1) / 2)).toFixed(2));
    }
    dots += `<circle cy="${(cy - y * R).toFixed(1)}" cx="${xs[0]}" r="${rs[0]}" opacity="${os[0]}">` +
      `<animate attributeName="cx" values="${xs.join(";")}" dur="${DUR}s" repeatCount="indefinite"/>` +
      `<animate attributeName="opacity" values="${os.join(";")}" dur="${DUR}s" repeatCount="indefinite"/>` +
      `<animate attributeName="r" values="${rs.join(";")}" dur="${DUR}s" repeatCount="indefinite"/></circle>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Mehmet Baysal. Web developer building real-time 3D, browser games and full-stack apps. Antalya, Turkey.">
<defs>
  <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${C.border}" opacity=".55"/></pattern>
  <radialGradient id="glow" cx="${cx}" cy="${cy}" r="170" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.accent2}" stop-opacity=".28"/><stop offset="1" stop-color="${C.accent2}" stop-opacity="0"/></radialGradient>
  <linearGradient id="fade" x1="0" x2="1"><stop offset=".45" stop-color="${C.bg}"/><stop offset=".75" stop-color="${C.bg}" stop-opacity="0"/></linearGradient>
  <clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath>
</defs>
<g clip-path="url(#card)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" fill="url(#fade)"/>
  <circle cx="${cx}" cy="${cy}" r="170" fill="url(#glow)"/>
  <g fill="${C.accent}">${dots}</g>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${C.border}"/>
<text x="56" y="78" font-family="${MONO}" font-size="15" fill="${C.accent}">~/baysaI</text>
<text x="54" y="136" font-family="${SANS}" font-size="52" font-weight="700" fill="${C.text}" letter-spacing="-1">Mehmet Baysal</text>
<text x="56" y="174" font-family="${SANS}" font-size="20" fill="${C.muted}">Web developer · real-time 3D, browser games and full-stack apps</text>
<g font-family="${MONO}" font-size="13" fill="${C.muted}">
  <circle cx="61" cy="210" r="4" fill="#3fb950"><animate attributeName="opacity" values="1;.35;1" dur="2.4s" repeatCount="indefinite"/></circle>
  <text x="74" y="214">Antalya, TR</text>
  <text x="182" y="214" fill="${C.border}">/</text>
  <text x="200" y="214">Three.js · GLSL · Node.js</text>
</g>
</svg>
`;
}

// ---------- tech stack: grouped chips ----------
function stack() {
  const groups = [
    ["Frontend", ["JavaScript", "TypeScript", "HTML", "CSS", "Vite", "Bootstrap", "jQuery"]],
    ["3D & graphics", ["Three.js", "GLSL", "GSAP", "Web Audio", "Canvas"]],
    ["Backend", ["Node.js", "Express", "SQLite", "PHP", "MySQL", "EJS"]],
    ["Also", ["C#", "Git", "GitHub Actions", "Gemini API"]],
  ];
  const W = 960, rowH = 52, top = 24, labelW = 170, chipH = 32, gap = 10, charW = 7.6;
  let out = "";
  groups.forEach(([label, items], gi) => {
    const y = top + gi * rowH;
    out += `<text x="28" y="${y + 21}" font-family="${MONO}" font-size="13" fill="${C.muted}">${esc(label)}</text>`;
    let x = labelW;
    for (const it of items) {
      const w = Math.round(it.length * charW + 38);
      out += `<g transform="translate(${x},${y})"><rect width="${w}" height="${chipH}" rx="16" fill="${C.panel}" stroke="${C.border}"/>` +
        `<circle cx="16" cy="16" r="3.5" fill="${C.accent}"/>` +
        `<text x="27" y="21" font-family="${SANS}" font-size="14" fill="${C.text}">${esc(it)}</text></g>`;
      x += w + gap;
    }
  });
  const H = top * 2 + groups.length * rowH - (rowH - chipH);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(groups.map(([l, i]) => `${l}: ${i.join(", ")}`).join(". "))}">
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="${C.bg}" stroke="${C.border}"/>
${out}
</svg>
`;
}

// ---------- project cards ----------
function wrap(text, max, lines) {
  const words = text.split(/\s+/), out = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim();
  }
  if (cur) out.push(cur);
  if (out.length > lines) { out.length = lines; out[lines - 1] = out[lines - 1].replace(/[\s,.;:]*\S*$/, "") + "…"; }
  return out;
}
function card(name, tag, desc, tech) {
  const r = repo(name) || {};
  const W = 470, H = 190;
  const lines = wrap(desc, 58, 3).map((l, i) =>
    `<text x="28" y="${92 + i * 22}" font-family="${SANS}" font-size="14.5" fill="${C.muted}">${esc(l)}</text>`).join("");
  const stars = r.stargazers_count ? `<text x="${W - 28}" y="${H - 26}" text-anchor="end" font-family="${MONO}" font-size="13" fill="${C.muted}">★ ${r.stargazers_count}</text>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(name)}: ${esc(desc)}">
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.border}"/>
<rect x="1" y="1" width="${W - 2}" height="3" rx="1.5" fill="${C.accent2}" opacity=".9"/>
<text x="28" y="44" font-family="${MONO}" font-size="12" fill="${C.accent}" letter-spacing=".5">${esc(tag.toUpperCase())}</text>
<text x="28" y="68" font-family="${SANS}" font-size="20" font-weight="600" fill="${C.text}">${esc(name)}</text>
${lines}
<text x="28" y="${H - 26}" font-family="${MONO}" font-size="13" fill="${C.muted}">${esc(tech)}</text>
${stars}
</svg>
`;
}
const cards = [
  ["almost-there", "Browser game", "PS1-style psychological horror in one HTML file: a hand-written PS1 shader, textures drawn in code and procedural Web Audio.", "three.js · GLSL · Web Audio"],
  ["baysal-portfolio", "3D web", "Portfolio built around a real-time scene: a liquid chrome sculpture and up to 26,000 particles that morph as you scroll.", "TypeScript · three.js · GSAP"],
  ["cypilan", "Full-stack", "Classifieds marketplace for Cyprus in five languages with RTL, bidding, messaging, reviews and an admin panel.", "Node.js · Express · SQLite"],
  ["okuryazmaz", "Full-stack", "Book forum with quotes, ratings and badges, where Gemini-powered AI personas keep the discussions going.", "Node.js · Express · Gemini"],
];

await mkdir("assets/cards", { recursive: true });
await writeFile("assets/header.svg", header());
await writeFile("assets/stack.svg", stack());
for (const c of cards) await writeFile(`assets/cards/${c[0]}.svg`, card(...c));
console.log("built header, stack and", cards.length, "cards");
