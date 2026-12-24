// =========================================================================
// AK • Barakah Planner — Pro iPhone Home Screen Radial Clock Widget
// CR24122026 (v1.7.2) — Native iOS Dark-Glass & 5-Theme Watch-Face Edition
//
// SETUP (1 Minute):
// 1. Open "Scriptable" app -> paste this script -> Save as "AK Barakah Wheel"
// 2. Long-press iPhone Home Screen -> (+) -> Scriptable -> Small, Medium, or Large
// 3. Long-press the widget -> Edit Widget -> Script: "AK Barakah Wheel"
// 4. Optional Theme: In "Parameter", type one of:
//      midnight (default dark glass) | emerald | ocean | desert | dawn
// =========================================================================

const DEFAULT_LOC = { name: "Riyadh", lat: 24.7136, lng: 46.6753, tz: 3, fajr: 18.5, ishaMin: 90 };
const WORK_START = "08:00";
const WORK_END = "17:00";
const APP_URL = "https://ahmedattiakarkar.github.io/barakah-planner/";

const THEMES = {
  midnight: {
    dark: true,
    bgTop: "#192438", bgBot: "#0d1424",
    dialBg: "#111a2c", dialRing: "#2a3b5c", dialInner: "#223250",
    text: "#f8fafc", muted: "#94a3b8",
    accent: "#38bdf8", gold: "#fbbf24",
    arrow: "#fb7185", nextArrow: "#fbbf24",
    hubBg: "#0ea5e9", hubRing: "#1e293b",
    hand: "#ffffff", cardBg: "#1e2c44", cardAlpha: 0.72
  },
  emerald: {
    dark: false,
    bgTop: "#f3fbf7", bgBot: "#dff3ea",
    dialBg: "#ffffff", dialRing: "#b8decb", dialInner: "#d9efe4",
    text: "#0b241b", muted: "#4b6b5e",
    accent: "#059669", gold: "#d97706",
    arrow: "#dc2626", nextArrow: "#d97706",
    hubBg: "#059669", hubRing: "#ffffff",
    hand: "#0b241b", cardBg: "#ffffff", cardAlpha: 0.85
  },
  ocean: {
    dark: false,
    bgTop: "#f2f7ff", bgBot: "#dceafe",
    dialBg: "#ffffff", dialRing: "#bfd7f7", dialInner: "#dbeafe",
    text: "#0c1b33", muted: "#4b6284",
    accent: "#2563eb", gold: "#0284c7",
    arrow: "#dc2626", nextArrow: "#2563eb",
    hubBg: "#2563eb", hubRing: "#ffffff",
    hand: "#0c1b33", cardBg: "#ffffff", cardAlpha: 0.85
  },
  desert: {
    dark: false,
    bgTop: "#fcf8f0", bgBot: "#f3e6cf",
    dialBg: "#fffdf9", dialRing: "#dec8a4", dialInner: "#efe2cb",
    text: "#291e12", muted: "#725c42",
    accent: "#b45309", gold: "#b45309",
    arrow: "#b91c1c", nextArrow: "#b45309",
    hubBg: "#b45309", hubRing: "#fffdf9",
    hand: "#291e12", cardBg: "#fffdf9", cardAlpha: 0.88
  },
  dawn: {
    dark: false,
    bgTop: "#fff5f5", bgBot: "#fde2e4",
    dialBg: "#ffffff", dialRing: "#f3c4cb", dialInner: "#ffe4e6",
    text: "#2a1815", muted: "#7a5750",
    accent: "#e11d48", gold: "#d97706",
    arrow: "#be123c", nextArrow: "#e11d48",
    hubBg: "#e11d48", hubRing: "#ffffff",
    hand: "#2a1815", cardBg: "#ffffff", cardAlpha: 0.86
  }
};

const paramRaw = String(args.widgetParameter || "midnight").trim().toLowerCase();
const themeKey = Object.keys(THEMES).find(k => paramRaw.includes(k)) || "midnight";
const T = THEMES[themeKey];

