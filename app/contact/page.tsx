"use client";

import { Footer } from "@/components/Footer";
import { LearnMoreLinks } from "@/components/LearnMoreLinks";
import { PageHero } from "@/components/sections/PageHero";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Phone, Mail } from "lucide-react";
import { submitForm } from "@/lib/submitForm";
import { Turnstile, TURNSTILE_ENABLED } from "@/components/Turnstile";
import { focusFirstInvalid, isPhone, stallMessage, useRedirectStallGuard } from "@/lib/formHelpers";

// Required fields in visual order, plus the optional phone, paired with their input ids.
// Drives focusFirstInvalid on a failed submit (FA-44) — see lib/formHelpers.ts.
const FOCUS_ORDER = [
  ["name", "f-name"],
  ["phone", "f-phone"],
  ["email", "f-email"],
  ["subject", "f-subject"],
  ["message", "f-msg"],
] as const;
import { thankYouUrl } from "@/lib/data/thank-you";
import { RequiredDot } from "@/components/RequiredDot";

// Contact page: dark hero, support cards, message form section and learn more strip

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6 },
};

const channels = [
  {
    icon: Phone,
    title: "Phone Support",
    desc: "Speak directly with our team",
    big: "1800 346 388",
    small: "Mon–Sun, 8:00 AM–8:00 PM AEST",
    cta: "Call Now",
    href: "tel:1800346388",
  },
  {
    icon: Mail,
    title: "Email Support",
    desc: "Send us a detailed enquiry",
    big: "support@finevuaustralia.com.au",
    small: "Response within 24 hours",
    cta: "Send Email",
    href: "mailto:support@finevuaustralia.com.au",
  },
];

const points = [
  { n: "1", title: "Quick response", body: "We typically respond to all enquiries within 24 hours" },
  { n: "2", title: "Expert advice", body: "Get guidance from trained dash cam technicians" },
  {
    n: "3",
    title: "Support for every purchase",
    body: "We support all FineVu products, whichever authorised retailer you bought from",
  },
];

const subjects = [
  "Product question — GX4K",
  "Product question — GX35",
  "Firmware or app help",
  "Warranty claim",
  "Where to buy",
  "Other",
];

const LABEL = "mb-2 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#454b56]";
const INPUT =
  "w-full rounded-[10px] border border-[#e8e5e0] bg-white px-4 py-[13px] text-[15px] text-[#1d1d1f] placeholder:text-[#a8adb7] outline-none transition-colors focus:border-[var(--finevu-orange)]";

// Matches /register and /warranty-claim (FA-08).
const ERR = "mt-1.5 text-[12.5px] font-medium text-[#D93025]";

function ContactForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", phone: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const [botcheck, setBotcheck] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  const armStallGuard = useRedirectStallGuard();
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // Ours, not the browser's (FA-08). This form used to rely on `required` + native
    // bubbles alone, which is a THIRD validation model on a site that already had two —
    // and native bubbles are styled by the browser, vanish on the next interaction and
    // surface only the first failing field.
    const inv: Record<string, boolean> = {};
    if (!form.name.trim()) inv.name = true;
    // Phone is OPTIONAL here, so it is only checked once something has been typed —
    // blank stays valid, junk does not (FA-45).
    if (form.phone.trim() && !isPhone(form.phone)) inv.phone = true;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) inv.email = true;
    if (!form.subject) inv.subject = true;
    if (!form.message.trim()) inv.message = true;
    setInvalid(inv);
    if (Object.keys(inv).length > 0) {
      setError("");
      focusFirstInvalid(FOCUS_ORDER, inv);
      return;
    }
    if (TURNSTILE_ENABLED && !captcha) {
      setError("Please complete the verification below.");
      return;
    }
    setStatus("sending");
    setError("");
    const res = await submitForm(
      { name: form.name, phone: form.phone, email: form.email, subject: form.subject, message: form.message },
      {
        subject: form.subject ? `FineVu enquiry — ${form.subject}` : "FineVu enquiry — Contact form",
        replyTo: form.email,
        botcheck,
        turnstileToken: captcha,
        // Copies the enquiry into its GHL workflow as well as the support inbox (FB-03),
        // the same server-side path /become-a-retailer uses so it inherits the honeypot,
        // Turnstile and the rate limit. The five field keys above are the allowlist in
        // lib/ghlWebhook.ts — rename one here and it silently stops reaching the CRM.
        //
        // Stays email-only while GHL_WEBHOOK_CONTACT_URL is unset: that is both the
        // fail-safe and the kill switch, and is what keeps local dev out of the live CRM.
        formType: "contact",
      },
    );
    if (res.ok) {
      // Stay in "sending" through the navigation so the button can't be re-submitted.
      router.push(thankYouUrl("contact"));
      armStallGuard(() => {
        setStatus("idle");
        setError(stallMessage("message"));
      });
    } else {
      setStatus("idle");
      setError(res.error);
      // The token is single-use and may already be spent, so reissue one for the retry.
      setCaptcha("");
      setCaptchaReset((n) => n + 1);
    }
  }

  return (
    <motion.form
      {...fadeUp}
      onSubmit={submit}
      noValidate
      className="grid grid-cols-1 gap-x-4 gap-y-[18px] rounded-[16px] border border-[#e7e7ea] bg-white p-8 sm:grid-cols-2"
    >
      <input
        type="text"
        name="botcheck"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={botcheck}
        onChange={(e) => setBotcheck(e.target.value)}
        className="hidden"
      />
      <div>
        <label className={LABEL} htmlFor="f-name">
          Your name <RequiredDot />
        </label>
        <input id="f-name" aria-required="true" name="name" autoComplete="name" className={INPUT} placeholder="John Smith" aria-invalid={invalid.name || undefined} aria-describedby={invalid.name ? "f-name-err" : undefined} value={form.name} onChange={(e) => set("name", e.target.value)} />
        {invalid.name && <p id="f-name-err" className={ERR}>Enter your name.</p>}
      </div>
      <div>
        <label className={LABEL} htmlFor="f-phone">
          Phone number
        </label>
        <input id="f-phone" name="phone" autoComplete="tel" className={INPUT} placeholder="0400 000 000" inputMode="tel" aria-invalid={invalid.phone || undefined} aria-describedby={invalid.phone ? "f-phone-err" : undefined} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        {invalid.phone && <p id="f-phone-err" className={ERR}>Enter a valid phone number, or leave it blank.</p>}
      </div>
      <div className="sm:col-span-2">
        <label className={LABEL} htmlFor="f-email">
          Email address <RequiredDot />
        </label>
        <input id="f-email" aria-required="true" name="email" autoComplete="email" className={INPUT} placeholder="you@example.com" type="email" aria-invalid={invalid.email || undefined} aria-describedby={invalid.email ? "f-email-err" : undefined} value={form.email} onChange={(e) => set("email", e.target.value)} />
        {invalid.email && <p id="f-email-err" className={ERR}>Enter a valid email address.</p>}
      </div>
      <div className="sm:col-span-2">
        <label className={LABEL} htmlFor="f-subject">
          Subject <RequiredDot />
        </label>
        <select
          id="f-subject" aria-required="true"
          className={`${INPUT} appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2212%22%20height=%2212%22%20viewBox=%220%200%2024%2024%22%20fill=%22none%22%20stroke=%22%236B6B72%22%20stroke-width=%222.4%22%20stroke-linecap=%22round%22%20stroke-linejoin=%22round%22%3E%3Cpath%20d=%22M6%209l6%206%206-6%22/%3E%3C/svg%3E')] bg-[right_16px_center] bg-no-repeat`}
          name="subject"
          aria-invalid={invalid.subject || undefined}
          aria-describedby={invalid.subject ? "f-subject-err" : undefined}
          value={form.subject}
          onChange={(e) => set("subject", e.target.value)}
        >
          <option value="" disabled>
            Select a subject
          </option>
          {subjects.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {invalid.subject && <p id="f-subject-err" className={ERR}>Choose a subject.</p>}
      </div>
      <div className="sm:col-span-2">
        <label className={LABEL} htmlFor="f-msg">
          Message <RequiredDot />
        </label>
        <textarea
          id="f-msg" aria-required="true"
          className={`${INPUT} min-h-[130px] resize-y`}
          placeholder="Tell us about your dash cam and what you need help with…"
          name="message"
          aria-invalid={invalid.message || undefined}
          aria-describedby={invalid.message ? "f-msg-err" : undefined}
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
        />
        {invalid.message && <p id="f-msg-err" className={ERR}>Tell us how we can help.</p>}
      </div>
      <div className="col-span-full">
        <Turnstile onToken={setCaptcha} resetKey={captchaReset} />
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="cta-hover col-span-full rounded-full bg-[var(--finevu-orange)] px-7 py-[15px] text-[14px] font-semibold uppercase leading-[20px] text-white disabled:opacity-70"
      >
        {status === "sending" ? "Sending…" : "Send Message"}
      </button>
      {/* role="alert" so a submit failure is announced rather than appearing silently
          below the button (FA-20). */}
      {error && <p role="alert" className="col-span-full text-center text-[13px] font-medium text-[#D93816]">{error}</p>}
      <p className="col-span-full text-center text-[12.5px] text-[#707784]">
        By submitting this form, you agree to our{" "}
        <a
          href="https://motoronegroup.com/privacy-policy/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[var(--finevu-orange)]"
        >
          privacy policy
        </a>
        .
      </p>
    </motion.form>
  );
}

