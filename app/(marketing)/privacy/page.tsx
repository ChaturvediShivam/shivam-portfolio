import type { Metadata } from "next";
import { SITE_CONFIG } from "@/constants";
import { PRIVACY_SECTIONS } from "@/constants/privacy";

/**
 * Privacy note. Plain description of what the site collects and where it goes.
 * Keep it factual and in step with the code: if a form, a provider or a stored
 * field changes, change this page in the same commit.
 */

const PAGE_URL = `${SITE_CONFIG.url}/privacy`;
const TITLE = "Privacy";
const DESCRIPTION = "What this site collects, where it is stored, and which services handle it.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
};

const CONTAINER = "max-w-3xl mx-auto px-6";
const H2 = "font-display text-2xl font-medium tracking-[-0.02em] text-ink";
const P = "mt-3 text-base leading-relaxed text-muted";

export default function PrivacyPage() {
  return (
    <main>
      <section className="py-24 md:py-32 bg-surface">
        <div className={CONTAINER}>
          <h1 className="font-display text-4xl md:text-5xl font-medium tracking-[-0.03em] text-ink">Privacy</h1>
          <p className={P}>
            This page describes what {SITE_CONFIG.name}&rsquo;s site collects and where it goes. It describes how the site
            works today; it is not a contract. Last updated 13 December 2026.
          </p>
          {PRIVACY_SECTIONS.map((section) => (
            <div key={section.title} className="mt-12">
              <h2 className={H2}>{section.title}</h2>
              {section.body.map((text) => (
                <p key={text} className={P}>
                  {text}
                </p>
              ))}
              {section.link && (
                <p className={P}>
                  <a
                    href={section.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-gold transition-colors duration-200 ease-calm"
                  >
                    {section.link.label}
                  </a>
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