const rad = d => (d * Math.PI) / 180;
const deg = r => (r * 180) / Math.PI;
const pad2 = n => String(n).padStart(2, "0");
const toMins = hhmm => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const fmt12 = hhmm => { const [h, m] = hhmm.split(":").map(Number); return `${h % 12 === 0 ? 12 : h % 12}:${pad2(m)}${h >= 12 ? "p" : "a"}`; };
const fmt12Short = hhmm => { const [h, m] = hhmm.split(":").map(Number); return `${h % 12 === 0 ? 12 : h % 12}:${pad2(m)}`; };
const minToRad = mins => (mins / 1440) * Math.PI * 2 - Math.PI / 2;

function getHijri(date) {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(date);
    return {
      day: +parts.find(p => p.type === "day").value,
      month: +parts.find(p => p.type === "month").value,
      year: +parts.find(p => p.type === "year").value
    };
  } catch (_) {
    return { day: 1, month: 1, year: 1448 };
  }
}

function getFasting(date) {
  const h = getHijri(date), dow = date.getDay();
  if ((h.month === 10 && h.day === 1) || (h.month === 12 && h.day >= 10 && h.day <= 13)) {
    return { fast: false, short: "Eid", label: "Eid / Tashriq", hijri: h };
  }
  if (h.month === 9) return { fast: true, short: "Ramadan", label: "Ramadan Fast", hijri: h };
  const tags = [];
  if (dow === 1) tags.push("Mon");
  if (dow === 4) tags.push("Thu");
  if ([13, 14, 15].includes(h.day)) tags.push(`W${h.day}`);
  return {
    fast: tags.length > 0,
    short: tags.length ? `🌙 ${tags.join("+")}` : `${h.day}/${h.month} هـ`,
    label: tags.length ? `🌙 Fast: ${tags.join(" + ")}` : "Active Day",
    hijri: h
  };
}

function calcPrayers(date, c) {
  const jd = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000) + 2440587.5;
  const d = jd - 2451545.0;
  const g = rad((357.529 + 0.98560028 * d) % 360);
  const q = (280.459 + 0.98564736 * d) % 360;
  const L = rad((q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) % 360);
  const e = rad(23.439 - 0.00000036 * d);
  const RA = deg(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L))) / 15;
  const decl = Math.asin(Math.sin(e) * Math.sin(L));
  let eqt = q / 15 - (((RA % 24) + 24) % 24);
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;
  const dhuhr = 12 + c.tz - c.lng / 15 - eqt;
  const ha = a => deg(Math.acos(Math.max(-1, Math.min(1, (Math.sin(rad(a)) - Math.sin(rad(c.lat)) * Math.sin(decl)) / (Math.cos(rad(c.lat)) * Math.cos(decl)))))) / 15;
  const fmt = h => {
    const n = ((h % 24) + 24) % 24, hh = Math.floor(n), mm = Math.round((n - hh) * 60);
    return `${pad2(mm === 60 ? (hh + 1) % 24 : hh)}:${pad2(mm === 60 ? 0 : mm)}`;
  };
  const fajr = dhuhr - ha(-c.fajr);
  const sunrise = dhuhr - ha(-0.833);
  const asr = dhuhr + ha(deg(Math.atan(1 / (1 + Math.tan(Math.abs(rad(c.lat) - decl))))));
  const maghrib = dhuhr + ha(-0.833);
  const isha = c.ishaMin ? maghrib + c.ishaMin / 60 : dhuhr + ha(-17.5);
  return { fajr: fmt(fajr), sunrise: fmt(sunrise), dhuhr: fmt(dhuhr), asr: fmt(asr), maghrib: fmt(maghrib), isha: fmt(isha) };
}

function drawArcSector(dc, cx, cy, rIn, rOut, startMin, endMin, hexColor, alpha) {
  let a1 = minToRad(startMin), a2 = minToRad(endMin);
  let span = a2 - a1;
  if (span < 0) span += Math.PI * 2;
  const steps = Math.max(14, Math.ceil((span / (Math.PI * 2)) * 84));
  const path = new Path();
  for (let i = 0; i <= steps; i++) {
    const a = a1 + (span * i) / steps;
    const pt = new Point(cx + rOut * Math.cos(a), cy + rOut * Math.sin(a));
    if (i === 0) path.move(pt); else path.addLine(pt);
  }
  for (let i = steps; i >= 0; i--) {
    const a = a1 + (span * i) / steps;
    path.addLine(new Point(cx + rIn * Math.cos(a), cy + rIn * Math.sin(a)));
  }
  path.closeSubpath();
  dc.setFillColor(new Color(hexColor, alpha));
  dc.addPath(path);
  dc.fillPath();
}

