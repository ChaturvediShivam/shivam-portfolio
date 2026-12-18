import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CASES, ROLES, CAREER_STATS, SECTIONS, WRITING, METHOD_ROWS, CONTACT_TOPICS, DOSSIER_HERO, getCase } from "@/constants/dossier";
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

  it("uses only the CV's own career numbers", () => {
    expect(CAREER_STATS.slice(0, 3)).toEqual(HERO_CONTENT.metrics.map((m) => ({ value: m.value, label: m.label })));
    expect(HERO_CONTENT.metrics.map((m) => m.value)).toEqual(["4+", "40+", "100+"]);
    expect(CAREER_STATS[3]).toEqual({ value: "3", label: "AI apps shipped end to end" });
  });

  it("lists the two jobs from the CV with the right dates, and exactly one is current", () => {
    const byOrg = Object.fromEntries(ROLES.map((r) => [r.org, r]));
    expect(byOrg["ZIGRAM"].dates).toBe("Nov 2021 – Jan 2024");
    expect(byOrg["Robin & Berry (formerly Jasper Colin Research)"].dates).toBe("Sep 2024 – Present");
    expect(ROLES.filter((r) => r.current)).toHaveLength(1);
    for (const r of ROLES) expect(r.bullets.length, r.org).toBeGreaterThanOrEqual(2);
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
    expect(SECTIONS).toHaveLength(6);
    for (const s of SECTIONS) expect(allowed.has(s.accent), s.id).toBe(true);
    const css = readFileSync(join(process.cwd(), "app/dossier.css"), "utf8");
    for (const a of allowed) expect(css).toContain(`[data-acc="${a}"]`);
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
