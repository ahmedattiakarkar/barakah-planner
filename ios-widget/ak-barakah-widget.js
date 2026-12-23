// =========================================================================
// AK • Barakah Planner — iPhone Home Screen Radial Clock Widget (Scriptable)
// CR23122026-2 (v1.5.0)
// Install free "Scriptable" app on iPhone App Store -> Paste this script ->
// Add a Medium or Large Scriptable widget to your iPhone Home Screen!
// =========================================================================

// Default fallback location (Riyadh) if GPS is disabled; supports Auto GPS!
const DEFAULT_LOC = { name: "Riyadh", lat: 24.7136, lng: 46.6753, tz: 3, fajr: 18.5, ishaMin: 90 };
const WORK_START = "08:00";
const WORK_END = "17:00";
const APP_URL = "https://ahmedattiakarkar.github.io/barakah-planner/";

const rad = d => (d * Math.PI) / 180;
const deg = r => (r * 180) / Math.PI;
const pad2 = n => String(n).padStart(2, "0");
const toMins = hhmm => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const fmt12 = hhmm => { const [h, m] = hhmm.split(":").map(Number); return `${pad2(h % 12 === 0 ? 12 : h % 12)}:${pad2(m)}${h >= 12 ? "p" : "a"}`; };
const minToRad = mins => (mins / 1440) * Math.PI * 2 - Math.PI / 2;

function getHijri(date) {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(date);
    return { day: +parts.find(p => p.type === "day").value, month: +parts.find(p => p.type === "month").value, year: +parts.find(p => p.type === "year").value };
  } catch (_) {
    return { day: 1, month: 1, year: 1448 };
  }
}

