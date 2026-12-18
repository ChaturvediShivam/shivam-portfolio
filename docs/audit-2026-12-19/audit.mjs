/**
 * Read-only site audit. Usage (from the repo root):
 *   node docs/audit-2026-12-19/audit.mjs <baseUrl> <outDir> [matrix|links|form|flicker|all]
 *
 * Safety: only GETs pages. /api/contact is intercepted in the browser and
 * answered locally, Turnstile's script is replaced with a stub, so nothing is
 * ever submitted and nothing is written to Supabase.
 */
import { chromium, webkit, devices } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = (process.argv[2] || "http://localhost:3111").replace(/\/$/, "");
const OUT = path.resolve(process.argv[3] || "audit-out");
const WHAT = process.argv[4] || "all";
fs.mkdirSync(OUT, { recursive: true });

const CASE_SLUGS = [
  "sumble-india-data-quality-audit", "comparables-india-data-spot-check", "drivetrain-ai-search-memo",
  "india-ai-data-centre-insight", "careercrm", "resume-ai-builder", "notch-for-mac",
];
const PAGES = ["/", ...CASE_SLUGS.map((s) => `/work/${s}`), "/validate-before-you-build", "/privacy"];

const PROFILES = {
  desktop: { engine: chromium, opts: { viewport: { width: 1440, height: 900 } }, touch: false },
  iphone14: { engine: webkit, opts: { ...devices["iPhone 14"], viewport: { width: 390, height: 844 } }, touch: true },
  pixel7: { engine: chromium, opts: { ...devices["Pixel 7"] }, touch: true },
};
const MODES = {
  dark: { colorScheme: "dark", theme: "dark" },
  light: { colorScheme: "light", theme: "light" },
  reduced: { colorScheme: "dark", theme: "dark", reducedMotion: "reduce" },
  nojs: { colorScheme: "dark", javaScriptEnabled: false },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const slug = (p) => (p === "/" ? "home" : p.replace(/^\//, "").replace(/\//g, "_"));

const CLS_SCRIPT = `
  window.__cls = 0;
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch (e) { window.__cls = null; }
`;

async function newCtx(browser, profile, mode, extra = {}) {
  const m = MODES[mode];
  const ctx = await browser.newContext({
    ...profile.opts,
    colorScheme: m.colorScheme,
    ...(m.reducedMotion ? { reducedMotion: m.reducedMotion } : {}),
    ...(m.javaScriptEnabled === false ? { javaScriptEnabled: false } : {}),
    ...extra,
  });
  if (m.javaScriptEnabled !== false) {
    await ctx.addInitScript(([theme]) => { try { localStorage.setItem("theme", theme); localStorage.setItem("dossier:seen", "1"); } catch {} }, [m.theme]);
    await ctx.addInitScript(CLS_SCRIPT);
  }
  return ctx;
}

/** Everything measured inside the page. Plain function so it can be serialised. */
function inPage({ touch }) {
  const vis = (el) => {
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && cs.opacity !== "0";
  };
  const label = (el) => (el.getAttribute("aria-label") || el.textContent || el.getAttribute("alt") || el.getAttribute("href") || "").trim().replace(/\s+/g, " ").slice(0, 50);
  const out = {};
  out.overflowX = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  out.h1 = [...document.querySelectorAll("h1")].map((h) => h.textContent.trim().slice(0, 60));
  out.title = document.title;
  out.docHeight = document.documentElement.scrollHeight;
  // images
  const imgs = [...document.images];
  out.imgTotal = imgs.length;
  out.imgNoAlt = imgs.filter((i) => !i.hasAttribute("alt")).map((i) => i.getAttribute("src")?.slice(0, 70));
  out.imgEmptyAlt = imgs.filter((i) => i.getAttribute("alt") === "").map((i) => i.getAttribute("src")?.slice(0, 70));
  // tap targets
  if (touch) {
    const sel = 'a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=radio], [tabindex="0"]';
    const small = [];
    for (const el of document.querySelectorAll(sel)) {
      if (!vis(el) || el.closest(".sr-only") || el.closest("[aria-hidden=true]")) continue;
      const r = el.getBoundingClientRect();
      const inline = el.tagName === "A" && getComputedStyle(el).display === "inline" && el.closest("p, li, span, dd");
      if ((r.width < 44 || r.height < 44) && !inline) small.push(`${Math.round(r.width)}x${Math.round(r.height)} ${el.tagName.toLowerCase()} "${label(el)}"`);
    }
    out.tapSmall = small;
  }
  // content that exists but cannot be seen (opacity 0 / visibility hidden / display none with text), outside sr-only and aria-hidden
  const hidden = [];
  for (const el of document.querySelectorAll("main h1, main h2, main h3, main p, main li, main dt, main dd, main figcaption, footer p, footer li")) {
    if (!el.textContent.trim() || el.closest(".sr-only, [aria-hidden=true]")) continue;
    let n = el, bad = null;
    while (n && n !== document.body) { const cs = getComputedStyle(n); if (cs.display === "none") { bad = "display:none"; break; } if (cs.visibility === "hidden") { bad = "visibility:hidden"; break; } if (parseFloat(cs.opacity) < 0.05) { bad = "opacity:0"; break; } n = n.parentElement; }
    if (bad) hidden.push(`${bad} <${el.tagName.toLowerCase()}> "${label(el)}"`);
  }
  out.hiddenText = hidden;
  out.countdownLeft = !!document.querySelector(".dsr-countdown") && getComputedStyle(document.querySelector(".dsr-countdown")).display !== "none";
  out.loaderLeft = document.documentElement.dataset.loader || null;
  out.cls = window.__cls ?? "n/a";
  return out;
}

/** At scroll positions, which fixed elements sit on top of readable text? */
function overlapProbe(positions) {
  return (async () => {
    const res = [];
    const textRects = () => {
      const rects = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const t = w.currentNode; if (!t.textContent.trim()) continue;
        const el = t.parentElement; if (!el || el.closest(".sr-only")) continue;
        let fixed = false; for (let n = el; n; n = n.parentElement) { if (getComputedStyle(n).position === "fixed") { fixed = true; break; } }
        if (fixed) continue;
        const cs = getComputedStyle(el); if (cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.3) continue;
        const r = document.createRange(); r.selectNodeContents(t);
        for (const c of r.getClientRects()) if (c.width > 2 && c.height > 2) rects.push({ x: c.left, y: c.top, w: c.width, h: c.height, text: t.textContent.trim().slice(0, 40) });
      }
      return rects;
    };
    const fixedEls = () => [...document.querySelectorAll("body *")].filter((e) => getComputedStyle(e).position === "fixed" && !e.closest("nav") && e.getBoundingClientRect().width > 0 && parseFloat(getComputedStyle(e).opacity) > 0.2 && !e.classList.contains("dsr-progress"));
    for (const y of positions) {
      window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 350));
      const tr = textRects();
      for (const f of fixedEls()) {
        const fr = f.getBoundingClientRect();
        const name = f.className?.toString().split(" ").find((c) => c.startsWith("dsr-")) || f.getAttribute("aria-label") || f.tagName;
        const hit = tr.filter((t) => Math.min(t.x + t.w, fr.right) - Math.max(t.x, fr.left) > 4 && Math.min(t.y + t.h, fr.bottom) - Math.max(t.y, fr.top) > 4);
        if (hit.length) res.push({ y, fixed: name, text: [...new Set(hit.map((h) => h.text))].slice(0, 3) });
      }
    }
    return res;
  })();
}

