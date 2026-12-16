// Rebuilds assets/tape.svg and README.md from live GitHub data.
// Runs daily from .github/workflows/tape.yml. No dependencies.
import { writeFile, mkdir } from "node:fs/promises";

const USER = "baysaI";
const API = "https://api.github.com";
const headers = { "User-Agent": "profile-tape-builder", Accept: "application/vnd.github+json" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function get(path) {
  const res = await fetch(API + path, { headers });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

const user = await get(`/users/${USER}`);
const repos = (await get(`/users/${USER}/repos?per_page=100&type=owner`))
  .filter((r) => !r.fork && !r.archived && r.name !== USER);

const now = new Date();
const DAY = 86400000;
const day = Math.floor((now - new Date(user.created_at)) / DAY);
const stars = repos.reduce((s, r) => s + r.stargazers_count, 0);
const byStars = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at));
const top = byStars[0];
const latest = [...repos].sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))[0];
const latestAgo = Math.floor((now - new Date(latest.pushed_at)) / DAY);

// Short labels for known tapes; new repos fall back to their description.
const labels = {
  "almost-there": "PS1 psychological horror. Five days in a house that keeps rearranging itself.",
  "baysal-portfolio": "Portfolio: liquid chrome and 26,000 particles that morph as you scroll.",
  "oiia-cat": "A 3D virtual pet. Feed him, play with him, make him dance.",
  "cypilan": "Classifieds marketplace for Cyprus in five languages, RTL included.",
  "okuryazmaz": "Book forum where AI personas keep the conversation going.",
  "BoruHattiAnalizKodlamasi": "Pipeline monitor: live pressure and temperature sensors, leak alerts.",
  "sigara-takip-sistemi": "Distribution tracker with a 4-hour rule and end-of-day reports.",
  "altuncu-premium": "Website for a thermal hotel in Armutlu, Yalova.",
  "vanilla-js-shopping-cart": "Munch: a snack storefront with no frameworks.",
  "simple-php-auth": "Login and sign-up in PHP with a light/dark theme.",
};
const firstSentence = (d) => (d || "").split(/(?<=\.)\s/)[0].slice(0, 90);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const stamp = `${MONTHS[now.getUTCMonth()]}.${String(now.getUTCDate()).padStart(2, "0")} ${now.getUTCFullYear()}`;

// ---------- tape.svg ----------
const W = 960, H = 320, CW = 10.8; // Courier New at 18px is 0.6em per glyph
const lines = [
  "web design & coding student / Antalya, TR",
  "browser games · 3D web · Node.js apps",
  `most played tape: ${top.name} ★${top.stargazers_count}`,
  latestAgo === 0 ? `last recorded: ${latest.name}, today` : `last recorded: ${latest.name}, ${latestAgo} day${latestAgo === 1 ? "" : "s"} ago`,
  "ev yine değişti. fark ettin mi?",
  "you've been watching for a while.",
];
const SLOT = 4, CYCLE = SLOT * lines.length;
const typed = lines.map((text, i) => {
  const w = Math.ceil(text.length * CW) + 2;
  const x0 = Math.round(W / 2 - w / 2);
  const t = (s) => ((i * SLOT + s) / CYCLE).toFixed(4);
  // hidden → types out → holds → gone, all on one shared clock
  const keyTimes = `0;${t(0)};${t(1.6)};${t(3.6)};${t(3.65)};1`;
  return `
  <clipPath id="c${i}"><rect x="${x0}" y="190" height="30" width="0">
    <animate attributeName="width" values="0;0;${w};${w};0;0" keyTimes="${keyTimes}" dur="${CYCLE}s" repeatCount="indefinite"/>
  </rect></clipPath>
  <text x="${x0}" y="212" class="line" clip-path="url(#c${i})">${esc(text)}</text>
  <rect y="196" width="11" height="20" class="cursor" opacity="0">
    <animate attributeName="x" values="${x0};${x0};${x0 + w};${x0 + w};${x0};${x0}" keyTimes="${keyTimes}" dur="${CYCLE}s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0;1;1;1;0;0" keyTimes="${keyTimes}" dur="${CYCLE}s" calcMode="discrete" repeatCount="indefinite"/>
  </rect>`;
}).join("");