function drawArrow(dc, cx, cy, x2, y2, colorHex, width, headSize) {
  dc.setStrokeColor(new Color(colorHex));
  dc.setLineWidth(width);
  const p = new Path();
  p.move(new Point(cx, cy));
  p.addLine(new Point(x2, y2));
  dc.addPath(p);
  dc.strokePath();

  const ang = Math.atan2(y2 - cy, x2 - cx);
  const hp = new Path();
  hp.move(new Point(x2, y2));
  hp.addLine(new Point(x2 - headSize * Math.cos(ang - 0.42), y2 - headSize * Math.sin(ang - 0.42)));
  hp.addLine(new Point(x2 - headSize * Math.cos(ang + 0.42), y2 - headSize * Math.sin(ang + 0.42)));
  hp.closeSubpath();
  dc.setFillColor(new Color(colorHex));
  dc.addPath(hp);
  dc.fillPath();
}

function drawWheelImage(now, p, f, nextName, sizePx, compact) {
  const dc = new DrawContext();
  dc.size = new Size(sizePx, sizePx);
  dc.opaque = false;
  dc.respectScreenScale = true;

  const cx = sizePx / 2, cy = sizePx / 2;
  // Large edge-to-edge luxury watch dial (r = 44.5% of canvas!)
  const r = sizePx * 0.445;

  // Outer subtle bezel glow + crisp watch face
  dc.setFillColor(new Color(T.dialRing, T.dark ? 0.35 : 0.45));
  dc.fillEllipse(new Rect(cx - r - 6, cy - r - 6, (r + 6) * 2, (r + 6) * 2));

  dc.setFillColor(new Color(T.dialBg));
  dc.fillEllipse(new Rect(cx - r, cy - r, r * 2, r * 2));
  dc.setStrokeColor(new Color(T.dialRing));
  dc.setLineWidth(sizePx * 0.008);
  dc.strokeEllipse(new Rect(cx - r, cy - r, r * 2, r * 2));

  // Luminous activity arcs around the outer band (0.76r .. 0.96r)
  const rArcIn = r * 0.755, rArcOut = r * 0.965;
  const sleepEnd = f.fast ? Math.max(0, toMins(p.fajr) - 45) : toMins(p.fajr);
  drawArcSector(dc, cx, cy, rArcIn, rArcOut, 23 * 60, sleepEnd, "#38bdf8", T.dark ? 0.34 : 0.28);
  if (f.fast) drawArcSector(dc, cx, cy, rArcIn, rArcOut, sleepEnd, toMins(p.fajr), "#a78bfa", T.dark ? 0.50 : 0.40);
  drawArcSector(dc, cx, cy, rArcIn, rArcOut, toMins(p.fajr), toMins(p.sunrise), "#10b981", T.dark ? 0.54 : 0.44);
  drawArcSector(dc, cx, cy, rArcIn, rArcOut, toMins(WORK_START), toMins(WORK_END), "#f59e0b", T.dark ? 0.42 : 0.34);

  // Inner separator ring
  dc.setStrokeColor(new Color(T.dialInner, 0.9));
  dc.setLineWidth(sizePx * 0.004);
  dc.strokeEllipse(new Rect(cx - rArcIn, cy - rArcIn, rArcIn * 2, rArcIn * 2));

  // 24-hour perimeter watch ticks
  for (let h = 0; h < 24; h++) {
    const a = minToRad(h * 60);
    const major = h % 3 === 0;
    const tIn = major ? r * 0.91 : r * 0.945;
    const tOut = major ? r * 1.02 : r * 1.005;
    dc.setStrokeColor(new Color(major ? T.accent : T.muted, major ? 0.85 : 0.42));
    dc.setLineWidth(major ? sizePx * 0.009 : sizePx * 0.0045);
    const tp = new Path();
    tp.move(new Point(cx + tIn * Math.cos(a), cy + tIn * Math.sin(a)));
    tp.addLine(new Point(cx + tOut * Math.cos(a), cy + tOut * Math.sin(a)));
    dc.addPath(tp);
    dc.strokePath();
  }

  // Subtle radial crosshair lines (every 6h)
  [0, 6, 12, 18].forEach(h => {
    const a = minToRad(h * 60);
    dc.setStrokeColor(new Color(T.accent, T.dark ? 0.16 : 0.14));
    dc.setLineWidth(sizePx * 0.004);
    const sp = new Path();
    sp.move(new Point(cx, cy));
    sp.addLine(new Point(cx + rArcIn * Math.cos(a), cy + rArcIn * Math.sin(a)));
    dc.addPath(sp);
    dc.strokePath();
  });

  // Crisp inside watch-face numerals (24, 06, 12, 18 bold + optional 03, 09, 15, 21)
  const dials = compact
    ? [[0, "24", true], [6, "06", true], [12, "12", true], [18, "18", true]]
    : [[0, "24", true], [3, "03", false], [6, "06", true], [9, "09", false], [12, "12", true], [15, "15", false], [18, "18", true], [21, "21", false]];
  dc.setTextAlignedCenter();
  dials.forEach(([h, lbl, card]) => {
    const a = minToRad(h * 60);
    const dist = r * (card ? 0.60 : 0.62);
    const fs = sizePx * (card ? (compact ? 0.072 : 0.062) : 0.048);
    const lx = cx + dist * Math.cos(a);
    const ly = cy + dist * Math.sin(a);
    dc.setTextColor(new Color(card ? T.text : T.muted, card ? 0.92 : 0.78));
    dc.setFont(card ? Font.heavySystemFont(fs) : Font.boldSystemFont(fs));
    dc.drawTextInRect(lbl, new Rect(lx - fs * 1.1, ly - fs * 0.62, fs * 2.2, fs * 1.35));
  });

  // 5 Prayer Arrows + Rim Dots (Next Prayer glows brightly in gold!)
  const prayers = [
    ["Fajr", p.fajr], ["Dhuhr", p.dhuhr], ["Asr", p.asr], ["Maghrib", p.maghrib], ["Isha", p.isha]
  ];
  prayers.forEach(([nm, tm]) => {
    const a = minToRad(toMins(tm));
    const isNext = nm === nextName;
    const col = isNext ? T.nextArrow : T.arrow;
    const tipR = r * 0.91;
    drawArrow(
      dc, cx, cy,
      cx + tipR * Math.cos(a), cy + tipR * Math.sin(a),
      col,
      sizePx * (isNext ? 0.012 : 0.008),
      sizePx * (isNext ? 0.042 : 0.032)
    );
    const dx = cx + r * 0.975 * Math.cos(a);
    const dy = cy + r * 0.975 * Math.sin(a);
    if (isNext) {
      const gr = sizePx * 0.032;
      dc.setFillColor(new Color(col, 0.30));
      dc.fillEllipse(new Rect(dx - gr, dy - gr, gr * 2, gr * 2));
    }
    const dr = sizePx * (isNext ? 0.017 : 0.013);
    dc.setFillColor(new Color(col));
    dc.fillEllipse(new Rect(dx - dr, dy - dr, dr * 2, dr * 2));
  });

  // Live Current Time Needle + Luminous Tip Dot
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const na = minToRad(nowMin);
  const hx = cx + r * 0.73 * Math.cos(na);
  const hy = cy + r * 0.73 * Math.sin(na);
  dc.setStrokeColor(new Color(T.hand));
  dc.setLineWidth(sizePx * 0.012);
  const nh = new Path();
  nh.move(new Point(cx, cy));
  nh.addLine(new Point(hx, hy));
  dc.addPath(nh);
  dc.strokePath();

  const tr = sizePx * 0.018;
  dc.setFillColor(new Color(T.accent));
  dc.fillEllipse(new Rect(hx - tr, hy - tr, tr * 2, tr * 2));

  // Center Polished AK Emblem
  const hr = sizePx * 0.105;
  dc.setFillColor(new Color(T.hubRing));
  dc.fillEllipse(new Rect(cx - hr - 3, cy - hr - 3, (hr + 3) * 2, (hr + 3) * 2));
  dc.setFillColor(new Color(T.hubBg));
  dc.fillEllipse(new Rect(cx - hr, cy - hr, hr * 2, hr * 2));
  const akFs = sizePx * 0.082;
  dc.setTextColor(new Color("#ffffff"));
  dc.setFont(Font.blackSystemFont(akFs));
  dc.drawTextInRect("AK", new Rect(cx - hr, cy - akFs * 0.60, hr * 2, akFs * 1.3));

  return dc.getImage();
}

