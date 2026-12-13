/**
 * Independent analysis — four unsolicited checks of real products and public
 * data, done on my own time. One entry per /work/[slug] page; the homepage
 * section renders the same array, in this order.
 *
 * Every figure below was transcribed from the rendered PDFs (not the text
 * layer, which drops en dashes, "+" and "~"). Do not add numbers that are not
 * in the source piece. Inline **bold** is the only markup in strings.
 *
 * `pdf` is deliberately unset until a PDF has been reviewed and committed to
 * /public: the page and the homepage card only show a download link when it
 * is set, so no broken link can ship.
 */

export const ANALYSIS_EMAIL = "hello@shivamchaturvedi.com";

export type Link = { label: string; url?: string };

export type Block =
  | { t: "p"; text: string; pdfNote?: string }
  | { t: "h3"; text: string }
  | { t: "ol"; items: string[] }
  | { t: "ul"; items: string[] }
  | {
      t: "table";
      title?: string;
      head: string[];
      rows: string[][];
      /** Spanning last row, e.g. a totals line. */
      foot?: string;
      note?: string;
      pdfNote?: string;
    }
  | { t: "bars"; title: string; caption: string; captionLinks: Link[] }
  | { t: "findings" };

export type Finding = {
  n: string;
  severity: "HIGH" | "MEDIUM";
  /** Short line used in the severity table. */
  summary: string;
  /** Profile the finding was observed on. */
  profile: string;
  /** Heading of the expanded finding. */
  title: string;
  rows: { label: string; text: string }[];
  /** Visual comparison of the two codes that disagree. */
  mismatch?: {
    from: { label: string; code: string; desc: string };
    to: { label: string; code: string; desc: string };
  };
  evidence: string;
};

export type Piece = {
  slug: string;
  vendor: string;
  eyebrow: string;
  title: string;
  /** One line, used under the title and on the homepage card. */
  standfirst: string;
  /** Hide the standfirst under the title on the page itself (it repeats the title). */
  hideStandfirst?: boolean;
  date: string;
  dateISO: string;
  byline: string;
  affiliation: string;
  scope?: { label: string; text: string }[];
  blocks: Block[];
  findings?: Finding[];
  sourcesTitle?: string;
  sources?: Link[];
  /** Plain-text note rendered after the sources list. */
  sourcesNote?: string;
  limitations?: string;
  closing?: string;
  /** Served from /public once reviewed; unset = no download link. */
  pdf?: string;
  pdfExhibits?: string;
};

export const INDEPENDENT_ANALYSIS_INTRO =
  "These are unsolicited checks of real products and public data, done on my own time.";