const name = "MEHMET BAYSAL";
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(name)}: web design and coding student in Antalya building browser games, 3D web and Node.js apps.">
<style>
  .osd { font: 700 22px 'Courier New', Courier, monospace; fill: #eef0ea; letter-spacing: 2px; }
  .small { font-size: 16px; }
  .name { font: 700 64px 'Courier New', Courier, monospace; letter-spacing: 6px; text-anchor: middle; }
  .line { font: 18px 'Courier New', Courier, monospace; fill: #cfe8d2; }
  .cursor { fill: #cfe8d2; }
  .rec { fill: #ff3048; animation: blink 1.2s steps(1) infinite; }
  .r { fill: #ff2a4f; mix-blend-mode: screen; animation: gr 5s steps(1) infinite; }
  .b { fill: #2af0ff; mix-blend-mode: screen; animation: gb 5s steps(1) infinite; }
  .w { fill: #f4f4f0; animation: jolt 5s steps(1) infinite; }
  .grain { animation: grain 0.5s steps(5) infinite; }
  .ghost { font: 700 15px 'Courier New', Courier, monospace; fill: #ff3048; letter-spacing: 3px; opacity: 0; animation: ghost ${CYCLE}s steps(1) infinite; }
  @keyframes blink { 50% { opacity: 0; } }
  @keyframes grain { 0% { transform: translate(0,0) } 20% { transform: translate(-40px,20px) } 40% { transform: translate(30px,-30px) } 60% { transform: translate(-20px,-10px) } 80% { transform: translate(40px,30px) } }
  @keyframes gr { 0%,100% { transform: translate(-2px,0) } 62% { transform: translate(-14px,3px) } 64% { transform: translate(8px,-2px) } 66% { transform: translate(-2px,0) } }
  @keyframes gb { 0%,100% { transform: translate(2px,0) } 62% { transform: translate(12px,-3px) } 64% { transform: translate(-9px,2px) } 66% { transform: translate(2px,0) } }
  @keyframes jolt { 0%,100% { transform: translate(0,0) } 63% { transform: translate(5px,0) } 65% { transform: translate(0,0) } }
  @keyframes ghost { 0% { opacity: 0 } 70.8% { opacity: .55 } 71.2% { opacity: 0 } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<defs>
  <radialGradient id="vig" cx="50%" cy="50%" r="75%">
    <stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".85"/>
  </radialGradient>
  <linearGradient id="track" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".35"/></pattern>
  <filter id="noise"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 0"/></filter>
  <filter id="bleed"><feGaussianBlur stdDeviation=".6"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="#07080a"/>
<g filter="url(#bleed)">
  <text x="${W / 2}" y="160" class="name r">${name}</text>
  <text x="${W / 2}" y="160" class="name b">${name}</text>
  <text x="${W / 2}" y="160" class="name w">${name}</text>
</g>
${typed}
<text x="${W - 230}" y="${H - 60}" class="ghost">DON'T REWIND</text>
<text x="36" y="48" class="osd">PLAY ▶</text>
<circle cx="${W - 132}" cy="41" r="7" class="rec"/>
<text x="${W - 116}" y="48" class="osd">REC</text>
<text x="36" y="${H - 30}" class="osd small">TAPE ${String(repos.length).padStart(2, "0")} · ★${stars}</text>
<text x="${W - 36}" y="${H - 52}" class="osd small" text-anchor="end">DAY ${day}</text>
<text x="${W - 36}" y="${H - 30}" class="osd small" text-anchor="end">${stamp}  03:12 AM</text>
<rect x="-100" y="-100" width="${W + 200}" height="${H + 200}" filter="url(#noise)" opacity=".07" class="grain"/>
<rect width="${W}" height="40" fill="url(#track)">
  <animate attributeName="y" values="-60;${H + 20}" dur="7s" repeatCount="indefinite"/>
</rect>
<rect width="${W}" height="${H}" fill="url(#scan)"/>
<rect width="${W}" height="${H}" fill="url(#vig)"/>
</svg>
`;

// ---------- README.md ----------
const notes = [
  ["The hallway was longer today. I counted the doors twice.", "Koridor bugün daha uzundu. Kapıları iki kez saydım."],
  ["This page rewrites itself every night. Come back tomorrow and check.", "Bu sayfa her gece kendini yeniden yazıyor. Yarın gel, bak."],
  ["I left the lights on in tape 01. They were off when I came back.", "01 numaralı kasette ışıkları açık bırakmıştım. Döndüğümde kapalıydı."],
  ["The cursor keeps blinking after I close the tab.", "Sekmeyi kapattıktan sonra da imleç yanıp sönüyor."],
  ["There was a branch called exit. It was gone before I could check it out.", "exit diye bir branch vardı. Bakamadan silindi."],
  [`The voicemail says "almost there". It has said that for ${day} days.`, `Sesli mesaj "neredeyse geldim" diyor. ${day} gündür aynı şeyi söylüyor.`],
  ["Someone pushed to main at 03:12. Nobody was awake.", "Biri 03:12'de main'e push etti. Kimse uyanık değildi."],
  ["The tape has a scene I don't remember filming. You're in it.", "Kasette çektiğimi hatırlamadığım bir sahne var. Sen de içindesin."],
  ["The stairs go one floor further than the house does.", "Merdivenler evden bir kat daha yukarı çıkıyor."],
  ["Every star on this page belongs to someone who stayed too long.", "Bu sayfadaki her yıldız fazla kalan birine ait."],
  ["I renamed the folder. It renamed itself back.", "Klasörün adını değiştirdim. Kendi adını geri aldı."],
  ["The particles in the portfolio made a shape last night. It looked like a door.", "Portfolyodaki parçacıklar dün gece bir şekil yaptı. Kapıya benziyordu."],
  ["Don't scroll up. It's already behind you.", "Yukarı kaydırma. Zaten arkanda."],
];
const [noteEn, noteTr] = notes[day % notes.length];

const tapes = byStars.map((r, i) => {
  const label = labels[r.name] || firstSentence(r.description) || "Unlabelled tape.";
  const star = r.stargazers_count ? ` ★${r.stargazers_count}` : "";
  return `| \`${String(i + 1).padStart(2, "0")}\` | [**${r.name}**](${r.html_url})${star} | ${esc(label)} |`;
}).join("\n");

const portfolio = repos.find((r) => r.name === "baysal-portfolio");
const readme = `<p align="center">
  <img src="assets/tape.svg" width="100%" alt="VHS title card: MEHMET BAYSAL. Web design and coding student in Antalya building browser games, 3D web and Node.js apps.">
</p>

<p align="center"><i>Found in a house in Antalya. Nobody remembers recording it.</i><br>
<sub>Antalya'da bir evde bulundu. Kimse kaydettiğini hatırlamıyor.</sub></p>
${portfolio ? `\n<p align="center"><a href="${portfolio.homepage || "https://baysai.github.io/baysal-portfolio/"}"><b>▶ PLAY THE PORTFOLIO</b></a></p>\n` : ""}
### ▶ Tapes in the box

| # | tape | label |
|---|---|---|
${tapes}

<details>
<summary><sub>don't open this</sub></summary>
<br>

> **Day ${day}.** ${noteEn}
> <br>*Gün ${day}. ${noteTr}*

</details>

<sub>Rewound ${now.toISOString().slice(0, 10)} by a GitHub Action. The label, the counter and the note change every day.</sub>
`;

await mkdir("assets", { recursive: true });
await writeFile("assets/tape.svg", svg);
await writeFile("README.md", readme);
console.log(`day ${day}, ${repos.length} tapes, ${stars} stars, note #${day % notes.length}`);
