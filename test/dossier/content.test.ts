import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { SERVICES } from "@/constants";
import { CASES, SERVICE_PICKS, getRoles, getBanner, CAREER_STATS, SECTIONS, WRITING, METHOD_ROWS, CONTACT_TOPICS, DOSSIER_HERO, getCase } from "@/constants/dossier";
import { INDEPENDENT_ANALYSIS } from "@/constants/independent-analysis";
import { HERO_CONTENT, RESEARCH_NOTES } from "@/constants";

const pub = (p: string) => join(process.cwd(), "public", p);

describe("homepage case-file content", () => {
  it("has the seven cases in the order the page shows them, with unique slugs and numbers", () => {
    expect(CASES.map((c) => c.name)).toEqual([
      "Sumble",
      "Comparables.ai",
      "Drivetrain",
      "AI data centres",
      "CareerCRM",
      "Resume AI Builder",
      "Notch for Mac",
    ]);
    expect(new Set(CASES.map((c) => c.slug)).size).toBe(CASES.length);
    expect(new Set(CASES.map((c) => c.no)).size).toBe(CASES.length);
    expect(getCase("nope")).toBeUndefined();
  });

  it("gives every independent analysis a case, so its existing /work URL keeps working", () => {
    for (const p of INDEPENDENT_ANALYSIS) expect(getCase(p.slug), p.slug).toBeDefined();
  });

  it("only points at files that exist: screenshots, the portrait, every download", () => {
    const files = [
      DOSSIER_HERO.photo,
      ...CASES.flatMap((c) => c.images.map((i) => i.src)),
      ...CASES.flatMap((c) => c.links.filter((l) => l.download).map((l) => l.href)),
      ...WRITING.filter((w) => w.download).map((w) => w.href),
    ];
    for (const f of files) expect(existsSync(pub(f)), f).toBe(true);
  });

  it("skips blocks that have no real content instead of padding them", () => {
    for (const c of CASES) {
      expect(c.story.length, c.slug).toBeGreaterThan(0);
      expect(c.tools.length, c.slug).toBeGreaterThan(0);
      if (c.findings) expect(c.findings.length, c.slug).toBeGreaterThan(0);
    }
    // Notch has no screenshots and no write-up: a cover, not an invented image.
    expect(getCase("notch-for-mac")!.images).toEqual([]);
    expect(getCase("resume-ai-builder")!.findings).toBeUndefined();
  });

  it("shows real artefacts only: a PDF cover page or a real app screen, never a photo of a report page", () => {
    const allowed = new Set(["/dossier/sumble-3.webp", "/dossier/drivetrain-3.webp", "/dossier/datacentre-3.webp", "/dossier/resumeai-1.webp"]);
    const used = CASES.flatMap((c) => c.images.map((i) => i.src));
    for (const src of used) expect(allowed.has(src), src).toBe(true);
    // The PDF covers belong to cases that really have a PDF.
    for (const c of CASES) if (c.images.some((i) => /-3\.webp$/.test(i.src))) expect(c.links.some((l) => l.download), c.slug).toBe(true);
    // No orphaned image files left in public/dossier.
    const files = readdirSync(pub("dossier"));
    for (const f of files) expect(allowed.has("/dossier/" + f), f).toBe(true);
    // Every image has real alt text (a sentence), never empty.
    for (const c of CASES) for (const i of c.images) expect(i.alt.length, i.src).toBeGreaterThan(30);
    expect(getCase("careercrm")!.images).toEqual([]);
  });

  it("uses only the CV's own career numbers", () => {
    expect(CAREER_STATS.slice(0, 3)).toEqual(HERO_CONTENT.metrics.map((m) => ({ value: m.value, label: m.label })));
    expect(HERO_CONTENT.metrics.map((m) => m.value)).toEqual(["4+", "40+", "100+"]);
    expect(CAREER_STATS[3]).toEqual({ value: "3", label: "AI apps shipped end to end" });
  });

  describe("career timeline", () => {
    const before = new Date(2026, 11, 19, 12); // 19 Dec 2026, last day not reached
    const lastDay = new Date(2026, 11, 24, 18); // 24 Dec, evening: still the last day
    const after = new Date(2026, 11, 25, 0, 1); // 25 Dec: the day after
    const byOrg = (rs: ReturnType<typeof getRoles>, org: string) => rs.find((r) => r.org.startsWith(org))!;

    it("matches the CV today: ZIGRAM ended, Robin & Berry current, no placeholder yet", () => {
      const rs = getRoles(before);
      expect(byOrg(rs, "ZIGRAM").dates).toBe("Nov 2021 – Jan 2024");
      expect(byOrg(rs, "ZIGRAM").current).toBe(false);
      expect(byOrg(rs, "Robin & Berry").dates).toBe("Sep 2024 – Present");
      expect(rs.filter((r) => r.current)).toHaveLength(1);
      expect(rs.some((r) => r.placeholder)).toBe(false);
      expect(getBanner(rs)).toEqual({ index: rs.findIndex((r) => r.current), text: "Current role · Robin & Berry" });
      for (const r of rs) expect(r.bullets.length, r.org).toBeGreaterThanOrEqual(2);
    });

    it("is still current for the whole of the last day", () => {
      expect(byOrg(getRoles(lastDay), "Robin & Berry").current).toBe(true);
      expect(byOrg(getRoles(lastDay), "Robin & Berry").dates).toBe("Sep 2024 – Present");
    });

    it("after the last day reads Sep 2024 – Dec 2026, drops Current, and the banner stops naming Robin & Berry", () => {
      const rs = getRoles(after);
      expect(byOrg(rs, "Robin & Berry").dates).toBe("Sep 2024 – Dec 2026");
      expect(rs.some((r) => r.current)).toBe(false);
      const banner = getBanner(rs)!;
      expect(banner.text).not.toMatch(/Robin|Berry/);
      expect(banner.text).toBe("Next role · to be announced");
      expect(rs[banner.index].placeholder).toBe(true);
    });

    it("adds a placeholder for the next role without inventing a title, company or date", () => {
      const next = getRoles(after).find((r) => r.placeholder)!;
      expect(next).toMatchObject({ title: "Next role", org: "To be announced", dates: "Details to follow", bullets: [] });
      expect(getRoles(after)).toHaveLength(getRoles(before).length + 1);
    });

    it("never gives the banner to the independent AI work", () => {
      const rs = getRoles(after);
      expect(byOrg(rs, "Independent").current).toBe(false);
      expect(byOrg(rs, "Independent").dates).toBe("2026 – Present");
    });
  });

  it("lists published writing only: no 'Upcoming' notes", () => {
    const titles = WRITING.map((w) => w.title);
    for (const n of RESEARCH_NOTES) expect(titles).not.toContain(n.title);
    expect(WRITING).toHaveLength(INDEPENDENT_ANALYSIS.length + 1);
    expect(new Set(WRITING.map((w) => w.no)).size).toBe(WRITING.length);
  });

  it("builds the method table from the evidence map, one step per skill, sources de-duplicated", () => {
    expect(METHOD_ROWS).toHaveLength(6);
    for (const row of METHOD_ROWS) {
      expect(row.steps.length, row.key).toBeGreaterThan(0);
      expect(new Set(row.sources).size, row.key).toBe(row.sources.length);
    }
  });

  it("gives every method step a non-empty label, in every row", () => {
    for (const row of METHOD_ROWS) {
      for (const st of row.steps) expect(st.skill, `${row.key}: ${JSON.stringify(st).slice(0, 60)}`).not.toBe("");
    }
    const infra = METHOD_ROWS.find((r) => r.key === "researchInfrastructure")!;
    expect(infra.steps.map((s) => s.skill)).toContain("Public Records & Official Gazettes");
  });

  it("keeps every section accent inside the gold family", () => {
    const allowed = new Set(["gold", "amber", "bronze", "champagne"]);
    expect(SECTIONS).toHaveLength(7);
    for (const s of SECTIONS) expect(allowed.has(s.accent), s.id).toBe(true);
    const css = readFileSync(join(process.cwd(), "app/dossier.css"), "utf8");
    for (const a of allowed) expect(css).toContain(`[data-acc="${a}"]`);
  });

  it("hides inactive career cards fully (autoAlpha: opacity 0 and visibility hidden), not at partial opacity", () => {
    const src = readFileSync(join(process.cwd(), "components/dossier/DossierMotion.tsx"), "utf8");
    expect(src).toContain("gsap.set(cards, { autoAlpha: 0 })");
    expect(src).toMatch(/tl\.to\(cards\[i - 1\], \{[^}]*autoAlpha: 0/);
    expect(src).not.toMatch(/opacity: 0\.\d/); // no half-faded leftovers
  });

  it("keeps fixed UI out of the way: no separate corner counter beside back-to-top, pill hidden on small screens, padded footer", () => {
    const css = readFileSync(join(process.cwd(), "app/dossier.css"), "utf8");
    expect(css).not.toContain(".dsr-corner");
    expect(css).toMatch(/@media \(max-width: 640px\) \{ \.site \.dsr-hud \{ display: none; \} \}/);
    expect(css).toMatch(/\.site footer \{ padding-bottom: 4\.5rem; \}/);
    expect(css).toContain('.dsr-hud[data-hide="1"]');
    const hud = readFileSync(join(process.cwd(), "components/dossier/Hud.tsx"), "utf8");
    expect(hud).toContain('querySelector("footer")'); // steps aside over the footer
    expect(hud).not.toContain("dsr-corner");
  });

  it("keeps the ribbons from jittering on phones", () => {
    const css = readFileSync(join(process.cwd(), "app/dossier.css"), "utf8");
    const motion = readFileSync(join(process.cwd(), "components/dossier/DossierMotion.tsx"), "utf8");
    const engine = readFileSync(join(process.cwd(), "lib/motion-engine.ts"), "utf8");
    expect(engine).toContain("ScrollTrigger.config({ ignoreMobileResize: true })"); // address bar must not refresh scrubs
    expect(motion).toContain('mm.add("(hover: hover) and (pointer: fine)"'); // ribbon drift: mouse only
    expect(css).toMatch(/@media \(hover: hover\) and \(pointer: fine\) \{ \.site \.dsr-wipe-track \{ will-change: transform; \} \}/);
    expect(css).not.toMatch(/^\.site \.dsr-wipe-track \{[^}]*will-change/m); // never a permanent layer on the static ribbons
    // Touch: CSS marquee, transform only, reduced motion stays static, fixed rem height.
    expect(css).toMatch(/@media \(hover: none\) and \(pointer: coarse\) and \(prefers-reduced-motion: no-preference\) \{[^@]*animation: dsr-marquee 36s linear infinite/);
    expect(css).toContain("to { transform: translate3d(-50%, 0, 0); }");
    expect(css).toMatch(/\.site \.dsr-wipe \{[^}]*height: 4\.75rem/);
    const wipe = readFileSync(join(process.cwd(), "components/dossier/Wipe.tsx"), "utf8");
    expect(wipe).toContain('"aria-hidden": "true", "data-dup"'); // the loop copy is read once
    expect(css).not.toContain("backdrop-filter"); // no blur layer over scrolling content on iOS
    // Pinned stages use the small viewport height, so the iPad toolbar can't clip them.
    expect((css.match(/height: 100svh;/g) ?? []).length).toBeGreaterThanOrEqual(2);
  });

  it("pins only when JavaScript is on, so a no-JS visitor gets a plain stack", () => {
    const css = readFileSync(join(process.cwd(), "app/dossier.css"), "utf8");
    expect(css).toContain('html[data-js="1"] .site .dsr-tl-sticky {');
    expect(css).toContain('html[data-js="1"] .site .dsr-hero {');
    // No bare pinned rule outside the gate: the sticky stages are only ever declared under it.
    expect(css).not.toMatch(/\n  \.site \.dsr-(tl-sticky|hero) \{[^}]*position: sticky/);
    const home = readFileSync(join(process.cwd(), "app/(marketing)/page.tsx"), "utf8");
    expect(home).toContain('d.dataset.js="1"');
  });

  it("offers four services, each one of the site's existing SERVICES with its own wording", () => {
    expect(SERVICE_PICKS).toHaveLength(4);
    for (const p of SERVICE_PICKS) expect(SERVICES.some((s) => s.title === p.title && s.desc === p.desc), p.title).toBe(true);
    expect(SERVICE_PICKS.map((p) => p.no)).toEqual(["01", "02", "03", "04"]);
  });

  it("orders the sections Subject, Career, Method, Case files, Writing, Services, Contact, and the home page matches", () => {
    expect(SECTIONS.map((s) => s.id)).toEqual(["top", "career", "methods", "files", "writing", "services", "contact"]);
    const home = readFileSync(join(process.cwd(), "app/(marketing)/page.tsx"), "utf8");
    const order = [...home.matchAll(/<(Hero|Timeline|MethodTable|CaseGrid|Writing|Services|ContactDossier) \/>/g)].map((m) => m[1]);
    expect(order).toEqual(["Hero", "Timeline", "MethodTable", "CaseGrid", "Writing", "Services", "ContactDossier"]);
    // Each banner announces the section that follows it.
    expect([...home.matchAll(/<Wipe to=\{(\d)\} \/>/g)].map((m) => Number(m[1]))).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("leaves exactly one h1 on a case page: the report below it uses h2", () => {
    const piece = readFileSync(join(process.cwd(), "components/work/PieceView.tsx"), "utf8");
    expect(piece).not.toContain("<h1");
    const page = readFileSync(join(process.cwd(), "components/dossier/CaseFilePage.tsx"), "utf8");
    expect(page.match(/<h1/g)).toHaveLength(1);
  });

  it("offers exactly the three contact topics", () => {
    expect([...CONTACT_TOPICS]).toEqual(["Hire me", "Freelance research", "Just talk"]);
  });

  it("puts every case page in the sitemap", () => {
    const xml = readFileSync(pub("sitemap.xml"), "utf8");
    for (const c of CASES) expect(xml, c.slug).toContain(`/work/${c.slug}</loc>`);
  });

  it("animates with the site's one easing and never a layout property in a transition", () => {
    const css = readFileSync(join(process.cwd(), "app/dossier.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).not.toMatch(/cubic-bezier\(/); // only var(--ease-calm), defined once in globals.css
    const transitions = css.match(/transition:[^;]+;/g) ?? [];
    for (const t of transitions.filter((x) => !/transition:\s*none/.test(x))) {
      expect(t, t).toMatch(/opacity|transform/);
      expect(t, t).not.toMatch(/\b(width|height|top|left|right|bottom|margin|padding)\b/);
    }
  });
});