export const INDEPENDENT_ANALYSIS: Piece[] = [
  // 1 ── Comparables.ai ────────────────────────────────────────────────────
  {
    slug: "comparables-india-data-spot-check",
    vendor: "Comparables.ai",
    eyebrow: "Data spot-check · Comparables.ai · India coverage",
    title: "Indian registry data is passing through unchecked",
    standfirst: `Three findings from one Coimbatore company group (Janatics), each traced to a likely cause and a suggested fix.`,
    date: "19 Nov 2026",
    dateISO: "2026-11-19",
    byline: "Prepared by **Shivam Chaturvedi**, research analyst (market & competitive intelligence)",
    affiliation: "Independent spot-check; not affiliated with Comparables.ai or Janatics.",
    scope: [
      {
        label: "What I checked",
        text: `Company Lookup profiles (Overview, Industry tabs) for the Janatics group on a free account. Free-tier locked fields were not assessed.`,
      },
      {
        label: "Checked against",
        text: `janatics.com (About Us timeline), Janatics company profile (Jun 2025), CIN numbers shown in the Comparables.ai profiles, UN ISIC Rev.4 / India NIC-2008 definitions.`,
      },
      {
        label: "Limits",
        text: `One company group, chosen because I know the Indian pneumatics market. Not a statistical sample. Causes are my best inference from what is visible.`,
      },
    ],
    findings: [
      {
        n: "01",
        severity: "HIGH",
        summary: `Group's sales/marketing entity is described and benchmarked as a photocopying business`,
        profile: "Janatics Global Solutions Pvt Ltd",
        title: "A marketing entity coded as a photocopy shop",
        rows: [
          {
            label: "Condition",
            text: `Janatics Global Solutions Pvt Ltd has the business description "Photocopying", codes NAICS 323111 / SIC 7334 / NACE 8219, and benchmarks from that class. It is also listed as a Global Ultimate Owner, separate from Janatics India.`,
          },
          {
            label: "Criteria",
            text: `Janatics' own company profile names it as the group's marketing entity ("Marketed by: Janatics Global Solutions"). Its CIN U82990TZ2023PTC028094 carries NIC-2008 code 82990, "other business support service activities n.e.c.", not photocopying.`,
          },
          {
            label: "Likely cause",
            text: `The registry code 8299 appears to have been mapped to the neighbouring class 8219, and the description was then generated from that code instead of from company sources.`,
          },
          {
            label: "Consequence",
            text: `A buyer looking at the group sees one pneumatics maker and one unrelated photocopy business. The sales arm's peer benchmarks are meaningless, and it will not surface in any industrial search.`,
          },
          {
            label: "Suggested fix",
            text: `Check the mapped code against the code embedded in the CIN. When the source code is a residual "n.e.c." class, take the description from the company's website. Flag entities that share a name stem, city and promoters as a possible group.`,
          },
        ],
        mismatch: {
          from: {
            label: "Code in the CIN",
            code: "NIC 82990",
            desc: "other business support service activities n.e.c.",
          },
          to: {
            label: "Code on the profile",
            code: "NACE 8219",
            desc: "“Photocopying”",
          },
        },
        evidence: "Exhibits A, B, F, G",
      },
      {
        n: "02",
        severity: "HIGH",
        summary: `Pneumatics maker sits in NACE 2814 (taps & valves) instead of 28.12 (fluid power); benchmarks use that peer set`,
        profile: "Janatics India Pvt Ltd",
        title: "Fluid power maker benchmarked against taps and valves",
        rows: [
          {
            label: "Condition",
            text: `Janatics India is coded NAICS 332912 (fluid power valves), SIC 34929904 (hose couplings) and NACE 2814 (other taps and valves). The AI industry text mentions "simple taps for household use". Its benchmark medians (EBITDA 9.2–10.3%, 2021–24) come from the 2814 class.`,
          },
          {
            label: "Criteria",
            text: `ISIC Rev.4 2812 (mirrored by NACE 28.12 and NIC-2008 2812) explicitly includes pneumatic cylinders, pneumatic valves, hose and fittings, and air preparation equipment, and excludes valves for non-fluid-power use. These are the products in Comparables.ai's own description of Janatics.`,
          },
          {
            label: "Likely cause",
            text: `The cross-walk to NACE landed on the general valves class. The NAICS code already says "fluid power", so the codes disagree with each other.`,
          },
          {
            label: "Consequence",
            text: `The valuation reference uses the wrong peer set, and a "fluid power equipment" screen misses a large Indian player.`,
          },
          {
            label: "Suggested fix",
            text: `Run an automatic consistency check between the NAICS and NACE codes, and send disagreements for review.`,
          },
        ],
        mismatch: {
          from: {
            label: "Code on the profile",
            code: "NACE 2814",
            desc: "other taps and valves",
          },
          to: {
            label: "Correct class",
            code: "NACE 28.12",
            desc: "fluid power equipment",
          },
        },
        evidence: "Exhibit C",
      },
      {
        n: "03",
        severity: "MEDIUM",
        summary: `"Founding year" shows the 1991 incorporation date; the business dates from 1977`,
        profile: "Janatics India Pvt Ltd",
        title: "Founding year is really the incorporation date",
        rows: [
          { label: "Condition", text: `The founding year is shown as 1991-08-28.` },
          {
            label: "Criteria",
            text: `Janatics was established in 1977 and "converted into a Private Limited company" in 1991 (janatics.com/about_us).`,
          },
          {
            label: "Consequence",
            text: `The company appears 14 years younger than it is. Many Indian firms started as partnerships and incorporated later, so age-based screens (for example, mature family-owned succession targets) understate them.`,
          },
          {
            label: "Suggested fix",
            text: `Show two fields: "Incorporated" (from the registry) and "Operating since" (from the web or filings).`,
          },
        ],
        evidence: "Exhibits D, E",
      },
    ],
    blocks: [
      { t: "findings" },
      {
        t: "h3",
        text: "Also noted (lower confidence, worth a look)",
      },
      {
        t: "ul",
        items: [
          `Janatics India's description lists only pneumatics. The company also sells robotics, electric actuators, hydraulics, vacuum and didactic systems, so segment searches will miss it.`,
          `Janatics USA Inc. is coded as a holding company NAICS 551112, while its own LinkedIn page describes selling Janatics air cylinders. It could be legally correct, but it is worth confirming.`,
          `A "Janatics" lookup returns several near-identical names (for example, "Janatics Pneumatic Limited" three times). I could not tell on the free tier whether these are duplicates or separate dealers.`,
          `Sister companies held directly by a promoter family may correctly have no corporate parent. Even so, a "related by promoters" link would help M&A users see the whole group.`,
        ],
      },
    ],
    closing: `I do this kind of source-checking daily in market and competitive intelligence work, and I build AI tools around research workflows.`,
  },

  // 2 ── Drivetrain ────────────────────────────────────────────────────────
  {
    slug: "drivetrain-ai-search-memo",
    vendor: "Drivetrain",
    eyebrow: "Memo · AI search · FP&A",
    title: "How AI search engines describe Drivetrain in mid-market FP&A queries",
    standfirst: `How Google AI Mode, ChatGPT and Perplexity describe Drivetrain in mid-market FP&A queries.`,
    hideStandfirst: true,
    date: "20 November 2026",
    dateISO: "2026-11-20",
    byline: "From **Shivam Chaturvedi**, research analyst (market and competitive intelligence) · To Drivetrain Product Marketing",
    affiliation: "Independent analysis, not affiliated with any vendor named",
    blocks: [
      { t: "h3", text: "Summary" },
      {
        t: "p",
        text: `I ran three buyer-style questions through Google AI Mode, ChatGPT and Perplexity and checked each answer against Drivetrain's website, its G2 page and the sources the engines cited. When the buyer names Drivetrain, all three engines recommend it. When the buyer asks a general category question or looks for Pigment alternatives, Drivetrain makes the top three in only 3 of 6 answers, and those answers draw mostly on competitors' and third-party pages. The engines also describe Drivetrain as a tool for startups, and they repeat cost and integration figures that Drivetrain itself has not published.`,
      },
      { t: "h3", text: "Scope and method" },
      { t: "p", text: `I asked each engine the same three questions on 20 November 2026:` },
      {
        t: "ol",
        items: [
          `"What is the best FP&A software for a mid-market SaaS company?" (unbranded)`,
          `"What are the best alternatives to Pigment?" (unbranded)`,
          `"Drivetrain vs Abacum – which is better?" (branded)`,
        ],
      },
      {
        t: "p",
        text: `For each answer I recorded whether Drivetrain appeared, its position in the main list or table, how it was described, and which sources were cited.`,
        pdfNote: ` Screenshots are in the appendix.`,
      },
      {
        t: "table",
        title: "Exhibit 1. Drivetrain's position, by question and engine",
        head: ["Question", "Google AI Mode", "ChatGPT", "Perplexity"],
        rows: [
          [
            `1. Best FP&A for mid-market SaaS`,
            `1st`,
            `5th of 6; not among its top three (Pigment, Planful, Abacum)`,
            `Not in the "best fit by profile" table`,
          ],
          [
            `2. Alternatives to Pigment`,
            `2nd (Abacum 1st)`,
            `3rd (Abacum, Planful ahead)`,
            `6th (Abacum, Aleph, Planful, Vena, Cube ahead)`,
          ],
          [`3. Drivetrain vs Abacum`, `Drivetrain preferred`, `Drivetrain preferred`, `Drivetrain preferred`],
        ],
        foot: `**Top-three placements** Unbranded questions: 3 of 6 · Branded question: 3 of 3`,
        note: `Source: answers from each engine, captured 20 Nov 2026.`,
        pdfNote: ` Screenshots: Appendix A–G.`,
      },
      { t: "h3", text: "Findings" },
      { t: "h3", text: "1. Drivetrain loses visibility once the buyer stops naming it" },
      {
        t: "p",
        text: `Google ranks Drivetrain first on the category question. ChatGPT lists it fifth of six and leaves it out of its top three, and Perplexity's best-fit table does not include it. On "alternatives to Pigment", Abacum comes first on all three engines, with Drivetrain second on Google, third on ChatGPT and sixth on Perplexity. A buyer who starts with a general question on ChatGPT or Perplexity could finish a shortlist without seeing Drivetrain.`,
      },
      { t: "h3", text: "2. The unbranded answers are built from other vendors' content" },
      {
        t: "p",
        text: `Perplexity cites getaleph.com (Aleph) on most rows of its category and alternatives answers. Google's sources for the Pigment question include Planful's own page, "Pigment Alternative: Planful vs. Pigment". Drivetrain has an article on the same topic, "Pigment competitors and alternatives in 2026", but none of the engines cited it in these runs. Its byline is dated 1 November 2024 while the title says 2026. On the branded question the pattern reverses: Google and Perplexity cite drivetrain.ai, and all three engines prefer Drivetrain.`,
      },
      { t: "h3", text: "3. The engines place Drivetrain below the segment it sells to" },
      {
        t: "p",
        text: `On its G2 page Drivetrain says that "mid-market and enterprise finance teams choose Drivetrain". ChatGPT files it under "technology startups and SaaS" and Perplexity under "fast-growing companies running rolling forecasts". In the head-to-head answer, Perplexity recommends Abacum for "a more enterprise-grade implementation". If buyers read Drivetrain as a startup tool, larger mid-market teams may screen it out early.`,
      },
      { t: "h3", text: "4. Several figures about Drivetrain are wrong or come from third parties" },
      {
        t: "p",
        text: `Exhibit 2 lists the factual claims I could check. The cost figure is the most consequential. Drivetrain does not publish list pricing, so the number buyers see comes from an outside estimate.`,
      },
      {
        t: "table",
        title: "Exhibit 2. Claims about Drivetrain in AI answers, checked against available evidence",
        head: ["Claim in answer", "Engine", "Evidence", "Assessment"],
        rows: [
          [
            `Year-one cost "~$100K–$250K all-in"`,
            `Google`,
            `G2 lists pricing as "available upon request". The same range appears in a Jun 2026 estimate by eightx.co, a fractional-CFO firm, which labels it a third-party estimate. Google's sources for this answer also included a Drivetrain pricing page from Metapraxis, an FP&A vendor.`,
            `Unverified third-party estimate`,
          ],
          [`"200+ integrations"`, `Perplexity`, `drivetrain.ai/integrations states "800+ native integrations".`, `Incorrect`],
          [`G2 rating 4.7/5`, `Google`, `G2 shows 4.8/5 from 153 reviews.`, `Incorrect`],
          [
            `Go-live in 4–6 weeks`,
            `Google, Perplexity`,
            `G2 reviewers report an average time to implement of 3 months.`,
            `Differs from reviewer data`,
          ],
        ],
        note: `Accessed 20 Nov 2026.`,
      },
      { t: "h3", text: "Recommendations" },
      {
        t: "ul",
        items: [
          `**Fix the facts.** Publish one public page with the integration count, typical implementation time, certifications and G2 rating, and a page explaining how pricing is set and what drives cost. This gives engines a first-party source to quote. Update the Pigment alternatives article and correct its date.`,
          `**Build for unbranded questions.** Create pages that answer the category and alternatives questions directly (mid-market SaaS FP&A; alternatives to Pigment, Anaplan and Adaptive), with enterprise proof such as multi-entity customer stories and the SOC 1, SOC 2 and ISO 27001 controls.`,
          `**Influence the sources.** Check how Drivetrain is listed on the third-party pages cited in these answers (TrueRev, CFO Shortlist, Stratrix and the "10 Best FP&A Software Platforms in 2026" ranking) and keep the G2 profile current.`,
          `**Measure monthly.** Track a fixed set of 15–20 buyer questions across the three engines and report the top-three rate separately for branded and unbranded questions.`,
        ],
      },
    ],
    sourcesTitle: "Sources",
    sources: [
      { label: "drivetrain.ai/integrations", url: "https://drivetrain.ai/integrations" },
      { label: "g2.com/products/drivetrain-drivetrain (reviews, pricing)", url: "https://www.g2.com/products/drivetrain-drivetrain" },
      {
        label: "eightx.co/blog/compare/how-much-does-drivetrain-cost",
        url: "https://eightx.co/blog/compare/how-much-does-drivetrain-cost",
      },
      { label: "G2 listing for Metapraxis" },
    ],
    limitations: `This is one run per engine on a single day, in logged-in sessions, with the questions asked in sequence. AI answers change by user, session and date, so the results show a pattern to test, not a measured benchmark. Positions are counted from the order of each answer's main list or table.`,
    pdf: "/Drivetrain_AI_Search_Memo_Shivam_Chaturvedi.pdf",
  },

  // 3 ── Sumble ────────────────────────────────────────────────────────────
  {
    slug: "sumble-india-data-quality-audit",
    vendor: "Sumble",
    eyebrow: "Product teardown · Sumble · India coverage",
    title: "Sumble: India Coverage Data-Quality Audit",
    standfirst: `An independent, one-hour product teardown, done from a research analyst's point of view.`,
    date: "October 2026",
    dateISO: "2026-10",
    byline: "By **Shivam Chaturvedi** · Plan tested: Free",
    affiliation: "Independent analysis; not affiliated with Sumble.",
    blocks: [
      { t: "h3", text: "Scope and method" },
      {
        t: "p",
        text: `I tested Sumble's organization, team, technology and job-post views on companies whose public data I could check independently. These included Bajaj Finserv, Charles Schwab India, Tata Trusts and Bristlecone, with Walmart and Amazon as global reference points. I cross-checked Sumble's figures against company LinkedIn pages, careers pages and other public sources.`,
      },
      { t: "h3", text: "Key findings" },
      { t: "h3", text: "1. Mass job postings inflate hiring signals" },
      {
        t: "p",
        text: `**Observation:** Bajaj Finserv's Collections, Credit and Off Rolls teams each show about 420 "tech jobs", all tagged "Microsoft Excel" (419). The pattern suggests that one field-sales JD is reposted city by city, which is common among large Indian lenders.`,
      },
      {
        t: "p",
        text: `**Why it matters:** A sales rep would read this as heavy tech hiring and prioritize the account for the wrong reason.`,
      },
      {
        t: "p",
        text: `**Suggested fix:** Deduplicate near-identical JDs across locations, and stop counting a generic "MS Excel" mention as a technology signal.`,
      },
      { t: "h3", text: "2. Headcount reflects visible profiles, and GCCs are not linked to their parents" },
      {
        t: "p",
        text: `**Observation:** Charles Schwab India shows 97 employees, while its own LinkedIn page states 501 to 1,000 (with about 110 linked profiles). The headcount appears to count visible profiles rather than company size. The same gap shows up for Walmart and Amazon against their reported global headcounts. Charles Schwab India is also not linked to Charles Schwab as a parent, while Bajaj Finserv does show its group link. Its "Founded 1973" date is inherited from the source page and is the parent company's founding year.`,
      },
      {
        t: "p",
        text: `**Why it matters:** India has more than 1,700 Global Capability Centres (GCCs). For most of them, the buying decision sits with the overseas parent, so an unlinked, under-counted GCC sends reps to the wrong place.`,
      },
      {
        t: "p",
        text: `**Suggested fix:** Label the number "profiles found", show the self-reported size next to it, and link GCC entities to their parent organizations.`,
      },
      { t: "h3", text: "3. Hierarchy and classification gaps" },
      {
        t: "ul",
        items: [
          `**Tata Trusts** (a philanthropic trust) shows 856,299 employees. When I expanded it, this turned out to be the sum of Tata Group plus IHCL, Tata Elxsi, Tata Capital and Tata Power, all listed as direct children. Those companies sit under Tata Sons / Tata Group, so the hierarchy is flattened and the top-level total may be double-counted.`,
          `**Bristlecone** (supply-chain consulting) is classified under Finance and Insurance.`,
          `For Bajaj Finserv, the largest team bucket is **"Other (Team not mentioned)"**, with 7,164 jobs.`,
          `Several column pairs show identical values in every row (**Employees / People**, **Matched / Job function**), so it is unclear which one a user should trust.`,
        ],
      },
      {
        t: "p",
        text: `**Suggested fix:** Model ownership chains (trust → holding company → operating company) explicitly, add an industry-classification QA pass for large entities, and merge or relabel the duplicate columns.`,
      },
      { t: "h3", text: "Takeaway" },
      {
        t: "p",
        text: `Sumble's team and technology views are useful. Its India coverage has systematic gaps in deduplication, entity resolution and parent linking. These issues are fixable, and they matter most in exactly the markets where the source data is messiest. Catching this kind of problem, then proposing a practical fix, is the work I do every day as a research analyst.`,
      },
    ],
    limitations: `Observations reflect the product as tested in October 2026 on the free plan. Screenshots are available on request.`,
    pdf: "/Sumble_India_Data_Audit_Shivam_Chaturvedi.pdf",
  },

  // 4 ── India AI data-centre insight ──────────────────────────────────────
  {
    slug: "india-ai-data-centre-insight",
    vendor: "Public data",
    eyebrow: "Data insight · India · AI compute",
    title: "One city's announced AI data-centre pipeline roughly matches India's entire installed capacity",
    standfirst: `Hyderabad has about 1.55 GW of announced campus capacity from four sponsors. India's total installed capacity was 1.57 GW in August 2026.`,
    date: "November 2026",
    dateISO: "2026-11",
    byline: "**Shivam Chaturvedi**",
    affiliation: "Independent analysis from public sources",
    blocks: [
      {
        t: "p",
        text: `India's installed data-centre capacity reached 1.57 GW as of August 2026, up from about 375 MW in 2020, according to government figures. In Hyderabad alone, four sponsors have announced about 1.55 GW of campus capacity: TCS HyperVault, Tillman Global, Blackstone and Ursa Clusters. Microsoft's Hyderabad cloud region is not included, because its capacity has not been disclosed.`,
      },
      {
        t: "bars",
        title: "Figure 1. Installed capacity in India vs announced capacity in Hyderabad (MW)",
        caption: `Hyderabad figures are full build-out capacity, not energised capacity. Sources: {0} / {1} for installed capacity; company and trade announcements for Hyderabad.`,
        captionLinks: [
          { label: "PIB", url: "https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=159969&ModuleId=3&reg=3&lang=1" },
          {
            label: "DD News (14 Sep 2026)",
            url: "https://ddnews.gov.in/en/indias-data-centre-capacity-surges-to-1-57-gw-set-to-reach-8-gw-by-2030/",
          },
        ],
      },
      {
        t: "p",
        text: `By facility count, Hyderabad is already India's third-largest market, with 38 listed data centres against 116 in Mumbai and Navi Mumbai combined. If the pipeline is built, it would turn a mid-sized market into the country's largest by capacity. For scale, the government projects national capacity of nearly 8 GW by 2030, so Hyderabad's announced pipeline alone equals about a fifth of that projection.`,
      },
      { t: "h3", text: "Announcements are running ahead of construction" },
      {
        t: "p",
        text: `I don't read this as Hyderabad doubling India's capacity. None of the four projects gives phase dates, and the largest, TCS at up to 1 GW, will be built in phases. The useful question is how much of the pipeline has a grid connection and a power purchase agreement behind it.`,
      },
      { t: "h3", text: "The largest commitments don't disclose capacity at all" },
      {
        t: "p",
        text: `When I put the national picture into one table, the projects that disclose MW turned out to be the smaller ones. The three biggest headline numbers are in dollars only, and two of them cover far more than data centres.`,
      },
      {
        t: "table",
        head: ["Commitment", "Headline figure", "MW disclosed?", "Data-centre-only?"],
        rows: [
          [`Amazon (incl. AWS), by 2030`, `>$35B`, `No`, `No, includes retail`],
          [`Microsoft, CY2026–29`, `$17.5B`, `No`, `No, all India spend`],
          [`Google AI hub, Visakhapatnam, 2026–30`, `~$15B`, `No, "gigawatt-scale"`, `Mostly; also energy and connectivity`],
          [`Reliance, Jamnagar`, `Not disclosed`, `No, "gigawatt-scale"`, `n/a`],
          [`TCS HyperVault, Hyderabad`, `Up to ₹70,000 cr`, `Yes, up to 1 GW`, `Yes`],
          [`Tillman / Blackstone / Ursa, Hyderabad`, `₹15,000 / 4,500 / 5,000 cr`, `Yes, 300 / 150 / 100 MW`, `Yes`],
        ],
        note: `I have not summed the dollar column: Amazon's and Microsoft's figures are not data-centre-only. The government's sector figure (about $70B underway and $90B announced) is a better national anchor.`,
      },
      { t: "h3", text: "What this means for compute estimates" },
      {
        t: "p",
        text: `To turn megawatts into chips, I assumed a current rack-scale system draws about 120–130 kW per 72 GPUs (~1.8 kW each including CPUs and networking) and a PUE of around 1.3. On that basis, a fully built 1 GW campus would hold roughly 400,000–450,000 GPUs. By comparison, the government's IndiaAI programme had about 38,000 GPUs onboarded in February 2026, with 20,000 more planned. I'd treat the per-GPU figure as the weakest link in this estimate: it moves a lot with chip generation, with how much of a campus actually goes to AI rather than conventional cloud, and with cooling efficiency in Indian conditions.`,
      },
      { t: "h3", text: "My read: the gap will narrow, because power is being planned alongside" },
      {
        t: "p",
        text: `I don't think most of this pipeline is hype. The energy side is moving alongside the investment side: the government expects data-centre power demand could reach 17 GW by 2031–32, and is backing it with green energy open-access rules, the Green Energy Corridor scheme and the SHANTI Act, which opens the door to nuclear power, including small modular reactors, for AI and data-centre loads. When capital and power planning move together, announcements tend to turn into capacity, even if more slowly than headlines suggest. So I'd expect the gap between announced and energised capacity to narrow over the next few years; the most useful thing to measure is how fast.`,
      },
      { t: "h3", text: "What I'd check next" },
      {
        t: "p",
        text: `For Vizag and Jamnagar, the only honest way to get MW ranges is through indirect evidence: state land allotments, power purchase agreements, substation and transmission approvals, and any disclosed GPU orders. I would track each project through four statuses (announced, approved, under construction, energised), with a dated source for every change, rather than relying on a single headline capacity number.`,
      },
    ],
    sourcesTitle: "Sources",
    sources: [
      {
        label: "Google India Blog, Oct 2025",
        url: "https://blog.google/intl/en-in/company-news/our-first-ai-hub-in-india-powered-by-a-15-billion-investment/",
      },
      {
        label: "Microsoft Source Asia, 9 Dec 2025",
        url: "https://news.microsoft.com/source/asia/2025/12/09/microsoft-invests-us17-5-billion-in-india-to-drive-ai-diffusion-at-population-scale/",
      },
      {
        label: "Storyboard18, Amazon $35B",
        url: "https://www.storyboard18.com/digital/amazon-to-invest-over-35-billion-in-indias-cloud-ai-infrastructure-by-2030-85652.htm",
      },
      {
        label: "CRN Asia, TCS HyperVault, Sep 2026",
        url: "https://www.crnasia.com/india/news/2026/tcs-hypervault-makes-70-000-crore-ai-infrastructure-play-with-1-gw-hyderabad-campus",
      },
      {
        label: "DatacenterDynamics, Reliance and Hyderabad projects",
        url: "https://datacenterdynamics.com/en/news/ambani-claims-to-be-building-worlds-largest-data-center-in-gujarat-india",
      },
      {
        label: "TechCrunch, 29 Aug 2025",
        url: "https://techcrunch.com/2025/08/29/billionaire-ambani-taps-google-meta-to-build-indias-ai-backbone",
      },
      { label: "PIB, IndiaAI Mission, Feb 2026", url: "https://pib.gov.in/PressReleasePage.aspx?PRID=2229397" },
      {
        label: `PIB Research, "Data Centres in India: Infrastructure for the Digital Age", 14 Sep 2026 (installed 1.57 GW as of Aug 2026; ~8 GW projected by 2030; ~$70B underway, $90B announced; CEA demand outlook of 17 GW by 2031–32; SHANTI Act)`,
        url: "https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=159969&ModuleId=3&reg=3&lang=1",
      },
      {
        label: "DD News, 14 Sep 2026 (installed 1.57 GW as of Aug 2026)",
        url: "https://ddnews.gov.in/en/indias-data-centre-capacity-surges-to-1-57-gw-set-to-reach-8-gw-by-2030/",
      },
      { label: "Data Center Map, India facility counts (accessed Nov 2026)", url: "https://www.datacentermap.com/india/" },
    ],
    sourcesNote: `Hyderabad sponsor figures (Tillman, Blackstone, Ursa) come from a single trade source and should be confirmed with state filings.`,
    pdf: "/India_AI_Data_Centre_Insight_Shivam_Chaturvedi.pdf",
  },
];

export function getPiece(slug: string): Piece | undefined {
  return INDEPENDENT_ANALYSIS.find((p) => p.slug === slug);
}
