"use client";

import { useState, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Turnstile } from "@marsidev/react-turnstile";
import type { TurnstileInstance } from "@marsidev/react-turnstile";
import { Button } from "@/components/ui/Button";
import { FormInput } from "@/components/ui/FormInput";
import { CONTACT_INFO, SITE_CONFIG } from "@/constants";
import { headingReveal } from "@/lib/motion";
import { MapPin, Send, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { LinkedinIcon } from "@/components/ui/LinkedinIcon";

const siteKey = process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY;

interface FormState {
  name: string;
  email: string;
  organization: string;
  message: string;
  website: string; // honeypot
}

export default function Contact() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    organization: "",
    message: "",
    website: "",
  });
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const turnstileRef = useRef<TurnstileInstance>(null);
  const reduce = useReducedMotion();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;

    // Honeypot: if filled, silently reject
    if (form.website) {
      setStatus("success");
      return;
    }

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setErrorMsg("Please fill in all required fields.");
      setStatus("error");
      return;
    }

    if (siteKey && !token) {
      setErrorMsg("Please complete the security check.");
      setStatus("error");
      return;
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
          message: form.message.trim(),
          token,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      setStatus("success");
      setForm({ name: "", email: "", organization: "", message: "", website: "" });
      setToken(null);
      turnstileRef.current?.reset();
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Failed to send inquiry.");
      turnstileRef.current?.reset();
    }
  };

  return (
    <section id="contact" className="py-24 md:py-32 bg-paper ">
      <div className="max-w-3xl mx-auto px-6">
        {/* Conversion headline */}
        <motion.div {...headingReveal(reduce)} className="text-center mb-12 space-y-4">
          <span className="text-xs uppercase tracking-[0.16em] text-gold font-semibold">
            Get in Touch
          </span>
          <h2 data-split-lines className="font-display text-4xl md:text-5xl font-medium tracking-[-0.02em] leading-[1.1] text-ink ">
            Need strategic intelligence, competitive insights, or due diligence support?
          </h2>
          <p className="text-base md:text-lg text-muted leading-relaxed max-w-2xl mx-auto">
            Let&apos;s discuss how structured research can support better decisions.
          </p>
        </motion.div>

        {/* Contact form — a top accent bar gives it the same "considered document"
            quality as the Case Study cards, instead of a generic bordered box. */}
        <motion.div
          {...headingReveal(reduce, 0.1)}
          className="bg-surface rounded-sm border border-hair overflow-hidden"
        >
          <div aria-hidden="true" className="h-1 w-full bg-gold-line" />
          <div className="p-6 md:p-10">
          {status === "success" ? (
            <div role="status" className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto">
                <CheckCircle size={32} aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-medium text-ink ">Inquiry sent</h3>
              <p className="text-muted ">
                Thank you. Your inquiry has been received. I will respond within 24 hours.
              </p>
              <Button
                variant="outline"
                size="md"
                onClick={() => setStatus("idle")}
                className="mt-4"
              >
                Send another inquiry
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  label="Name *"
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                />
                <FormInput
                  label="Email *"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                />
              </div>

              <FormInput
                label="Organization"
                name="organization"
                type="text"
                value={form.organization}
                onChange={handleChange}
                placeholder="Company or team (optional)"
              />

              <div className="space-y-2">
                <label htmlFor="message" className="text-sm font-semibold ">
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell me about the research challenge, decision, or engagement you need support with."
                  className="w-full px-4 py-3 rounded-sm border border-hair bg-paper outline-none focus:ring-2 focus:ring-gold-line transition-all resize-none"
                />
              </div>

              {/* Honeypot — hidden from assistive tech too, so screen reader users never encounter it */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  value={form.website}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {/* Turnstile */}
              {siteKey && (
                <div className="pt-2">
                  <Turnstile
                    ref={turnstileRef}
                    siteKey={siteKey}
                    onSuccess={setToken}
                    onError={() => {
                      setToken(null);
                      setStatus("error");
                      setErrorMsg("Security check failed. Please try again.");
                    }}
                    onExpire={() => setToken(null)}
                    options={{
                      theme: "auto",
                      size: "normal",
                    }}
                  />
                </div>
              )}

              {status === "error" && (
                <div role="alert" className="flex items-center gap-2 text-sm text-red-700 bg-red-50 p-3 rounded-sm">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={status === "loading"}
                className="group inline-flex items-center justify-center w-full px-6 h-12 text-sm font-semibold whitespace-nowrap rounded-sm transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-line/60 focus-visible:ring-offset-2 focus-visible:ring-offset-paper bg-ink hover:bg-ink/90 text-paper  hover: hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0 disabled:cursor-not-allowed"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 size={18} className="mr-2 animate-spin" aria-hidden="true" />
                    Sending inquiry...
                  </>
                ) : (
                  <>
                    <Send size={18} className="mr-2" aria-hidden="true" />
                    Send an Inquiry
                  </>
                )}
              </Button>
            </form>
          )}
          </div>
        </motion.div>

        {/* Secondary contact channels */}
        <motion.div
          {...headingReveal(reduce, 0.2)}
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <a
            href={SITE_CONFIG.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 p-5 rounded-sm bg-surface border border-hair hover:border-gold-line/40 hover: dark: hover:-translate-y-0.5 transition-all duration-300 ease-calm group"
          >
            <div className="flex items-center justify-center w-11 h-11 rounded-sm border border-hair bg-gold-line/[0.06] text-gold group-hover:bg-gold-line/10 transition-colors flex-shrink-0">
              <LinkedinIcon size={20} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs uppercase text-muted ">LinkedIn</p>
              <p className="text-ink font-medium break-words">
                linkedin.com/in/<wbr />shivamchaturvedi96
                <span className="sr-only"> (opens in a new tab)</span>
              </p>
            </div>
          </a>

          <div className="flex items-center gap-4 p-5 rounded-sm bg-surface border border-hair ">
            <div className="flex items-center justify-center w-11 h-11 rounded-sm border border-hair bg-gold-line/[0.06] text-gold flex-shrink-0">
              <MapPin size={20} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs uppercase text-muted ">Location</p>
              <p className="text-ink font-medium break-words">{CONTACT_INFO.location}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
