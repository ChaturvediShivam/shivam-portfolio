/**
 * Copy for /privacy. Lives in constants/ with the rest of the site's content, and
 * names the services that handle visitor data, including the AI provider, which
 * the vendor-neutrality guard (test/ai/neutrality.test.ts) keeps out of app/.
 * Keep it in step with the code: change a form, provider or stored field and
 * change this in the same commit.
 */

const CLOUDFLARE_PRIVACY = "https://www.cloudflare.com/privacypolicy/";

export const PRIVACY_SECTIONS: { title: string; body: string[]; link?: { href: string; label: string } }[] = [
  {
    title: "Contact form",
    body: [
      "If you use the contact form, I receive your name, email address, organization (optional) and message. They are stored in a Supabase database and emailed to me through Resend.",
      "The first time an address writes, Resend also sends an automatic acknowledgement to it. Kept until I delete it; ask through the contact form and I'll remove it.",
    ],
  },
  {
    title: "Spam protection",
    body: [
      "Cloudflare Turnstile processes your IP address and browser signals to block spam.",
      "To limit repeat submissions, the site also stores a salted, one-way hash of your IP address (not the address itself) for about an hour.",
    ],
    link: { href: CLOUDFLARE_PRIVACY, label: "Cloudflare's privacy policy" },
  },
  {
    title: "Resume demo",
    body: [
      "On the demo page, a PDF or document is read in your browser. The extracted text of your resume and the job description are sent to the server to calculate the score. They are not saved in this site's database.",
      "The AI review is on, so that text is also sent to Anthropic to write the review, under Anthropic's own terms. The demo keeps a salted hash of your IP address for about an hour to enforce a limit of three analyses per hour, and a count of tokens used per day.",
    ],
  },
  {
    title: "Validate Before You Build",
    body: [
      "If you buy through Gumroad or submit the Tally idea form, I store the order details (email, name, amount, product, refund status) and your form answers in my database, to deliver and support the product.",
    ],
  },
  {
    title: "Analytics and error reports",
    body: [
      "Vercel Web Analytics records page views and page-speed measurements. Vercel also keeps standard server logs, which include IP addresses and requested paths.",
      "Browser and server errors are sent to Sentry with personal-data collection switched off; a report can still include the page address and browser type.",
      "No advertising or cross-site tracking scripts are included. The only cookies this site sets itself are the sign-in cookies of the private admin area.",
    ],
  },
  {
    title: "Services that handle data",
    body: [
      "Vercel (hosting and analytics), Supabase (database), Resend (email), Cloudflare (Turnstile), Anthropic (demo AI review), Sentry (error reports), Gumroad and Tally (Validate Before You Build).",
    ],
  },
  {
    title: "Questions or removal",
    body: [
      "To see or delete something you sent, use the contact form on the home page and say which message it is.",
    ],
  },
];