async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = 500;
  for (let y = 0; y < h; y += step) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await sleep(90); }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(300);
}

/* ───────── 1. matrix ───────── */
async function matrix() {
  const results = [];
  await Promise.all(Object.entries(PROFILES).map(async ([pname, profile]) => {
    const browser = await profile.engine.launch();
    for (const mname of Object.keys(MODES)) {
      const ctx = await newCtx(browser, profile, mname);
      const js = mname !== "nojs";
      for (const p of PAGES) {
        const page = await ctx.newPage();
        const rec = { profile: pname, mode: mname, page: p, console: [], failed: [], http4xx: [] };
        page.on("console", (m) => { if (m.type() === "error") rec.console.push(m.text().slice(0, 160)); });
        page.on("pageerror", (e) => rec.console.push("pageerror: " + e.message.slice(0, 160)));
        page.on("requestfailed", (r) => rec.failed.push(`${r.url().slice(0, 100)} ${r.failure()?.errorText}`));
        page.on("response", (r) => { if (r.status() >= 400) rec.http4xx.push(`${r.status()} ${r.url().slice(0, 100)}`); });
        try {
          const resp = await page.goto(BASE + p, { waitUntil: "load", timeout: 45000 });
          rec.status = resp?.status();
          await sleep(js ? 1500 : 400);
          if (js) await scrollThrough(page);
          Object.assign(rec, await page.evaluate(inPage, { touch: profile.touch }));
          if (js && p === "/") {
            const h = await page.evaluate(() => document.documentElement.scrollHeight);
            const pos = []; for (let y = 0; y < h; y += 700) pos.push(y);
            rec.overlaps = await page.evaluate(overlapProbe, pos);
          }
          if (["/", `/work/${CASE_SLUGS[0]}`, `/work/${CASE_SLUGS[6]}`].includes(p) && (mname === "dark" || mname === "light" || mname === "nojs" || mname === "reduced")) {
            await page.evaluate(() => window.scrollTo(0, 0)); await sleep(400);
            await page.screenshot({ path: path.join(OUT, `shot-${pname}-${mname}-${slug(p)}.png`) });
          }
        } catch (e) { rec.error = String(e).slice(0, 200); }
        await page.close();
        results.push(rec);
      }
      await ctx.close();
    }
    await browser.close();
  }));
  fs.writeFileSync(path.join(OUT, "matrix.json"), JSON.stringify(results, null, 1));
  return results;
}