async function resolveLocation() {
  try {
    Location.setAccuracyToThreeKilometers();
    const pos = await Location.current();
    const tz = -new Date().getTimezoneOffset() / 60;
    const inSaudi = pos.latitude >= 16 && pos.latitude <= 33 && pos.longitude >= 34 && pos.longitude <= 56;
    return {
      name: inSaudi ? "Saudi GPS" : "Auto GPS",
      lat: pos.latitude,
      lng: pos.longitude,
      tz,
      fajr: inSaudi ? 18.5 : 18.0,
      ishaMin: inSaudi ? 90 : 0
    };
  } catch (_) {
    return DEFAULT_LOC;
  }
}

const now = new Date();
const loc = await resolveLocation();
const p = calcPrayers(now, loc);
const f = getFasting(now);

// Next prayer & remaining duration
const curMin = now.getHours() * 60 + now.getMinutes();
const pList = [["Fajr", p.fajr], ["Dhuhr", p.dhuhr], ["Asr", p.asr], ["Maghrib", p.maghrib], ["Isha", p.isha]];
let nextP = pList.find(([, tm]) => toMins(tm) > curMin);
let diffMin = 0;
if (nextP) {
  diffMin = toMins(nextP[1]) - curMin;
} else {
  const tom = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12);
  const tomP = calcPrayers(tom, loc);
  nextP = ["Fajr", tomP.fajr];
  diffMin = (1440 - curMin) + toMins(tomP.fajr);
}
const remStr = `${Math.floor(diffMin / 60)}h ${pad2(diffMin % 60)}m`;