export default function Page() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <PageHero
        image="/contact/hero.webp"
        maxWidth="max-w-[760px]"
        title="Get in touch"
        subtitle={
          <>
            Questions about your dash cam, an order from one of our retailers, or a warranty claim — our
            Australian support team is here to help.
          </>
        }
      />

      {/* How can we help */}
      <section className="bg-white py-24 md:py-[96px]" data-nav-theme="light">
        <div className="mx-auto max-w-[1160px] px-6">
          <motion.div {...fadeUp} className="mx-auto mb-11 max-w-[720px] text-center">
            <h2 className="text-[32px] font-semibold leading-[40px] tracking-[-0.015em] text-[#17181a] md:text-[48px] md:leading-[60px]">
              How can we help?
            </h2>
            <p className="mt-4 text-[18px] leading-[1.6] text-[#6b6b72]">
              Call or email our Australian support team, or send us a message below and we’ll
              get back to you.
            </p>
          </motion.div>

          <div className="mx-auto grid max-w-[820px] gap-[22px] sm:grid-cols-2">
            {channels.map((c, i) => (
              <motion.div
                key={c.title}
                {...fadeUp}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="flex min-w-0 flex-col rounded-[16px] border border-[#e7e7ea] bg-white p-7"
              >
                <span className="flex h-[46px] w-[46px] items-center justify-center rounded-[12px] bg-[#fef2e5] text-[var(--finevu-orange)]">
                  <c.icon className="h-[22px] w-[22px]" strokeWidth={1.8} />
                </span>
                <h3 className="mt-[18px] text-[18px] font-semibold text-[#17181a]">{c.title}</h3>
                <p className="mt-1 text-[16px] text-[#6b6b72]">{c.desc}</p>
                <span className="mt-4 block break-words text-[18px] font-semibold text-[#17181a]">{c.big}</span>
                <span className="mt-[3px] block text-[13px] text-[#9c9ca3]">{c.small}</span>
                <a
                  href={c.href}
                  className="cta-hover mt-5 flex w-full items-center justify-center rounded-full bg-[var(--finevu-orange)] px-5 py-[14px] text-[14px] font-semibold uppercase leading-[20px] text-white"
                >
                  {c.cta}
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Send us a message */}
      <section className="bg-[#f4f4f5] py-24 md:py-[96px]" data-nav-theme="light">
        <div className="mx-auto grid max-w-[1080px] items-start gap-11 px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-[60px]">
          <motion.div {...fadeUp}>
            <h2 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.01em] text-[#17181a] md:text-[38px]">
              Send us a message
            </h2>
            <p className="mt-3.5 max-w-[460px] text-[18px] leading-[1.6] text-[#6b6b72]">
              Have a question about your FineVu dash cam or need help before you buy? Fill out the form and
              we&apos;ll get back to you within 24 hours.
            </p>
            <ul className="mt-8">
              {points.map((p) => (
                <li key={p.n} className="flex items-start gap-4 py-3">
                  <span className="mt-0.5 flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#fef2e5] text-[15px] font-semibold text-[var(--finevu-orange)]">
                    {p.n}
                  </span>
                  <div>
                    <b className="block text-[18px] font-semibold text-[#17181a]">{p.title}</b>
                    <p className="text-[16px] leading-[1.5] text-[#6b6b72]">{p.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>

          <ContactForm />
        </div>
      </section>

      {/* Learn more strip */}
      <LearnMoreLinks />

      <Footer />
    </div>
  );
}