/* ───────── 2. links & buttons ───────── */
async function links() {
  const browser = await chromium.launch();
  const ctx = await newCtx(browser, PROFILES.desktop, "dark");
  const seen = new Map(); const buttons = [];
  for (const p of PAGES) {
    const page = await ctx.newPage();
    await page.goto(BASE + p, { waitUntil: "load" }); await sleep(1200);
    const found = await page.evaluate(() => {
      const label = (el) => (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 50);
      return {
        a: [...document.querySelectorAll("a[href]")].map((a) => ({ href: a.getAttribute("href"), abs: a.href, target: a.target, rel: a.rel, text: label(a), download: a.hasAttribute("download") })),
        b: [...document.querySelectorAll("button")].map((b) => ({ text: label(b), type: b.type, disabled: b.disabled })),
        ids: [...document.querySelectorAll("[id]")].map((e) => e.id),
      };
    });
    for (const a of found.a) { const k = a.abs; if (!seen.has(k)) seen.set(k, { ...a, pages: [p] }); else seen.get(k).pages.push(p); }
    for (const b of found.b) buttons.push({ page: p, ...b });
    if (p === "/") seen.set("__ids__", found.ids);
    await page.close();
  }
  const homeIds = new Set(seen.get("__ids__")); seen.delete("__ids__");
  const rows = [];
  for (const [abs, a] of seen) {
    const u = new URL(abs); const internal = u.origin === new URL(BASE).origin || u.hostname.endsWith("shivamchaturvedi.com");
    const row = { href: a.href, pages: a.pages.length, text: a.text, internal, target: a.target, rel: a.rel };
    if (/^(mailto|tel):/.test(abs)) { row.kind = "mailto/tel"; rows.push(row); continue; }
    if (internal && u.hash && (u.pathname === "/" || u.pathname === "")) { row.kind = "anchor"; row.anchorOk = homeIds.has(u.hash.slice(1)); }
    try {
      const target = internal ? BASE + u.pathname + u.search : abs;
      let r = await ctx.request.get(target, { timeout: 15000, maxRedirects: 5 });
      row.status = r.status(); row.type = (r.headers()["content-type"] || "").split(";")[0];
    } catch (e) { row.status = "ERR " + String(e).slice(0, 50); }
    row.newTabOk = internal ? (a.target !== "_blank" || /noopener/.test(a.rel)) : (a.target === "_blank" && /noopener/.test(a.rel));
    rows.push(row);
  }
  const btnSummary = {};
  for (const b of buttons) { const k = `${b.text || "(no name)"} [${b.type}]`; btnSummary[k] = (btnSummary[k] || 0) + 1; }
  fs.writeFileSync(path.join(OUT, "links.json"), JSON.stringify({ rows, btnSummary }, null, 1));
  await browser.close();
  return { rows, btnSummary };
}