const widget = new ListWidget();
const grad = new LinearGradient();
grad.colors = [new Color(T.bgTop), new Color(T.bgBot)];
grad.locations = [0, 1];
widget.backgroundGradient = grad;
widget.url = APP_URL;
widget.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);

const family = config.widgetFamily || "medium";

if (family === "small") {
  // ✨ PRO SMALL WIDGET (2x2): Crisp Header + Big Watch-Face Wheel + Gold Next-Prayer Footer
  widget.setPadding(8, 9, 8, 9);

  const top = widget.addStack();
  top.layoutHorizontally();
  top.centerAlignContent();
  const brand = top.addText("AK");
  brand.font = Font.blackSystemFont(11);
  brand.textColor = new Color(T.accent);
  top.addSpacer();
  const badge = top.addText(f.short);
  badge.font = Font.semiboldSystemFont(10);
  badge.textColor = new Color(f.fast ? T.gold : T.muted);
  badge.lineLimit = 1;

  widget.addSpacer(2);

  const img = drawWheelImage(now, p, f, nextP[0], 480, true);
  const wi = widget.addImage(img);
  wi.imageSize = new Size(106, 106);
  wi.centerAlignImage();

  widget.addSpacer(2);

  const foot = widget.addStack();
  foot.layoutHorizontally();
  foot.centerAlignContent();
  const npTxt = foot.addText(`${nextP[0]} ${fmt12Short(nextP[1])}`);
  npTxt.font = Font.boldSystemFont(11);
  npTxt.textColor = new Color(T.gold);
  npTxt.lineLimit = 1;
  foot.addSpacer();
  const remTxt = foot.addText(remStr);
  remTxt.font = Font.semiboldSystemFont(10);
  remTxt.textColor = new Color(T.muted);
  remTxt.lineLimit = 1;

} else if (family === "medium") {
  // ✨ PRO MEDIUM WIDGET (4x2): Big Luxury Watch-Face + Gold Next-Prayer & 5 Prayers
  widget.setPadding(10, 12, 10, 12);
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();

  const img = drawWheelImage(now, p, f, nextP[0], 520, false);
  const left = row.addImage(img);
  left.imageSize = new Size(134, 134);

  row.addSpacer(12);
  const right = row.addStack();
  right.layoutVertically();

  const hdr = right.addStack();
  hdr.layoutHorizontally();
  hdr.centerAlignContent();
  const title = hdr.addText("AK • Barakah");
  title.font = Font.boldSystemFont(13);
  title.textColor = new Color(T.accent);
  hdr.addSpacer();
  const hij = hdr.addText(`${f.hijri.day}/${f.hijri.month} هـ`);
  hij.font = Font.semiboldSystemFont(10.5);
  hij.textColor = new Color(T.muted);

  const sub = right.addText(f.fast ? f.label : `💼 Work ${WORK_START}-${WORK_END}`);
  sub.font = Font.mediumSystemFont(10);
  sub.textColor = new Color(T.muted);
  right.addSpacer(4);

  const npRow = right.addStack();
  npRow.layoutHorizontally();
  npRow.centerAlignContent();
  const np = npRow.addText(`${nextP[0]} ${fmt12(nextP[1])}`);
  np.font = Font.heavySystemFont(13.5);
  np.textColor = new Color(T.gold);
  npRow.addSpacer();
  const cd = npRow.addText(remStr);
  cd.font = Font.boldSystemFont(11);
  cd.textColor = new Color(T.text);
  right.addSpacer(5);

  pList.forEach(([nm, tm]) => {
    const isN = nm === nextP[0];
    const pr = right.addStack();
    pr.layoutHorizontally();
    const l1 = pr.addText(nm);
    l1.font = isN ? Font.boldSystemFont(10.5) : Font.mediumSystemFont(10.5);
    l1.textColor = new Color(isN ? T.gold : T.muted);
    pr.addSpacer();
    const l2 = pr.addText(fmt12(tm));
    l2.font = isN ? Font.boldMonospacedSystemFont(10.5) : Font.regularMonospacedSystemFont(10.5);
    l2.textColor = new Color(isN ? T.gold : T.text);
  });

} else {
  // ✨ PRO LARGE WIDGET (4x4): Full Command Dashboard + Giant Watch-Face Wheel + Prayer Pills
  widget.setPadding(12, 14, 12, 14);

  const top = widget.addStack();
  top.layoutHorizontally();
  top.centerAlignContent();
  const h1 = top.addText("AK • Barakah 24h Wheel");
  h1.font = Font.boldSystemFont(14);
  h1.textColor = new Color(T.accent);
  top.addSpacer();
  const h2 = top.addText(`${f.hijri.day}/${f.hijri.month}/${f.hijri.year} هـ`);
  h2.font = Font.semiboldSystemFont(11.5);
  h2.textColor = new Color(T.muted);

  widget.addSpacer(2);
  const sub = widget.addText(`Next: ${nextP[0]} ${fmt12(nextP[1])} (${remStr})  •  ${f.fast ? f.label : "Work " + WORK_START + "-" + WORK_END}`);
  sub.font = Font.boldSystemFont(11.5);
  sub.textColor = new Color(T.gold);
  sub.lineLimit = 1;

  widget.addSpacer(6);
  const img = drawWheelImage(now, p, f, nextP[0], 640, false);
  const wi = widget.addImage(img);
  wi.imageSize = new Size(226, 226);
  wi.centerAlignImage();

  widget.addSpacer(8);
  const foot = widget.addStack();
  foot.layoutHorizontally();
  pList.forEach(([nm, tm], i) => {
    if (i > 0) foot.addSpacer(5);
    const isN = nm === nextP[0];
    const col = foot.addStack();
    col.layoutVertically();
    col.centerAlignContent();
    col.backgroundColor = new Color(isN ? T.gold : T.cardBg, isN ? 0.22 : T.cardAlpha);
    col.cornerRadius = 9;
    col.setPadding(5, 4, 5, 4);
    const l1 = col.addText(nm);
    l1.font = Font.semiboldSystemFont(9.5);
    l1.textColor = new Color(isN ? T.gold : T.muted);
    l1.centerAlignText();
    const l2 = col.addText(fmt12Short(tm));
    l2.font = Font.boldSystemFont(11.5);
    l2.textColor = new Color(isN ? T.gold : T.text);
    l2.centerAlignText();
  });
}

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
