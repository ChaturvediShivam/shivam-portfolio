"use client";

import { useEffect, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { CheckCircle, AlertCircle, Loader2, Send, MapPin, Briefcase } from "lucide-react";
import { FormInput } from "@/components/ui/FormInput";
import { LinkedinIcon } from "@/components/ui/LinkedinIcon";
import { CONTACT_INFO, SITE_CONFIG } from "@/constants";
import { CONTACT_TOPICS } from "@/constants/dossier";

const siteKey = process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY;
type Topic = (typeof CONTACT_TOPICS)[number];
const EMPTY = { name: "", email: "", organization: "", message: "", website: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
type Field = "name" | "email" | "message";
type FieldErrors = Partial<Record<Field, string>>;

/** Client-side checks only; the API still validates on its own. */
function validate(f: typeof EMPTY): FieldErrors {
  const e: FieldErrors = {};
  if (!f.name.trim()) e.name = "Enter your name.";
  if (!f.email.trim()) e.email = "Enter your email.";
  else if (!EMAIL_RE.test(f.email.trim())) e.email = "Enter a valid email address, like you@company.com.";
  if (!f.message.trim()) e.message = "Write a short message.";
  return e;
}

/**
 * 06 Contact. A 3-2-1 countdown covers the form once as it scrolls into view
 * (only when the motion engine is on; the overlay is display:none otherwise),
 * then the form. Same /api/contact contract as before: the chosen topic is
 * prefixed to the message, so the endpoint, its limits and Turnstile are untouched.
 */
export default function ContactDossier() {
  const [form, setForm] = useState(EMPTY);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const turnstile = useRef<TurnstileInstance>(null);

  // Countdown: pending -> 3 -> 2 -> 1 -> OPEN -> done
  const card = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const [tick, setTick] = useState<"pending" | "3" | "2" | "1" | "OPEN" | "out" | "done">("pending");

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (!overlay.current || getComputedStyle(overlay.current).display === "none") {
          setTick("done");
          return;
        }
        const seq = ["3", "2", "1", "OPEN"] as const;
        seq.forEach((s, i) => window.setTimeout(() => setTick(s), i * 300));
        window.setTimeout(() => setTick("out"), seq.length * 300 + 200);
        window.setTimeout(() => setTick("done"), seq.length * 300 + 500);
      },
      // Fires once the form's top is well inside the viewport. A ratio threshold would
      // never be met on a short screen where the form is taller than the viewport.
      { rootMargin: "0px 0px -35% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setFieldErrors((fe) => (name in fe ? { ...fe, [name]: undefined } : fe));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    if (form.website) return setStatus("success"); // honeypot
    const errs = validate(form);
    const first = (["name", "email", "message"] as const).find((k) => errs[k]);
    if (first) {
      setFieldErrors(errs);
      const missing = !form.name.trim() || !form.email.trim() || !form.message.trim();
      setErrorMsg(missing ? "Please fill in all required fields." : "Please enter a valid email address.");
      setStatus("error");
      document.getElementById(first)?.focus();
      return;
    }
    setFieldErrors({});
    if (siteKey && !token) {
      setErrorMsg("Please complete the security check.");
      return setStatus("error");
    }
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          organization: form.organization.trim(),
          message: (topic ? `Topic: ${topic}\n\n` : "") + form.message.trim(),
          token,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setStatus("success");
      setForm(EMPTY);
      setTopic(null);
      setToken(null);
      turnstile.current?.reset();
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Failed to send inquiry.");
      turnstile.current?.reset();
    }
  };

  return (
    <section id="contact" data-acc="gold" className="dsr-sec dsr-dots dsr-contact" aria-labelledby="contact-h">
      <div className="dsr-wrap" style={{ maxWidth: "48rem" }}>
        <p className="dsr-lbl">File 07 · Contact</p>
        <h2 id="contact-h" className="dsr-h2" style={{ marginTop: "0.6rem" }} data-split-lines>
          Start a new file.
        </h2>
        <p className="text-muted" style={{ marginTop: "1rem", maxWidth: "34rem" }}>
          Tell me which kind of file this is. I reply within 24 hours.
        </p>

        <div ref={card} className="dsr-form-card" style={{ marginTop: "2rem" }}>
          {tick !== "done" && (
            <div ref={overlay} className="dsr-countdown" data-out={tick === "out" ? "1" : "0"} aria-hidden="true">
              <div style={{ textAlign: "center" }}>
                <p className="dsr-lbl dsr-lbl-muted" style={{ marginBottom: "0.5rem" }}>File 07 · opening</p>
                {tick === "pending" || tick === "out" ? (
                  <span className="dsr-countdown-n" style={{ animation: "none", opacity: tick === "out" ? 1 : 0.35 }}>{tick === "out" ? "OPEN" : "3"}</span>
                ) : (
                  <span key={tick} className="dsr-countdown-n">{tick}</span>
                )}
              </div>
            </div>
          )}

          <div className="p-6 md:p-10">
            {status === "success" ? (
              <div role="status" style={{ textAlign: "center", padding: "2rem 0" }}>
                <CheckCircle size={40} aria-hidden="true" className="mx-auto text-acc" />
                <h3 className="dsr-h2" style={{ fontSize: "1.8rem", marginTop: "1rem" }}>File received</h3>
                <p className="text-muted" style={{ marginTop: "0.6rem" }}>
                  Thank you. Your inquiry has been received. I will respond within 24 hours.
                </p>
                <button type="button" className="dsr-btn" style={{ marginTop: "1.25rem" }} onClick={() => setStatus("idle")}>
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-6" noValidate>
                <fieldset className="dsr-chips" role="radiogroup" aria-label="What's it about?">
                  <legend className="dsr-lbl" style={{ marginBottom: "0.75rem" }}>What&apos;s it about?</legend>
                  {CONTACT_TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={topic === t}
                      className="dsr-chip"
                      onClick={() => setTopic((cur) => (cur === t ? null : t))}
                    >
                      {t}
                    </button>
                  ))}
                </fieldset>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormInput label="Name *" name="name" type="text" required value={form.name} onChange={onChange} placeholder="Your name" error={fieldErrors.name} />
                  <FormInput label="Email *" name="email" type="email" required value={form.email} onChange={onChange} placeholder="you@company.com" error={fieldErrors.email} />
                </div>
                <FormInput label="Organization" name="organization" type="text" value={form.organization} onChange={onChange} placeholder="Company or team (optional)" />
                <div className="space-y-2">
                  <label htmlFor="message" className="text-sm font-semibold">Message *</label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    value={form.message}
                    onChange={onChange}
                    placeholder="What's the question, and what decision does it feed?"
                    aria-invalid={!!fieldErrors.message}
                    aria-describedby={fieldErrors.message ? "message-error" : undefined}
                    className={`w-full rounded-sm border bg-paper px-4 py-3 outline-none focus:ring-2 ${fieldErrors.message ? "border-red-500 focus:ring-red-500" : "border-hair focus:ring-gold-line"}`}
                  />
                  {fieldErrors.message && <p id="message-error" className="text-xs text-red-500">{fieldErrors.message}</p>}
                </div>

                {/* Honeypot: hidden from assistive tech too. */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input id="website" name="website" type="text" value={form.website} onChange={onChange} tabIndex={-1} autoComplete="off" />
                </div>

                {siteKey && (
                  <Turnstile
                    ref={turnstile}
                    siteKey={siteKey}
                    onSuccess={setToken}
                    onError={() => {
                      setToken(null);
                      setStatus("error");
                      setErrorMsg("Security check failed. Please try again.");
                    }}
                    onExpire={() => setToken(null)}
                    options={{ theme: "auto", size: "normal" }}
                  />
                )}

                {status === "error" && (
                  <div role="alert" className="flex items-center gap-2 rounded-sm bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button type="submit" disabled={status === "loading"} className="dsr-btn dsr-btn-primary" style={{ width: "100%", justifyContent: "center", height: "3rem" }}>
                  {status === "loading" ? (
                    <><Loader2 size={18} className="animate-spin" aria-hidden="true" /> Sending…</>
                  ) : (
                    <><Send size={18} aria-hidden="true" /> Open the file</>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <a href={SITE_CONFIG.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-sm border border-hair bg-surface p-5">
            <LinkedinIcon size={20} aria-hidden="true" className="shrink-0" />
            <span className="min-w-0 break-words">
              <span className="dsr-lbl dsr-lbl-muted" style={{ display: "block" }}>LinkedIn</span>
              linkedin.com/in/<wbr />shivamchaturvedi96
              <span className="sr-only"> (opens in a new tab)</span>
            </span>
          </a>
          <a href={SITE_CONFIG.contra} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-sm border border-hair bg-surface p-5">
            <Briefcase size={20} aria-hidden="true" className="shrink-0" />
            <span className="min-w-0 break-words">
              <span className="dsr-lbl dsr-lbl-muted" style={{ display: "block" }}>Contra</span>
              contra.com/<wbr />shivam_chaturvedi_x9e7kgfl
              <span className="sr-only"> (opens in a new tab)</span>
            </span>
          </a>
          <div className="flex items-center gap-4 rounded-sm border border-hair bg-surface p-5 sm:col-span-2">
            <MapPin size={20} aria-hidden="true" className="shrink-0" />
            <span>
              <span className="dsr-lbl dsr-lbl-muted" style={{ display: "block" }}>Location</span>
              {CONTACT_INFO.location}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