/* ───────── 3. contact form (mocked) ───────── */
const TURNSTILE_STUB = `
  let cb0 = null; window.turnstile = { render(el, o) { cb0 = o.callback; setTimeout(() => cb0 && cb0("mock-token"), 60); return "w1"; }, reset() { setTimeout(() => cb0 && cb0("mock-token"), 60); }, remove() {}, getResponse() { return "mock-token"; }, isExpired() { return false; } };
  try { const cb = new URL(document.currentScript.src).searchParams.get("onload"); if (cb && window[cb]) window[cb](); } catch (e) {}
`;
async function form() {
  const results = [];
  for (const [pname, profile] of Object.entries(PROFILES)) {
    const browser = await profile.engine.launch();
    const ctx = await newCtx(browser, profile, "dark");
    const rec = { profile: pname, steps: {} };
    const sent = [];
    let mode = "ok";
    await ctx.route("**/challenges.cloudflare.com/**", (r) => r.fulfill({ status: 200, contentType: "application/javascript", body: TURNSTILE_STUB }));
    await ctx.route("**/api/contact", async (r) => {
      sent.push(r.request().postData());
      if (mode === "ok") return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
      if (mode === "429") return r.fulfill({ status: 429, contentType: "application/json", body: JSON.stringify({ error: "Too many requests. Please try again later." }) });
      return r.abort("failed");
    });
    const page = await ctx.newPage();
    await page.goto(BASE + "/", { waitUntil: "load" }); await sleep(1200);
    await page.locator("#contact").scrollIntoViewIfNeeded(); await sleep(2200); // countdown
    rec.steps.countdownGone = !(await page.locator(".dsr-countdown").isVisible().catch(() => false));
    const submit = page.getByRole("button", { name: /open the file/i });
    const alertText = async () => (await page.getByRole("alert").first().textContent({ timeout: 1500 }).catch(() => null))?.trim() ?? null;
    await submit.click(); await sleep(300);
    rec.steps.emptySubmit = await alertText();
    rec.steps.nameFieldMarkedInvalid = await page.locator("input[name=name]").getAttribute("aria-invalid");
    // chips
    const chips = page.getByRole("radio");
    rec.steps.chipCount = await chips.count();
    await chips.nth(1).click(); rec.steps.chipAfterClick = await chips.evaluateAll((els) => els.map((e) => e.getAttribute("aria-checked")));
    rec.steps.chipSelectedColor = await chips.nth(1).evaluate((e) => getComputedStyle(e).backgroundColor + " / ::before " + getComputedStyle(e, "::before").backgroundColor);
    // invalid email is accepted client-side?
    await page.fill("input[name=name]", "Audit Bot"); await page.fill("input[name=email]", "not-an-email"); await page.fill("textarea[name=message]", "Mocked test message.");
    sent.length = 0; mode = "ok"; await submit.click(); await sleep(700);
    rec.steps.invalidEmailReachedApi = sent.length > 0;
    rec.steps.invalidEmailResult = sent.length ? (await page.getByText(/file received/i).count() ? "success shown" : "other") : await alertText();
    if (await page.getByText(/file received/i).count()) await page.getByRole("button", { name: /send another/i }).click();
    // valid + success
    await page.fill("input[name=name]", "Audit Bot"); await page.fill("input[name=email]", "audit@example.com"); await page.fill("textarea[name=message]", "Mocked test message.");
    await chips.nth(0).click(); await sleep(300); sent.length = 0; mode = "ok"; await submit.click(); await sleep(1200);
    rec.steps.success = (await page.getByText(/file received/i).count()) > 0;
    rec.steps.payloadKeys = sent[0] ? Object.keys(JSON.parse(sent[0])).sort().join(",") : null;
    rec.steps.payloadMessageStart = sent[0] ? JSON.parse(sent[0]).message.slice(0, 20) : null;
    rec.steps.payloadTokenIsStub = sent[0] ? JSON.parse(sent[0]).token === "mock-token" : null;
    await page.screenshot({ path: path.join(OUT, `form-${pname}-success.png`) });
    // 429
    if (await page.getByRole("button", { name: /send another/i }).count()) await page.getByRole("button", { name: /send another/i }).click();
    await page.fill("input[name=name]", "Audit Bot"); await page.fill("input[name=email]", "audit@example.com"); await page.fill("textarea[name=message]", "Mocked.");
    await sleep(300); mode = "429"; await submit.click(); await sleep(1200); rec.steps.error429 = await alertText();
    await sleep(300); mode = "abort"; await submit.click(); await sleep(1200); rec.steps.errorNetwork = await alertText();
    await page.screenshot({ path: path.join(OUT, `form-${pname}-error.png`) });
    rec.steps.turnstileStubbed = true;
    results.push(rec); await browser.close();
  }
  fs.writeFileSync(path.join(OUT, "form.json"), JSON.stringify(results, null, 1));
  return results;
}