function getFasting(date) {
  const h = getHijri(date), dow = date.getDay();
  if ((h.month === 10 && h.day === 1) || (h.month === 12 && h.day >= 10 && h.day <= 13)) return { fast: false, label: "Eid / Tashriq", hijri: h };
  if (h.month === 9) return { fast: true, label: "Ramadan Fast", hijri: h };
  const tags = [];
  if (dow === 1) tags.push("Mon");
  if (dow === 4) tags.push("Thu");
  if ([13, 14, 15].includes(h.day)) tags.push(`White ${h.day}`);
  return { fast: tags.length > 0, label: tags.length ? `Fast: ${tags.join(" + ")}` : "Regular Day", hijri: h };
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
  const fmt = h => { const n = ((h % 24) + 24) % 24, hh = Math.floor(n), mm = Math.round((n - hh) * 60); return `${pad2(mm === 60 ? (hh + 1) % 24 : hh)}:${pad2(mm === 60 ? 0 : mm)}`; };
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
  const steps = Math.max(12, Math.ceil((span / (Math.PI * 2)) * 72));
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

function drawArrow(dc, cx, cy, x2, y2, colorHex, width) {
  dc.setStrokeColor(new Color(colorHex));
  dc.setLineWidth(width);
  const p = new Path();
  p.move(new Point(cx, cy));
  p.addLine(new Point(x2, y2));
  dc.addPath(p);
  dc.strokePath();

  const ang = Math.atan2(y2 - cy, x2 - cx);
  const head = 13;
  const hp = new Path();
  hp.move(new Point(x2, y2));
  hp.addLine(new Point(x2 - head * Math.cos(ang - 0.4), y2 - head * Math.sin(ang - 0.4)));
  hp.addLine(new Point(x2 - head * Math.cos(ang + 0.4), y2 - head * Math.sin(ang + 0.4)));
  hp.closeSubpath();
  dc.setFillColor(new Color(colorHex));
  dc.addPath(hp);
  dc.fillPath();
}

function drawWheelImage(now, p, f, sizePx) {
  const dc = new DrawContext();
  dc.size = new Size(sizePx, sizePx);
  dc.opaque = false;
  dc.respectScreenScale = true;

  const cx = sizePx / 2, cy = sizePx / 2, r = sizePx * 0.34;
  // Base circle
  dc.setFillColor(new Color("#ffffff"));
  dc.fillEllipse(new Rect(cx - r, cy - r, r * 2, r * 2));
  dc.setStrokeColor(new Color("#cfe6db"));
  dc.setLineWidth(3);
  dc.strokeEllipse(new Rect(cx - r, cy - r, r * 2, r * 2));

  // Colored arcs: Sleep, Suhoor (if fasting), Fajr Barakah, Work 8-5
  const sleepEnd = f.fast ? Math.max(0, toMins(p.fajr) - 45) : toMins(p.fajr);
  drawArcSector(dc, cx, cy, r * 0.78, r - 2, 23 * 60, sleepEnd, "#38bdf8", 0.25);
  if (f.fast) drawArcSector(dc, cx, cy, r * 0.78, r - 2, sleepEnd, toMins(p.fajr), "#8b5cf6", 0.36);
  drawArcSector(dc, cx, cy, r * 0.78, r - 2, toMins(p.fajr), toMins(p.sunrise), "#10b981", 0.38);
  drawArcSector(dc, cx, cy, r * 0.78, r - 2, toMins(WORK_START), toMins(WORK_END), "#f59e0b", 0.30);

  // 8 Radial Spokes (24, 3, 6, 9, 12, 15, 18, 21)
  const spokes = [
    [0, "24"], [3, "03"], [6, "06"], [9, "09"],
    [12, "12"], [15, "15"], [18, "18"], [21, "21"]
  ];
  dc.setStrokeColor(new Color("#059669", 0.32));
  dc.setLineWidth(2);
  dc.setTextColor(new Color("#065f46"));
  dc.setFont(Font.boldSystemFont(sizePx * 0.042));
  dc.setTextAlignedCenter();

  spokes.forEach(([h, lbl]) => {
    const a = minToRad(h * 60);
    const sp = new Path();
    sp.move(new Point(cx, cy));
    sp.addLine(new Point(cx + (r + 14) * Math.cos(a), cy + (r + 14) * Math.sin(a)));
    dc.addPath(sp);
    dc.strokePath();

    const lx = cx + (r + 32) * Math.cos(a);
    const ly = cy + (r + 32) * Math.sin(a);
    dc.drawTextInRect(lbl, new Rect(lx - 26, ly - 13, 52, 26));
  });

  // 5 Red Prayer Arrows from Center
  const prayers = [
    ["F", p.fajr], ["D", p.dhuhr], ["A", p.asr], ["M", p.maghrib], ["I", p.isha]
  ];
  prayers.forEach(([tag, tm]) => {
    const a = minToRad(toMins(tm));
    drawArrow(dc, cx, cy, cx + (r - 6) * Math.cos(a), cy + (r - 6) * Math.sin(a), "#dc2626", 3.2);
  });

  // Live Current Time Hand
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const na = minToRad(nowMin);
  dc.setStrokeColor(new Color("#0f172a"));
  dc.setLineWidth(4);
  const nh = new Path();
  nh.move(new Point(cx, cy));
  nh.addLine(new Point(cx + (r * 0.7) * Math.cos(na), cy + (r * 0.7) * Math.sin(na)));
  dc.addPath(nh);
  dc.strokePath();

  // Center AK Hub
  const hr = sizePx * 0.075;
  dc.setFillColor(new Color("#059669"));
  dc.fillEllipse(new Rect(cx - hr, cy - hr, hr * 2, hr * 2));
  dc.setTextColor(new Color("#ffffff"));
  dc.setFont(Font.blackSystemFont(sizePx * 0.058));
  dc.drawTextInRect("AK", new Rect(cx - hr, cy - hr * 0.52, hr * 2, hr * 1.2));

  return dc.getImage();
}

async function resolveLocation() {
  try {
    Location.setAccuracyToThreeKilometers();
    const pos = await Location.current();
    const tz = -new Date().getTimezoneOffset() / 60;
    return { name: "Auto GPS", lat: pos.latitude, lng: pos.longitude, tz, fajr: 18.0, ishaMin: 0 };
  } catch (_) {
    return DEFAULT_LOC;
  }
}

const now = new Date();
const loc = await resolveLocation();
const p = calcPrayers(now, loc);
const f = getFasting(now);

// Next prayer finder
const curMin = now.getHours() * 60 + now.getMinutes();
const pList = [["Fajr", p.fajr], ["Dhuhr", p.dhuhr], ["Asr", p.asr], ["Maghrib", p.maghrib], ["Isha", p.isha]];
let nextP = pList.find(([, tm]) => toMins(tm) > curMin) || ["Fajr", p.fajr];

const widget = new ListWidget();
widget.backgroundColor = new Color("#f1f8f5");
widget.url = APP_URL;
widget.setPadding(10, 12, 10, 12);

const family = config.widgetFamily || "large";

if (family === "small") {
  const img = drawWheelImage(now, p, f, 360);
  const wi = widget.addImage(img);
  wi.centerAlignImage();
} else if (family === "medium") {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();

  const img = drawWheelImage(now, p, f, 340);
  const left = row.addImage(img);
  left.imageSize = new Size(138, 138);

  row.addSpacer(10);
  const right = row.addStack();
  right.layoutVertically();

  const title = right.addText("AK • Barakah");
  title.font = Font.boldSystemFont(14);
  title.textColor = new Color("#059669");

  const hij = right.addText(`${f.hijri.day}/${f.hijri.month}/${f.hijri.year} هـ • ${f.label}`);
  hij.font = Font.mediumSystemFont(10.5);
  hij.textColor = new Color("#4b6b5e");
  right.addSpacer(4);

  const np = right.addText(`Next: ${nextP[0]} ${fmt12(nextP[1])}`);
  np.font = Font.boldSystemFont(13);
  np.textColor = new Color("#dc2626");
  right.addSpacer(4);

  pList.forEach(([nm, tm]) => {
    const line = right.addText(`${nm.padEnd(8)} ${fmt12(tm)}`);
    line.font = Font.regularMonospacedSystemFont(10.5);
    line.textColor = new Color("#0b241b");
  });
} else {
  // Large Widget: Header + Big Crisp AK 24-Hour Wheel + Prayer Footer Strip
  const top = widget.addStack();
  top.layoutHorizontally();
  const h1 = top.addText("AK • 24h Prayer & Work Wheel");
  h1.font = Font.boldSystemFont(14);
  h1.textColor = new Color("#059669");
  top.addSpacer();
  const h2 = top.addText(`${f.hijri.day}/${f.hijri.month} هـ`);
  h2.font = Font.boldSystemFont(12);
  h2.textColor = new Color("#4b6b5e");

  const sub = widget.addText(`Next: ${nextP[0]} ${fmt12(nextP[1])}  •  ${f.label}  •  Work ${WORK_START}-${WORK_END}`);
  sub.font = Font.semiboldSystemFont(11);
  sub.textColor = new Color("#dc2626");

  const img = drawWheelImage(now, p, f, 540);
  const wi = widget.addImage(img);
  wi.imageSize = new Size(242, 242);
  wi.centerAlignImage();

  const foot = widget.addStack();
  foot.layoutHorizontally();
  pList.forEach(([nm, tm], i) => {
    if (i > 0) foot.addSpacer();
    const col = foot.addStack();
    col.layoutVertically();
    const l1 = col.addText(nm);
    l1.font = Font.mediumSystemFont(10);
    l1.textColor = new Color("#4b6b5e");
    const l2 = col.addText(tm);
    l2.font = Font.boldSystemFont(11.5);
    l2.textColor = new Color("#059669");
  });
}

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentLarge();
}
Script.complete();