/* ───────── 4. mobile flicker: video + per-frame sampling ───────── */
const SAMPLER = `
  window.__samples = [];
  window.__sample = (tag) => {
    if (!document.body) return;
    const bands = [...document.querySelectorAll(".dsr-wipe-band")].map((b) => { const r = b.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height }; });
    const tracks = [...document.querySelectorAll(".dsr-wipe-track")].map((t) => new DOMMatrix(getComputedStyle(t).transform).m41);
    const hud = document.querySelector(".dsr-hud")?.getBoundingClientRect();
    window.__samples.push({ t: performance.now(), tag, y: scrollY, ih: innerHeight, sh: document.documentElement.scrollHeight, bands, tracks, hudBottomGap: hud ? innerHeight - hud.bottom : null, hudLeft: hud ? hud.left : null });
  };
  (function loop() { window.__sample("f"); requestAnimationFrame(loop); })();
`;
async function flicker(label = "before") {
  const results = [];
  for (const pname of ["iphone14", "pixel7"]) {
    const profile = PROFILES[pname];
    const browser = await profile.engine.launch();
    const vdir = path.join(OUT, `video-${pname}-${label}`);
    const ctx = await newCtx(browser, profile, "dark", { recordVideo: { dir: vdir, size: { width: 390, height: 844 } } });
    await ctx.addInitScript(SAMPLER);
    const page = await ctx.newPage();
    await page.goto(BASE + "/", { waitUntil: "load" }); await sleep(1500);
    const fullH = await page.evaluate(() => document.documentElement.scrollHeight);
    const baseVp = profile.opts.viewport || { width: 412, height: 915 };
    const small = { width: baseVp.width, height: baseVp.height - 84 }; // address bar visible
    let y = 0, i = 0;
    while (y < fullH - baseVp.height) {
      y += 22; i++;
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      // every ~250px the mobile address bar shows/hides: the viewport height changes and a resize fires
      if (i % 11 === 0) await page.setViewportSize((i / 11) % 2 ? small : baseVp);
      await sleep(16);
    }
    await sleep(500);
    // scroll back up with another resize
    for (let k = 0; k < 14; k++) { y = Math.max(0, y - 600); await page.evaluate((yy) => window.scrollTo(0, yy), y); if (k % 3 === 0) await page.setViewportSize(k % 2 ? small : baseVp); await sleep(40); }
    const samples = (await page.evaluate(() => window.__samples)).filter((x) => x.bands.length === 10 * 0 + x.bands.length && x.bands.length > 0 && x.hudBottomGap !== null);
    // analysis: ribbon document offsets should not move; hud gap to the bottom should not move at constant viewport height
    const an = { frames: samples.length, ribbonDocTopRange: null, ribbonHeightChanges: 0, docHeightChanges: 0, hudGapChanges: 0, trackJumps: 0, resizes: 0 };
    let prev = null; const topsByBand = [];
    for (const s of samples) {
      s.bands.forEach((b, bi) => { (topsByBand[bi] ||= []).push(b.top); });
      if (prev) {
        if (s.ih !== prev.ih) an.resizes++;
        if (s.sh !== prev.sh) an.docHeightChanges++;
        if (s.ih === prev.ih && s.hudBottomGap !== null && Math.abs(s.hudBottomGap - prev.hudBottomGap) > 0.6) an.hudGapChanges++;
        s.bands.forEach((b, bi) => { if (Math.abs(b.h - prev.bands[bi].h) > 0.6) an.ribbonHeightChanges++; });
        s.tracks.forEach((t, ti) => { if (Math.abs(t - prev.tracks[ti]) > 40) an.trackJumps++; });
      }
      prev = s;
    }
    // layout shift of a ribbon in document space: the spread of its top between the first and last frame, per band
    an.ribbonTopMovedPx = topsByBand.map((tops) => Math.round((Math.max(...tops) - Math.min(...tops)) * 10) / 10);
    an.maxRibbonTopMovedPx = Math.max(...an.ribbonTopMovedPx);
    // distinct "layout versions": number of times a ribbon's document top changed by >1.5px between consecutive frames
    let relayouts = 0; for (let k = 1; k < samples.length; k++) samples[k].bands.forEach((b, bi) => { if (Math.abs(b.top - samples[k - 1].bands[bi].top) > 1.5) relayouts++; });
    an.ribbonRelayouts = relayouts;
    await ctx.close(); await browser.close();
    const vids = fs.readdirSync(vdir).filter((f) => f.endsWith(".webm"));
    if (vids[0]) fs.renameSync(path.join(vdir, vids[0]), path.join(OUT, `home-scroll-${pname}-${label}.webm`));
    fs.rmSync(vdir, { recursive: true, force: true });
    results.push({ profile: pname, label, ...an });
  }
  fs.writeFileSync(path.join(OUT, `flicker-${label}.json`), JSON.stringify(results, null, 1));
  return results;
}

/* ───────── run ───────── */
const label = process.env.LABEL || "before";
if (WHAT === "matrix" || WHAT === "all") { console.log("matrix…"); const r = await matrix(); console.log("matrix done:", r.length); }
if (WHAT === "links" || WHAT === "all") { console.log("links…"); const r = await links(); console.log("links done:", r.rows.length); }
if (WHAT === "form" || WHAT === "all") { console.log("form…"); const r = await form(); console.log(JSON.stringify(r.map((x) => ({ p: x.profile, ...x.steps })), null, 1)); }
if (WHAT === "flicker" || WHAT === "all") { console.log("flicker…"); console.log(JSON.stringify(await flicker(label), null, 1)); }
