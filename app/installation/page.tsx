"use client";

import { Footer } from "@/components/Footer";
import { LearnMoreLinks } from "@/components/LearnMoreLinks";
import { LegalDisclaimers } from "@/components/LegalDisclaimers";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { RequiredDot } from "@/components/RequiredDot";
import { Turnstile, TURNSTILE_ENABLED } from "@/components/Turnstile";
import { submitForm } from "@/lib/submitForm";
import { BookingCheckout } from "@/components/booking/BookingCheckout";
import { COVERAGE_MESSAGES, isExcluded, loadPostcodeRows, resolveCoverage, type Coverage, type PostcodeRow } from "@/lib/data/installation-coverage";
import { HALF_DAYS, HALF_DAY_LABEL, HALF_DAY_RANGE, halfDayFull, halfOfIso, type HalfDay } from "@/lib/booking/halfDay";
import { Carousel } from "@/components/sections/Carousel";
import { Accordion } from "@/components/Accordion";
import { FullscreenHero } from "@/components/sections/FullscreenHero";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, Fragment } from "react";
import Image from "next/image";
import {
  ShieldCheck,
  Clock,
  Sparkles,
  Camera,
  Cable,
  Plug,
  BatteryCharging,
  Smartphone,
  CheckCircle2,
  Check,
  Home,
  Briefcase,
} from "lucide-react";

// Booking / installation page — hero, booking wizard, how-it-works, what's-included, service-area checker, why-experts, FAQs, fine print.

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-70px" },
  transition: { duration: 0.6 },
};

const STATES = ["VIC", "NSW", "QLD", "SA", "WA", "TAS", "ACT", "NT"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOWS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TOTAL = 5;
const STEP_LABELS = ["Your Dash Cam", "Location", "Date & Time", "Your Details", "Checkout"];

const HERO_STATS = [
  { value: "$250 AUD", label: "One price, every install" },
  { value: "Mobile service", label: "We come to home or work" },
  { value: "60–90 mins", label: "Typical install time" },
  { value: "Secure checkout", label: "Pay when you book" },
];

const THREE = [
  { n: "1.", title: "Purchase from an authorised retailer", body: "Buy the GX4K or GX35 from an authorised FineVu retailer. The hardwire kit and power cable are already in the box — nothing extra to source.", img: "/installation/step-purchase.webp" },
  { n: "2.", title: "Book your installation online", body: "Choose your model, confirm the install location, pick a date and whether a morning or afternoon suits you. $250 flat, paid at checkout — your booking is confirmed instantly.", img: "/installation/step-book.webp" },
  { n: "3.", title: "Your installer comes to you", body: "A certified installer arrives at your home or workplace, fits the camera cleanly, conceals all cabling, configures everything and tests it before handover.", img: "/installation/step-install.webp" },
];

const INCLUDED = [
  { icon: Camera, title: "Precision camera placement", sub: "Mounted in the optimal position for full road coverage with minimal interior obstruction, clear of wiper sweep and your line of sight." },
  { icon: Cable, title: "Fully concealed cabling", sub: "Every cable routed through trim panels and A-pillars for a factory-fitted appearance, with the rear camera cable run the length of the vehicle." },
  { icon: Plug, title: "Safe fuse-box connection", sub: "Hardwired to a switched fuse with the correct amperage using fuse-tap connections — no bare wires, no cutting or splicing of factory wiring." },
  { icon: BatteryCharging, title: "Parking mode & battery protection setup", sub: "Voltage cut-off configured to protect your battery, parking mode enabled and tested so your camera keeps watch without draining the car." },
  { icon: Smartphone, title: "App connection & settings configuration", sub: "Wi-Fi pairing, ADAS settings and recording preferences set before handover — resolution, sensitivity, time and speed display." },
  { icon: CheckCircle2, title: "Full system test & handover", sub: "Live recording verified, all modes confirmed, and a brief walkthrough for the owner before your installer signs off." },
];

const WHY = [
  { icon: ShieldCheck, title: "Your vehicle, protected", body: "A professional hardwire uses a fused tap at the correct amperage. No risk of electrical faults, melted connectors or void warranties from a botched DIY job." },
  { icon: Clock, title: "Parking mode, done properly", body: "Parking mode only works reliably with a hardwire. Our installers configure the voltage cut-off for your specific vehicle to protect your battery." },
  { icon: Sparkles, title: "A finish that matches the camera", body: "The GX4K is a premium piece of hardware. It deserves a premium install — cables fully hidden, no dangling wires, no tape, nothing visible." },
];

const FAQS = [
  { q: "Do I need to buy my dash cam before booking?", a: "Yes. FineVu dash cams are sold through our authorised retailers rather than directly from FineVu, so installation is booked separately. Once your camera has arrived — or is on its way — you can book your fitting here. Just make sure it’s with the vehicle on the day." },
  { q: "Which models are supported?", a: "Our installer network fits the FineVu GX4K and GX35. Both are front-and-rear (2CH) systems, and both are covered by the same $250 flat installation rate." },
  { q: "How long does the installation take?", a: "Most installations take 60–90 minutes — that covers the front and rear cameras, hardwiring, configuration and testing. Some vehicles with complex trim can take a little longer. Your installer will give you an accurate estimate when they confirm your booking." },
  { q: "Where does the installation take place?", a: "Our installers are fully mobile and come to your home or workplace. All they need is level, off-street access to your vehicle — a driveway, garage, carport or accessible car park — and the vehicle available for the duration of the appointment." },
  { q: "Why is hardwire the standard install?", a: "Hardwiring connects your FineVu to the vehicle’s fuse box using the hardwire kit already included in your box, so the camera can keep recording while the ignition is off. It unlocks parking mode and FineVu’s battery protection system, which powers the camera down before your car’s battery runs low — and it’s the part that genuinely benefits from professional hands. If you only want recording while driving, the included power cable is a simple plug-in DIY setup, so there’s no need to book an install for that." },
  { q: "Is it safe for my vehicle’s electronics?", a: "Yes. Our installers use non-invasive fuse-tap connections matched to your vehicle — factory wiring is never cut or spliced. Cabling is routed behind existing trim, and everything is tested before handover, so your car’s electronics and manufacturer warranty stay protected." },
  { q: "How much does it cost?", a: "Installation is one flat rate of $250 — every vehicle, whether you’ve chosen the GX4K or GX35. It covers the full front-and-rear hardwire installation, configuration and system test. The $250 is paid at the time of booking, and your tax receipt is emailed to you as soon as payment clears." },
  { q: "What areas are covered?", a: "Our network covers all major metro areas and a growing list of regional centres, and we’re expanding. If we can’t reach you right now, we’ll let you know promptly and help you find a suitable local option. Installation is not currently available in the Northern Territory." },
  { q: "Can I reschedule or cancel my booking?", a: "Of course. Plans change — just call us on 1800 818 288 at least 24 hours before your appointment and we’ll move it to a time that suits. There’s no fee to reschedule with notice." },
];

const hintColor: Record<string, string> = { ok: "text-[#1E9E5A]", warn: "text-[#C77700]", err: "text-[#D93816]", "": "text-[#6e6e73]" };

/**
 * Announces a Coverage message to assistive tech (FA-20).
 *
 * The visible hint line is the wizard's only channel for several things a screen-reader
 * user otherwise gets no signal about at all — an excluded postcode that blocks the
 * booking, and above all "someone just took that slot", which silently throws the customer
 * back from step 5 to step 3. Colour was carrying all of it.
 *
 * TWO regions, not one, because the hint is not always bad news: it also confirms coverage
 * ("ok"). An assertive region interrupts whatever is being read, which is right for a
 * blocked booking and wrong for good news, so the severity picks the channel — role="alert"
 * is implicitly assertive, role="status" implicitly polite.
 *
 * Both are ALWAYS RENDERED and only their text changes. A live region inserted into the DOM
 * at the same moment as its content is unreliably announced, which is exactly what
 * `{hint.msg && <p role="alert">…}` would produce. Keeping the nodes mounted and empty is
 * what makes the announcement fire.
 *
 * Visually hidden on purpose: the visible <p> beside it is unchanged and stays the sighted
 * channel, so this cannot affect layout.
 */
function LiveHint({ msg, cls }: Coverage) {
  const isError = cls === "err";
  return (
    <>
      <span role="alert" className="sr-only">{isError ? msg : ""}</span>
      <span role="status" className="sr-only">{isError ? "" : msg}</span>
    </>
  );
}

type Form = {
  model: string | null; place: string | null; street: string; suburb: string; stateAu: string; postcode: string; slot: string | null;
  name: string; phone: string; email: string; retailer: string; make: string; vmodel: string; year: string; notes: string;
};
const EMPTY: Form = { model: null, place: null, street: "", suburb: "", stateAu: "", postcode: "", slot: null, name: "", phone: "", email: "", retailer: "", make: "", vmodel: "", year: "", notes: "" };

/**
 * Oldest vehicle year the booking form accepts.
 *
 * A floor rather than a guess at what is installable: the installer decides that, not this
 * input. It exists to catch a mistyped or nonsense year (a stray "20", a transposed "1922")
 * before it reaches the job sheet, since the year drives which fuse box and wiring the
 * installer expects to find. The ceiling is derived from today rather than fixed, because
 * new-model-year vehicles are sold ahead of the calendar year.
 */
const VEHICLE_YEAR_MIN = 1980;

// ── Availability ──────────────────────────────────────────────────────────────
// Step 3 renders whatever the GHL calendar says is bookable, fetched via
// /api/booking/slots (the token is secret, so the browser can't ask GHL directly).
//
// GHL enforces weekends, the minimum scheduling notice, the booking window and one-off
// holiday blocks server-side — verified against the live calendar on 2026-08-06. So the
// wizard deliberately does NOT re-implement any of those rules; a day is bookable if and
// only if it came back with slots.

const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Slots arrive as ISO strings with a +10:00 offset. The customer is never shown one — step
// 3 offers Morning/Afternoon — but they are still what gets booked, so halfOfIso() reads
// the hour in the BOOKING timezone rather than the browser's. See lib/booking/halfDay.ts.

type AvailabilityState = {
  status: "loading" | "ready" | "unconfigured" | "error";
  byDate: Record<string, string[]>;
  /**
   * Re-reads the calendar. Called when a hold fails because someone else took the slot.
   *
   * It matters more now that step 3 offers halves rather than times: the wizard holds the
   * earliest free slot in the chosen half, so losing 9:00 AM out of a morning that still
   * has 10:00 AM free would otherwise bounce the customer back to a stale Morning button
   * that resolves to the very slot they just lost.
   */
  refresh: () => void;
};

function useAvailability(): AvailabilityState {
  const [state, setState] = useState<Omit<AvailabilityState, "refresh">>({ status: "loading", byDate: {} });
  // Bumped to re-run the fetch. A counter rather than a boolean so consecutive retries
  // each trigger one.
  const [nonce, setNonce] = useState(0);
  const refresh = useCallback(() => setNonce((n) => n + 1), []);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/booking/slots")
      .then((r) => r.json())
      .then((d: { ok?: boolean; reason?: string; days?: { date: string; slots: string[] }[] }) => {
        if (cancelled) return;
        if (d?.ok) {
          const byDate: Record<string, string[]> = {};
          for (const day of d.days ?? []) byDate[day.date] = day.slots ?? [];
          setState({ status: "ready", byDate });
        } else {
          // FA-35: "not_configured" only degrades to the walkable dev fallback in DEV.
          // In production it is an error like any other, because the fallback fabricates
          // availability — every future weekday, rendered identically to real slots — and
          // a customer cannot tell an invented time from a real one. Failing closed shows
          // the "call us" branch instead, which is honest.
          const devFallback = d?.reason === "not_configured" && process.env.NODE_ENV !== "production";
          setState({ status: devFallback ? "unconfigured" : "error", byDate: {} });
        }
      })
      .catch(() => { if (!cancelled) setState({ status: "error", byDate: {} }); });
    return () => { cancelled = true; };
  }, [nonce]);
  return { ...state, refresh };
}

/**
 * The current local date, refreshed when the clock crosses midnight.
 *
 * useCalendarGrid computes `today` inside a useMemo keyed on availability, and availability
 * is fetched exactly once at mount — so a tab left open overnight kept YESTERDAY's
 * enabled/disabled split and went on offering a date that had already passed (FA-30).
 * Returning a date KEY rather than a Date keeps it a stable memo dependency: a new Date
 * object every render would defeat the memo entirely.
 */
function useTodayKey(): string {
  const [key, setKey] = useState(() => dateKey(new Date()));
  useEffect(() => {
    let timer = 0;
    const schedule = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      // +1s of margin so the timer cannot fire a hair before midnight and re-read the
      // same date, which would leave the grid stale until the next day.
      timer = window.setTimeout(() => { setKey(dateKey(new Date())); schedule(); }, midnight.getTime() - now.getTime() + 1000);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, []);
  return key;
}

/**
 * Builds the month-grid of day buttons. Always starts on the Monday of the current week
 * so the layout is stable, and runs far enough to cover the furthest bookable day.
 *
 * `fallback` is the local-dev path only: with no GHL keys configured there is no
 * availability to render, so it falls back to the old client-side rule (future weekdays)
 * purely so the wizard remains walkable. It must never be the production path — those
 * days are guesses, not real availability.
 *
 * That "must never" is now ENFORCED rather than trusted: useAvailability only reports
 * "unconfigured" outside production (FA-35). Previously the server's own answer decided,
 * so a production deploy with the GHL keys missing silently sold invented time slots.
 */
function useCalendarGrid(byDate: Record<string, string[]>, fallback: boolean, todayKey: string) {
  return useMemo(() => {
    const today = new Date(`${todayKey}T00:00:00`);
    const start = new Date(today);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));

    const keys = Object.keys(byDate).sort();
    const last = keys[keys.length - 1];
    let weeks = 4;
    if (last) {
      const lastDate = new Date(`${last}T00:00:00`);
      const span = Math.ceil(((lastDate.getTime() - start.getTime()) / 86_400_000 + 1) / 7);
      weeks = Math.min(6, Math.max(4, span));
    }

    const days: { date: Date; key: string; day: number; month: string; disabled: boolean }[] = [];
    for (let i = 0; i < weeks * 7; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const key = dateKey(d);
      const weekend = d.getDay() === 0 || d.getDay() === 6;
      const available = fallback ? d > today && !weekend : Boolean(byDate[key]?.length);
      days.push({ date: d, key, day: d.getDate(), month: MONTHS[d.getMonth()], disabled: !available });
    }
    return days;
  }, [byDate, fallback, todayKey]);
}

const INPUT = "w-full rounded-[8px] border border-[#e8e7e2] bg-white px-[15px] py-3 text-[15px] text-[#1d1d1f] outline-none transition-colors focus:border-[var(--finevu-orange)]";
const FLABEL = "mb-2.5 mt-[22px] block text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9c9ca3]";
const FIELD_LABEL = "mb-1.5 block text-[13px] font-semibold leading-[19.5px] text-[#1d1d1f]";
// Matches /register and /warranty-claim (FA-08).
const ERR = "mt-1.5 text-[12.5px] font-medium text-[#D93025]";


/**
 * Polls /api/booking/status until the booking is confirmed, or gives up.
 *
 * Stripe's onComplete and the checkout.session.completed webhook race by a second or
 * two, so step 6 is briefly "paid but not yet confirmed" on every successful booking.
 * Rather than guess, the page asks the server and upgrades its wording when the answer
 * actually changes. Giving up is not a failure state — the confirmation email still
 * arrives, so the copy simply stays at "we're confirming".
 */
function useBookingConfirmation(sessionId: string) {
  const [confirmed, setConfirmed] = useState(false);
  useEffect(() => {
    if (!sessionId) return;
    let stopped = false;
    let tries = 0;
    const tick = async () => {
      if (stopped || tries++ > 10) return;
      try {
        const res = await fetch(`/api/booking/status?session_id=${encodeURIComponent(sessionId)}`);
        const data = (await res.json()) as { confirmed?: boolean };
        if (data?.confirmed) { if (!stopped) setConfirmed(true); return; }
      } catch { /* transient — the next tick retries */ }
      if (!stopped) window.setTimeout(tick, 2000);
    };
    tick();
    return () => { stopped = true; };
  }, [sessionId]);
  return confirmed;
}

function BookingWizard() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<Form>(EMPTY);
  const [hint, setHint] = useState<Coverage>({ msg: "", cls: "" });
  // Per-field errors (FA-08). Cleared on every step change so a problem you already fixed
  // does not follow you forward.
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const [date, setDate] = useState<Date | null>(null);
  const [dateLabel, setDateLabel] = useState("");
  // What the customer picked, in their words — "Morning (8:00 AM – 12:00 PM)". The ISO
  // start time behind it lives in form.slot; this is only ever for display.
  const [slotLabel, setSlotLabel] = useState("");
  const [ref, setRef] = useState("");
  const [sessionId, setSessionId] = useState("");
  // Honeypot (FA-06) — matches the pattern the other four forms use. Lives on the wizard
  // rather than inside BookingCheckout because the field has to be in the DOM from step 1,
  // where a bot filling the form would meet it; step 5 is where it is finally sent.
  const [botcheck, setBotcheck] = useState("");
  // Terms acceptance (FA-26). Holds the moment of acceptance, not just a boolean: §5 of
  // installation-terms.ts makes payment-at-booking a contractual term, so WHEN the customer
  // agreed is the part worth being able to prove. Empty string = not accepted.
  const [acceptedAt, setAcceptedAt] = useState("");
  const confirmed = useBookingConfirmation(sessionId);
  const avail = useAvailability();
  // Local dev only — see useCalendarGrid. Production always has the keys.
  const fallbackAvailability = avail.status === "unconfigured";
  const todayKey = useTodayKey();
  // Derived from todayKey, not a fresh `new Date()`: this page is statically prerendered,
  // so reading the clock during render would bake the build year into the HTML and then
  // disagree with the client on 1 January. todayKey already solves that and self-corrects
  // at midnight. +1 because next-model-year vehicles are on sale before the year turns.
  const maxVehicleYear = Number(todayKey.slice(0, 4)) + 1;
  const days = useCalendarGrid(avail.byDate, fallbackAvailability, todayKey);
  // The furthest date GHL is currently offering. The grid is already sized to reach it,
  // so this is the true end of the bookable range, not a page boundary (FA-30).
  const lastBookable = useMemo(() => {
    const keys = Object.keys(avail.byDate).sort();
    const last = keys[keys.length - 1];
    return last ? new Date(`${last}T00:00:00`).toLocaleDateString("en-AU", { day: "numeric", month: "long" }) : "";
  }, [avail.byDate]);
  const selectedKey = date ? dateKey(date) : "";
  /**
   * The half-days offered for the selected date (client email 2026-09-08 — AM/PM
   * preference, not on-the-hour times).
   *
   * `value` is still a real ISO start time, deliberately: it is the EARLIEST free slot in
   * that half, and it is what gets held, re-checked and paid for. Choosing the earliest
   * rather than any other slot in the half maximises the room an installer has to move the
   * job later in the window without leaving it.
   *
   * A half with no free slot is not listed at all, on the same rule the date grid follows:
   * a day is bookable if and only if the calendar says so. Never synthesise a half.
   *
   * In fallback mode (local dev, no GHL keys) there are no ISO times, so the label doubles
   * as the value — the wizard stays walkable and nothing can be booked anyway.
   */
  const slotOptions: { value: string; half: HalfDay }[] = useMemo(() => {
    if (fallbackAvailability) return HALF_DAYS.map((h) => ({ value: HALF_DAY_LABEL[h], half: h }));
    const iso = avail.byDate[selectedKey] ?? [];
    return HALF_DAYS.flatMap((h) => {
      // Sorted because "earliest" must not depend on the order GHL happened to return.
      const inHalf = iso.filter((t) => halfOfIso(t) === h).sort();
      return inHalf.length ? [{ value: inHalf[0], half: h }] : [];
    });
  }, [fallbackAvailability, avail.byDate, selectedKey]);
  const bookRef = useRef<HTMLDivElement>(null);
  // Prefetched so step-2 validation stays synchronous. Null until it lands (or if it
  // fails), in which case resolveCoverage falls back to the coarse range table.
  const [pcRows, setPcRows] = useState<PostcodeRow[] | null>(null);
  useEffect(() => { loadPostcodeRows().then(setPcRows); }, []);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const scrollTop = () => bookRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  /**
   * Per-FIELD validation (FA-08), matching /register and /warranty-claim.
   *
   * This used to set a single hint line naming one problem at a time, so a customer with
   * three empty fields was told about them one Continue at a time. Every field on the step
   * is now checked in one pass and every failure is marked at once.
   *
   * The hint line survives, but only for what it is actually good at: the step-2 COVERAGE
   * answer, which is a statement about the address as a whole rather than about any one
   * input, and which is often not an error at all.
   */
  function validate(s: number): boolean {
    const inv: Record<string, boolean> = {};
    if (s === 1 && !form.model) inv.model = true;
    if (s === 2) {
      if (!form.place) inv.place = true;
      if (!form.street) inv.street = true;
      if (!form.suburb) inv.suburb = true;
      if (!form.stateAu) inv.stateAu = true;
      if (!/^\d{4}$/.test(form.postcode)) inv.postcode = true;
    }
    if (s === 3) { if (!date) inv.date = true; if (!form.slot) inv.slot = true; }
    if (s === 4) {
      if (!form.name) inv.name = true;
      if (!/^[\d\s+()-]{8,}$/.test(form.phone)) inv.phone = true;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) inv.email = true;
      if (!form.make) inv.make = true;
      if (!form.vmodel) inv.vmodel = true;
      // Required, and range-checked. It sits between Make and Model, both required and
      // neither tagged "(optional)", so it already read as required — it just was not
      // checked, which let a blank or a two-digit stub through to the installer's job
      // sheet. The keystroke handler strips non-digits, so the only reachable failures
      // are "too short" and "out of range".
      const year = Number(form.year);
      if (!/^\d{4}$/.test(form.year) || year < VEHICLE_YEAR_MIN || year > maxVehicleYear) inv.year = true;
    }
    setInvalid(inv);
    if (Object.keys(inv).length > 0) { setHint({ msg: "", cls: "" }); return false; }

    if (s === 2) {
      // Address is complete — now answer the coverage question. Excluded is a hard stop;
      // anything else is a message that deliberately carries over onto step 3.
      if (isExcluded(form.stateAu, form.postcode)) { setHint({ msg: COVERAGE_MESSAGES.excludedBooking, cls: "err" }); return false; }
      setHint(resolveCoverage(form.postcode, pcRows, true)); return true;
    }
    // No step 5 here on purpose. Card validation belongs to Stripe, inside its own
    // iframe — the wizard never sees a card number to check.
    setHint({ msg: "", cls: "" }); return true;
  }
  function next() {
    if (!validate(step)) return;
    // Note: no setHint() here. validate() has already either cleared the hint or, on
    // step 2, set the coverage message — which is meant to carry over onto step 3.
    // Step 5 never comes through here: it has no Continue button, because the pay
    // button belongs to Stripe's iframe. Completion arrives via onPaid instead.
    if (step < TOTAL) { setInvalid({}); setStep(step + 1); scrollTop(); }
  }

  /** Stripe reports the payment succeeded. Real reference, real money — no more fake delay. */
  function paid(booking: { sessionId: string; appointmentId: string }) {
    setRef(booking.appointmentId);
    // Starts the confirmation poll — the webhook has probably not landed yet.
    setSessionId(booking.sessionId);
    setStep(TOTAL + 1);
    scrollTop();
  }

  /**
   * Someone else took the slot between step 3 and step 5. Send them back to re-pick.
   *
   * The re-read is load-bearing now that step 3 offers halves: availability is otherwise
   * fetched once at mount, so "Morning" would still resolve to the 9:00 AM we just lost
   * and fail again — even though the same morning may still have 10:00 AM free.
   */
  function slotTaken(message: string) {
    setForm((f) => ({ ...f, slot: null }));
    setSlotLabel("");
    avail.refresh();
    setStep(3);
    setHint({ msg: message, cls: "err" });
    scrollTop();
  }
  function back() { if (step > 1) { setHint({ msg: "", cls: "" }); setInvalid({}); setStep(step - 1); scrollTop(); } }

  const summaryRows = (): [string, string][] => {
    const rows: [string, string][] = [
      ["Dash cam", `${form.model || "—"} · Front + rear (2CH)`],
      ["Install", "Professional hardwire install"],
      ["Location", (form.place ? form.place + " — " : "") + [form.street, form.suburb, form.stateAu, form.postcode].filter(Boolean).join(", ")],
      ["Date", dateLabel || "—"],
      ["Preferred time", slotLabel || "—"],
    ];
    // Optional step-4 fields. Shown only when filled, so the customer can see they weren't
    // dropped. They DO have a destination now: both ride on the Checkout session metadata
    // and reach the support team via the booking confirmation.
    if (form.retailer) rows.push(["Purchased from", form.retailer]);
    if (form.notes) rows.push(["Notes", form.notes]);
    rows.push(["Total", "$250.00 AUD — paid today"]);
    return rows;
  };
  const confirmRows = (): [string, string][] => {
    // REPLACES the pre-payment "Total … paid today" line rather than appending beside it
    // (FA-39). Both rows say $250, so keeping both read as two charges on the one screen
    // where a customer is checking exactly that.
    const rows = summaryRows().filter(([k]) => k !== "Total");
    // No card details here any more — the wizard never receives them. The last four
    // digits could be read back off the Checkout session once /api/booking/status
    // exists; until then the payment line says only what we can actually vouch for.
    rows.push(["Payment", "$250.00 AUD · Paid"], ["Name", form.name], ["Contact", `${form.phone} · ${form.email}`]);
    if (form.make) rows.push(["Vehicle", [form.make, form.vmodel, form.year].filter(Boolean).join(" ")]);
    return rows;
  };
  const stepDone = (s: number) => s < step || step > TOTAL;

  return (
    <div ref={bookRef} className="scroll-mt-24">
      <div className="mx-auto w-full overflow-hidden rounded-[18px] border border-[#e8e7e2] bg-white shadow-[0_4px_40px_rgba(0,0,0,0.08)]">
        {/* A real <form> so Enter advances the step from any text input. Validation is
            entirely ours, hence noValidate — no browser bubbles. */}
        <form onSubmit={(e) => { e.preventDefault(); next(); }} noValidate>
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
        {/* head — step indicator + price badge */}
        <div className="flex flex-col gap-5 border-b border-[#e8e7e2] bg-[#f7f6f3] px-6 pb-[25px] pt-6 md:flex-row md:items-center md:justify-between md:px-9">
          <div className="flex flex-1 items-start">
            {STEP_LABELS.map((label, i) => {
              const s = i + 1; const active = s === step && step <= TOTAL; const done = stepDone(s);
              return (
                <Fragment key={label}>
                  {i > 0 && <div className={`mt-4 h-px min-w-[16px] flex-1 ${stepDone(i) ? "bg-[var(--finevu-orange)]" : "bg-[#e8e7e2]"}`} />}
                  <div className="flex flex-col items-center gap-2 md:min-w-[90px]" aria-current={active ? "step" : undefined}>
                    <span className={`flex size-8 items-center justify-center rounded-[16px] border-2 ${done ? "border-[var(--finevu-orange)] bg-[var(--finevu-orange)]" : active ? "border-[var(--finevu-orange)]" : "border-[#e8e7e2]"}`}>
                      {done ? <Check className="h-[15px] w-[15px] text-white" strokeWidth={2.5} /> : <span className={`text-[13px] font-bold leading-[19.5px] ${active ? "text-[var(--finevu-orange)]" : "text-[#9a9da5]"}`}>{s}</span>}
                    </span>
                    <span className={`text-center md:whitespace-nowrap text-[11px] font-medium leading-[16.5px] ${active ? "text-[#1d1d1f]" : "text-[#9a9da5]"}`}>{label}</span>
                  </div>
                </Fragment>
              );
            })}
          </div>
          <span className="shrink-0 self-center whitespace-nowrap rounded-[8px] border border-[var(--finevu-orange)] bg-[#fff1e8] px-[15px] py-[9px] text-[12px] font-bold leading-[18px] text-[var(--finevu-orange)] md:self-start">$250 AUD · Paid Today</span>
        </div>

        {/* body */}
        <div className="min-h-[340px] px-6 py-8 md:px-9 md:py-10">
          {step === 1 && (
            <div>
              <h3 className="text-[22px] font-semibold text-[#1d1d1f]">Which FineVu are we fitting?</h3>
              <p className="mt-2 max-w-[600px] text-[18px] leading-[1.6] text-[#6e6e73]">Both models are front-and-rear systems with the hardwire kit and power cable included in the box — so everything your installer needs arrives with your camera.</p>
              <span className={FLABEL} id="wiz-model-label">Your model<RequiredDot /></span>
              <div className="grid gap-3.5 sm:grid-cols-2" role="group" aria-labelledby="wiz-model-label">
                {[{ v: "GX4K", d: "4K UHD front + Full HD rear · Sony STARVIS · 128GB card & hardwire kit included" }, { v: "GX35", d: "2K QHD front + Full HD rear · Sony STARVIS 2 · 64GB card & hardwire kit included" }].map((m) => (
                  <button key={m.v} type="button" aria-pressed={form.model === m.v} onClick={() => { set("model", m.v); setHint({ msg: "", cls: "" }); }} className={`relative rounded-[12px] border-[1.5px] px-5 py-[18px] text-left transition-colors ${form.model === m.v ? "border-[var(--finevu-orange)] bg-[#fef2e5]" : "border-[#e7e7ea] hover:border-[#9c9ca3]"}`}>
                    <span className="block text-[.95rem] font-semibold text-[#1d1d1f]">{m.v}</span>
                    <small className="mt-1.5 block text-[.8rem] leading-[1.5] text-[#6e6e73]">{m.d}</small>
                    {form.model === m.v && <span className="absolute right-4 top-4 h-2.5 w-2.5 rounded-full bg-[var(--finevu-orange)]" />}
                  </button>
                ))}
              </div>
              {invalid.model && <p className={ERR}>Select the FineVu model we’re fitting.</p>}
              <div className="mt-6 rounded-[12px] bg-[#f7f7f7] px-5 py-4 text-[.85rem] leading-[1.6] text-[#6e6e73]">
                <b className="text-[#1d1d1f]">Every booking is a full professional hardwire installation — $250 flat.</b> Front and rear cameras fitted, wired to the fuse box for parking mode and battery protection, configured and tested. Prefer plug-in power for driving-only recording? That’s a simple DIY setup with the included power cable — no booking needed.
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 className="text-[22px] font-semibold leading-[33px] text-[#1d1d1f]">Where should we come to you?</h3>
              <div className="mt-6 grid gap-4 sm:grid-cols-2" role="group" aria-label="Installation location">
                {[{ v: "Home", t: "At home", icon: Home }, { v: "Workplace", t: "At my workplace", icon: Briefcase }].map((p) => {
                  const sel = form.place === p.v; const Ico = p.icon;
                  return (
                    <button key={p.v} type="button" aria-pressed={sel} onClick={() => { set("place", p.v); setHint({ msg: "", cls: "" }); }} className={`flex flex-col items-center gap-3 rounded-[14px] border-2 px-[26px] py-[30px] transition-colors ${sel ? "border-[var(--finevu-orange)] bg-[#fff1e8]" : "border-[#e8e7e2] bg-white hover:border-[#9c9ca3]"}`}>
                      <Ico className={`h-7 w-7 ${sel ? "text-[var(--finevu-orange)]" : "text-[#9a9da5]"}`} strokeWidth={1.75} />
                      <span className="text-[16px] font-semibold leading-[24px] text-[#1d1d1f]">{p.t}</span>
                      <span className={`flex size-[22px] items-center justify-center rounded-[11px] border-2 ${sel ? "border-[var(--finevu-orange)] bg-[var(--finevu-orange)]" : "border-[#e8e7e2]"}`}>
                        {sel && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
              {invalid.place && <p className={ERR}>Choose whether we come to your home or your workplace.</p>}
              <div className="mt-8">
                <label htmlFor="street" className={FIELD_LABEL}>Street address<RequiredDot /></label>
                <AddressAutocomplete
                  id="street"
                  required
                  className={INPUT}
                  placeholder="Start typing your address…"
                  value={form.street}
                  onChange={(v) => set("street", v)}
                  onSelect={(p) => {
                    setForm((f) => ({
                      ...f,
                      street: p.street || f.street,
                      suburb: p.suburb || f.suburb,
                      stateAu: STATES.includes(p.state) ? p.state : f.stateAu,
                      postcode: p.postcode || f.postcode,
                    }));
                    setHint({ msg: "", cls: "" });
                  }}
                />
                {invalid.street && <p className={ERR}>Enter your street address.</p>}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-4">
                <div className="sm:col-span-2"><label htmlFor="wiz-suburb" className={FIELD_LABEL}>Suburb<RequiredDot /></label><input id="wiz-suburb" aria-required="true" name="suburb" autoComplete="address-level2" className={INPUT} placeholder="Melbourne" aria-invalid={invalid.suburb || undefined} aria-describedby={invalid.suburb ? "wiz-suburb-err" : undefined} value={form.suburb} onChange={(e) => set("suburb", e.target.value)} />{invalid.suburb && <p id="wiz-suburb-err" className={ERR}>Enter your suburb.</p>}</div>
                <div><label htmlFor="wiz-state" className={FIELD_LABEL}>State<RequiredDot /></label><select id="wiz-state" aria-required="true" name="state" autoComplete="address-level1" className={INPUT} aria-invalid={invalid.stateAu || undefined} aria-describedby={invalid.stateAu ? "wiz-state-err" : undefined} value={form.stateAu} onChange={(e) => set("stateAu", e.target.value)}><option value="">State</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>{invalid.stateAu && <p id="wiz-state-err" className={ERR}>Choose your state.</p>}</div>
                <div><label htmlFor="wiz-postcode" className={FIELD_LABEL}>Postcode<RequiredDot /></label><input id="wiz-postcode" aria-required="true" name="postcode" autoComplete="postal-code" className={INPUT} placeholder="3000" inputMode="numeric" maxLength={4} aria-invalid={invalid.postcode || undefined} aria-describedby={invalid.postcode ? "wiz-postcode-err" : undefined} value={form.postcode} onChange={(e) => set("postcode", e.target.value.replace(/\D/g, "").slice(0, 4))} />{invalid.postcode && <p id="wiz-postcode-err" className={ERR}>Enter a 4-digit postcode.</p>}</div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h3 className="text-[22px] font-semibold text-[#1d1d1f]">Choose a date and time</h3>
              <p className="mt-2 max-w-[600px] text-[18px] leading-[1.6] text-[#6e6e73]">Select a date that suits you, then whether you’d prefer a morning or afternoon appointment. Only dates and times our installers are actually free are shown. Most installations take 60–90 minutes, and your installer will call ahead on the day to confirm their arrival time.</p>
              <span className={FLABEL} id="wiz-date-label">Date<RequiredDot /></span>
              {avail.status === "error" ? (
                <p className="text-[15px] leading-[1.6] text-[#D93816]">
                  We couldn’t load available installation dates just now. Please try again in a moment, or call{" "}
                  <a href="tel:1800818288" className="font-semibold underline">1800 818 288</a> and we’ll book you in.
                </p>
              ) : (
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2" role="group" aria-labelledby="wiz-date-label" aria-busy={avail.status === "loading"}>
                  {DOWS.map((d) => <div key={d} aria-hidden="true" className="pb-1 text-center text-[11px] font-semibold uppercase text-[#9c9ca3]">{d}</div>)}
                  {days.map((d, i) => {
                    const selected = date?.getTime() === d.date.getTime();
                    const full = d.date.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
                    return (
                      <button key={i} type="button" disabled={d.disabled} aria-pressed={selected} aria-label={full}
                        onClick={() => {
                          setDate(d.date); setDateLabel(full);
                          // Times belong to a date, so a new date invalidates the choice.
                          set("slot", null); setSlotLabel("");
                          setHint({ msg: "", cls: "" });
                        }}
                        className={`flex flex-col items-center rounded-[10px] border-[1.5px] py-2 text-[.88rem] transition-colors ${d.disabled ? "cursor-not-allowed border-transparent text-[#d4d4d8]" : selected ? "border-[var(--finevu-orange)] bg-[#fef2e5] text-[var(--finevu-orange)]" : "border-[#e7e7ea] text-[#1d1d1f] hover:border-[#9c9ca3]"}`}>
                        <span className="text-[.6rem] uppercase text-[#9c9ca3]">{d.month}</span>{d.day}
                      </button>
                    );
                  })}
                </div>
              )}
              {invalid.date && <p className={ERR}>Select a date.</p>}
              {/* FA-30. Deliberately NOT month navigation. The grid is sized to the furthest
                  day GHL is offering, so a "next month" arrow could only ever page into
                  empty space — it would look like more availability and deliver none.
                  Naming the end of the window, and the way to book past it, is the honest
                  version of the same affordance. */}
              {avail.status === "ready" && lastBookable && (
                <p className="mt-3 text-[13px] leading-[1.6] text-[#6e6e73]">
                  Showing every date our installers are free, through {lastBookable}. Need a
                  later booking? Call{" "}
                  <a href="tel:1800818288" className="font-semibold text-[var(--finevu-orange)]">1800 818 288</a>.
                </p>
              )}
              {avail.status === "loading" && (
                <p className="mt-3 text-[14px] text-[#6e6e73]">Loading available dates…</p>
              )}
              {avail.status !== "error" && (
                <>
                  <span className={FLABEL} id="wiz-slot-label">Preferred time<RequiredDot /></span>
                  {!date ? (
                    <p className="text-[14px] text-[#6e6e73]">Choose a date to see what’s available.</p>
                  ) : slotOptions.length === 0 ? (
                    <p className="text-[14px] text-[#6e6e73]">Nothing left on that date — please choose another.</p>
                  ) : (
                    /* Two wide buttons rather than the old chip grid: there are at most two
                       options, and the hour range has to fit on the button. */
                    <div className="grid gap-2.5 sm:grid-cols-2" role="group" aria-labelledby="wiz-slot-label">
                      {slotOptions.map((s) => (
                        <button key={s.value} type="button" aria-pressed={form.slot === s.value}
                          onClick={() => { set("slot", s.value); setSlotLabel(halfDayFull(s.half)); setHint({ msg: "", cls: "" }); }}
                          className={`rounded-[12px] border-[1.5px] px-4 py-3 text-left transition-colors ${form.slot === s.value ? "border-[var(--finevu-orange)] bg-[#fef2e5]" : "border-[#e7e7ea] hover:border-[#9c9ca3]"}`}>
                          <span className={`block text-[.95rem] font-semibold ${form.slot === s.value ? "text-[var(--finevu-orange)]" : "text-[#1d1d1f]"}`}>{HALF_DAY_LABEL[s.half]}</span>
                          <span className="mt-0.5 block text-[.8rem] text-[#6e6e73]">{HALF_DAY_RANGE[s.half]}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {invalid.slot && <p className={ERR}>Select a preferred time.</p>}
                </>
              )}
            </div>
          )}

          {step === 4 && (
            <div>
              <h3 className="text-[22px] font-semibold text-[#1d1d1f]">Your details</h3>
              <p className="mt-2 max-w-[600px] text-[18px] leading-[1.6] text-[#6e6e73]">Almost done. We’ll use these details to confirm your booking and for your installer to reach you on the day.</p>
              {/* Every control carries a real <label htmlFor> (FA-16). A placeholder is not
                  a label: it is unreadable to a screen reader as a name, and it vanishes the
                  moment the customer types, so anyone checking their own answers on the last
                  step before paying $250 has nothing left to check them against. */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div><label htmlFor="wiz-name" className={FIELD_LABEL}>Full name<RequiredDot /></label><input id="wiz-name" aria-required="true" aria-invalid={invalid.name || undefined} aria-describedby={invalid.name ? "wiz-name-err" : undefined} name="name" autoComplete="name" className={INPUT} placeholder="Full name" value={form.name} onChange={(e) => set("name", e.target.value)} />{invalid.name && <p id="wiz-name-err" className={ERR}>Enter your full name.</p>}</div>
                <div><label htmlFor="wiz-phone" className={FIELD_LABEL}>Mobile number<RequiredDot /></label><input id="wiz-phone" aria-required="true" aria-invalid={invalid.phone || undefined} aria-describedby={invalid.phone ? "wiz-phone-err" : undefined} name="phone" autoComplete="tel" className={INPUT} placeholder="Mobile number" inputMode="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />{invalid.phone && <p id="wiz-phone-err" className={ERR}>Enter a valid mobile number.</p>}</div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div><label htmlFor="wiz-email" className={FIELD_LABEL}>Email address<RequiredDot /></label><input id="wiz-email" aria-required="true" aria-invalid={invalid.email || undefined} aria-describedby={invalid.email ? "wiz-email-err" : undefined} name="email" autoComplete="email" className={INPUT} placeholder="Email address" inputMode="email" value={form.email} onChange={(e) => set("email", e.target.value)} />{invalid.email && <p id="wiz-email-err" className={ERR}>Enter a valid email address.</p>}</div>
                <div><label htmlFor="wiz-retailer" className={FIELD_LABEL}>Where did you purchase? <span className="font-normal text-[#9c9ca3]">(optional)</span></label><input id="wiz-retailer" name="retailer" className={INPUT} placeholder="e.g. JB Hi-Fi, Autobarn" value={form.retailer} onChange={(e) => set("retailer", e.target.value)} /></div>
              </div>
              <span className={FLABEL}>Your vehicle</span>
              <div className="grid gap-4 sm:grid-cols-3">
                <div><label htmlFor="wiz-make" className={FIELD_LABEL}>Make<RequiredDot /></label><input id="wiz-make" aria-required="true" aria-invalid={invalid.make || undefined} aria-describedby={invalid.make ? "wiz-make-err" : undefined} name="make" className={INPUT} placeholder="e.g. Toyota" value={form.make} onChange={(e) => set("make", e.target.value)} />{invalid.make && <p id="wiz-make-err" className={ERR}>Enter your vehicle make.</p>}</div>
                <div><label htmlFor="wiz-vmodel" className={FIELD_LABEL}>Model<RequiredDot /></label><input id="wiz-vmodel" aria-required="true" aria-invalid={invalid.vmodel || undefined} aria-describedby={invalid.vmodel ? "wiz-vmodel-err" : undefined} name="vehicleModel" className={INPUT} placeholder="e.g. RAV4" value={form.vmodel} onChange={(e) => set("vmodel", e.target.value)} />{invalid.vmodel && <p id="wiz-vmodel-err" className={ERR}>Enter your vehicle model.</p>}</div>
                <div><label htmlFor="wiz-year" className={FIELD_LABEL}>Year<RequiredDot /></label><input id="wiz-year" aria-required="true" aria-invalid={invalid.year || undefined} aria-describedby={invalid.year ? "wiz-year-err" : undefined} name="year" autoComplete="off" className={INPUT} placeholder="2022" inputMode="numeric" maxLength={4} value={form.year} onChange={(e) => set("year", e.target.value.replace(/\D/g, "").slice(0, 4))} />{invalid.year && <p id="wiz-year-err" className={ERR}>Enter a year between {VEHICLE_YEAR_MIN} and {maxVehicleYear}.</p>}</div>
              </div>
              <label htmlFor="wiz-notes" className={FLABEL}>Anything we should know? (optional)</label>
              <textarea id="wiz-notes" name="notes" className={`${INPUT} min-h-[88px] resize-y`} placeholder="e.g. previous dash cam to remove, apartment parking access, preferred contact time…" value={form.notes} onChange={(e) => set("notes", e.target.value)} />
            </div>
          )}

          {step === 5 && (
            <div>
              <h3 className="text-[22px] font-semibold text-[#1d1d1f]">Checkout</h3>
              <p className="mt-2 max-w-[600px] text-[18px] leading-[1.6] text-[#6e6e73]">Pay the $250 flat rate now to lock in your appointment. Your time slot is reserved while you complete payment.</p>
              <div className="mt-6 rounded-[12px] bg-[#f7f7f7] px-6 py-[22px]">
                <span className="mb-3 block text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--finevu-orange)]">Order summary</span>
                <dl className="space-y-2 text-[.88rem]">{summaryRows().map(([k, v]) => <div key={k} className="flex justify-between gap-6"><dt className="text-[#6e6e73]">{k}</dt><dd className="text-right font-medium text-[#1d1d1f]">{v}</dd></div>)}</dl>
              </div>
              {/* Terms acceptance (FA-26) — BEFORE the payment form, not beside it.
                  §5 of installation-terms.ts makes payment-at-booking a contractual term,
                  and until now nothing in the five steps linked those terms, asked for
                  agreement, or mentioned privacy, while $250 was charged against them.

                  It gates the MOUNT of BookingCheckout rather than the pay button, which
                  also means the slot hold and the Stripe session are not created until the
                  customer has actually agreed — no held slots or open checkouts behind an
                  unaccepted contract. */}
              <span className={FLABEL}>Before you pay</span>
              <div className="rounded-[12px] border border-[#e8e7e2] bg-[#fbfbfa] px-5 py-[18px]">
                <label htmlFor="wiz-terms" className="flex cursor-pointer items-start gap-3">
                  <input
                    id="wiz-terms"
                    name="termsAccepted"
                    type="checkbox"
                    checked={Boolean(acceptedAt)}
                    onChange={(e) => setAcceptedAt(e.target.checked ? new Date().toISOString() : "")}
                    className="mt-0.5 size-[18px] shrink-0 accent-[var(--finevu-orange)]"
                  />
                  <span className="text-[.88rem] leading-[1.6] text-[#1d1d1f]">
                    I have read and agree to the{" "}
                    <a href="/terms-of-service" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--finevu-orange)] underline">
                      installation terms of service
                    </a>
                    , including the cancellation and rescheduling terms, and I understand the
                    $250 installation fee is payable now.
                  </span>
                </label>
                <p className="mt-3 border-t border-[#e8e7e2] pt-3 text-[.8rem] leading-[1.6] text-[#6e6e73]">
                  We use your details to arrange and confirm your installation and to contact
                  you about your booking. See our{" "}
                  <a href="https://motoronegroup.com/privacy-policy/" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--finevu-orange)]">
                    privacy policy
                  </a>
                  .
                </p>
              </div>

              {!acceptedAt ? (
                <p className="mt-4 text-[.85rem] leading-[1.6] text-[#6e6e73]">
                  Agree to the terms above and the secure payment form will appear.
                </p>
              ) : (
                <>
              <span className={FLABEL}>Payment details</span>
              {/* Mounting this takes the hold and opens the Stripe session — see
                  BookingCheckout. It supplies its own pay button, which is why the
                  wizard's footer hides one on this step. */}
              <BookingCheckout
                payload={{
                  model: form.model ?? "", street: form.street, suburb: form.suburb,
                  stateAu: form.stateAu, postcode: form.postcode, slot: form.slot ?? "",
                  name: form.name, phone: form.phone, email: form.email,
                  make: form.make, vmodel: form.vmodel, year: form.year,
                  retailer: form.retailer, notes: form.notes,
                  botcheck,
                  termsAcceptedAt: acceptedAt,
                }}
                onPaid={paid}
                onSlotTaken={slotTaken}
              />
                </>
              )}
            </div>
          )}

          {step === 6 && (
            <div className="py-[22px] text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--finevu-orange)] text-white"><Check className="h-7 w-7" strokeWidth={2.4} /></div>
              {/* Two states, and the difference is real rather than cosmetic. Stripe's
                  onComplete means the money cleared; it does NOT mean the appointment was
                  promoted — checkout.session.completed does that, and it lands a beat
                  later. useBookingConfirmation polls until it has, so the page only
                  claims a confirmed booking once the server says so. */}
              <h3 className="text-[22px] font-semibold text-[#1d1d1f]">{confirmed ? "Booking confirmed" : "Payment received"}</h3>
              {/* normal-case on the reference is load-bearing: it is the GHL appointment
                  id, which is case-sensitive. Letting the surrounding `uppercase` style
                  it would print a string that matches nothing when a customer quotes it
                  to support. */}
              <div className="my-3.5 text-[.78rem] font-semibold uppercase tracking-[0.08em] text-[var(--finevu-orange)]">Ref <span className="normal-case tracking-normal">{ref}</span> · Paid</div>
              <p className="mx-auto max-w-[520px] text-[.92rem] leading-[1.7] text-[#6e6e73]">
                {confirmed
                  ? "Thank you — your payment of $250.00 AUD has been received and your installation is locked in. Your confirmation and tax receipt are on their way to your email, and your installer will call ahead on the day. Please have your FineVu and all in-box accessories, including the hardwire kit, with the vehicle."
                  : "Thank you — your payment of $250.00 AUD has been received and your time slot is reserved. We’re confirming your appointment now; your booking confirmation and tax receipt are on their way to your email, and your installer will call ahead on the day. Please have your FineVu and all in-box accessories, including the hardwire kit, with the vehicle."}
              </p>
              <div className="mx-auto mt-8 max-w-[580px] rounded-[12px] bg-[#f7f7f7] px-6 py-[22px] text-left">
                <dl className="space-y-2 text-[.88rem]">{confirmRows().map(([k, v]) => <div key={k} className="flex justify-between gap-6"><dt className="text-[#6e6e73]">{k}</dt><dd className="text-right font-medium text-[#1d1d1f]">{v}</dd></div>)}</dl>
              </div>
            </div>
          )}

          {/* Rendered unconditionally — see LiveHint. The visible line below stays guarded. */}
          <LiveHint msg={step <= TOTAL ? hint.msg : ""} cls={hint.cls} />
          {hint.msg && step <= TOTAL && <p className={`mt-3.5 text-[.83rem] font-medium ${hintColor[hint.cls]}`}>{hint.msg}</p>}
        </div>

        {/* foot */}
        {step <= TOTAL && (
          <div className="flex items-center justify-between gap-4 border-t border-[#e8e7e2] px-6 py-5 md:px-9">
            <button type="button" onClick={back} disabled={step === 1} className="rounded-full border border-[#1d1d1f] px-[19px] py-[9px] text-[12px] font-semibold uppercase leading-[18px] tracking-[0.96px] text-[#1d1d1f] transition-colors disabled:cursor-not-allowed disabled:opacity-30">← Back</button>
            {/* aria-live so advancing a step is ANNOUNCED, not just redrawn (FA-22).
                aria-current on the indicator marks where you are; without this a screen
                reader user gets no signal that Continue did anything at all. */}
            <span aria-live="polite" className="text-[13px] font-medium leading-[19.5px] text-[#9a9da5]">
              Step {step} of {TOTAL}
              <span className="sr-only">{step <= TOTAL ? ` — ${STEP_LABELS[step - 1]}` : ""}</span>
            </span>
            {/* Step 5 has no Continue button: Stripe's iframe renders its own pay button,
                and a second one outside it could only ever submit an empty form. The
                spacer keeps "Step n of 5" centred. */}
            {step === TOTAL
              ? <span aria-hidden className="w-[112px]" />
              : <button type="submit" className="cta-hover rounded-full bg-[var(--finevu-orange)] px-[18px] py-[8px] text-[12px] font-semibold uppercase leading-[18px] text-white">Continue →</button>}
          </div>
        )}
        </form>
      </div>

      {/* We Accept — payment logos */}
      <div className="mt-14 flex justify-center">
        {/* FA-36: PayPal, Shop Pay and UnionPay were removed from the artwork and this alt
            text. None of them were accepted — Shop Pay is a Shopify product and not a Stripe
            payment method at all. What ships now matches payment_method_types in
            lib/stripe.ts exactly; change one and you must change the other. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/installation/we-accept.svg" alt="We accept American Express, Mastercard, Visa and Apple Pay" width={301} height={48} className="h-12 w-auto" />
      </div>
    </div>
  );
}

/**
 * `onEnquire` opens the fitment enquiry (rendered over the map by ServiceArea) with the
 * postcode the result was computed for; `onReset` closes it when the result goes stale.
 */
function PostcodeCheck({ enquiring, onEnquire, onReset }: { enquiring: boolean; onEnquire: (pc: string) => void; onReset: () => void }) {
  const [pc, setPc] = useState("");
  const [result, setResult] = useState<Coverage>({ msg: "", cls: "" });
  const [checking, setChecking] = useState(false);
  const [checkedPc, setCheckedPc] = useState("");

  async function run() {
    if (!/^\d{4}$/.test(pc)) { setResult({ msg: COVERAGE_MESSAGES.invalid, cls: "err" }); return; }
    setChecking(true);
    const rows = await loadPostcodeRows();
    setChecking(false);
    // Unlike the wizard, the checker reports the outage rather than silently falling back
    // to the coarse range table — it exists to give a precise answer or none at all.
    if (!rows) { setResult({ msg: COVERAGE_MESSAGES.unavailable, cls: "err" }); return; }
    setCheckedPc(pc);
    onReset();
    setResult(resolveCoverage(pc, rows));
  }

  return (
    <>
      <div className="mt-5 flex gap-3">
        <input value={pc} onChange={(e) => { setPc(e.target.value.replace(/\D/g, "").slice(0, 4)); if (result.msg) { setResult({ msg: "", cls: "" }); onReset(); } }} onKeyDown={(e) => e.key === "Enter" && run()} placeholder="Enter your postcode" inputMode="numeric" maxLength={4} autoComplete="postal-code" className="w-full flex-1 rounded-[8px] border border-[#e8e7e2] bg-[#f6f6f6] px-[15px] py-3 text-[15px] text-[#1d1d1f] outline-none transition-colors placeholder:text-[#17181b]/50 focus:border-[var(--finevu-orange)]" aria-label="Enter your postcode" />
        <button type="button" onClick={run} disabled={checking} className="cta-hover w-[166px] shrink-0 rounded-full bg-[var(--finevu-orange)] py-3 text-[14px] font-semibold uppercase leading-[20px] text-white disabled:opacity-70">{checking ? "Checking…" : "Check"}</button>
      </div>
      {/* Same silent-message problem as the wizard hint: the checker's whole output is this
          one line, so without a live region pressing Check announces nothing. */}
      <LiveHint {...result} />
      {result.msg && <p className={`mt-3.5 text-[.83rem] font-medium ${hintColor[result.cls]}`}>{result.msg}</p>}
      {result.enquire && !enquiring && (
        <button type="button" onClick={() => onEnquire(checkedPc)} className="cta-hover mt-4 rounded-full border border-[var(--finevu-orange)] px-[22px] py-2.5 text-[13px] font-semibold uppercase leading-[20px] text-[var(--finevu-orange)] transition-colors hover:bg-[#fff1e8]">Ask About Fitment Options</button>
      )}
    </>
  );
}

// Fitment enquiry for postcodes outside the installer network (monday 13122278576).
// Some of those areas can still be fitted, just not at the flat installation rate, so this
// collects enough to quote. Copy is PROPOSED pending Tony's approval — see
// COVERAGE_MESSAGES.notServicedCheck.
//
// Unlike main's client-preview copy (UI only), this one SENDS: it posts through
// submitForm() → /api/contact like /contact does, so it inherits the honeypot, Turnstile
// and the per-IP rate limit, lands in CONTACT_TO_EMAIL, and is copied into GHL via
// formType "fitment" once GHL_WEBHOOK_FITMENT_URL is set (email-only until then). The
// success state is shown only after the route confirms — never optimistically (CA-36).
// The field keys below are the allowlist in lib/ghlWebhook.ts; rename one and it silently
// stops reaching the CRM.
function FitmentEnquiry({ postcode, onClose }: { postcode: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  // On mobile the map column stacks ABOVE the checker, so the form opens off-screen
  // behind the button that opened it. "nearest" is a no-op on desktop, where it's in view.
  useEffect(() => { ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, []);
  const [f, setF] = useState({ name: "", email: "", phone: "", postcode, make: "", vmodel: "", year: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [botcheck, setBotcheck] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    if (!f.name.trim()) return setError("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setError("Please enter a valid email address.");
    if (!/^[\d\s+()-]{8,}$/.test(f.phone)) return setError("Please enter a valid phone number.");
    if (!/^\d{4}$/.test(f.postcode)) return setError(COVERAGE_MESSAGES.invalid);
    if (!f.make.trim() || !f.vmodel.trim()) return setError("Please enter your vehicle make and model.");
    if (TURNSTILE_ENABLED && !captcha) return setError("Please complete the verification below.");
    setError("");
    setStatus("sending");
    const res = await submitForm(
      {
        name: f.name.trim(),
        email: f.email.trim(),
        phone: f.phone.trim(),
        postcode: f.postcode,
        make: f.make.trim(),
        model: f.vmodel.trim(),
        year: f.year,
        message: f.message.trim(),
      },
      {
        subject: `Fitment enquiry — ${f.postcode}`,
        replyTo: f.email.trim(),
        botcheck,
        turnstileToken: captcha,
        formType: "fitment",
      },
    );
    if (res.ok) {
      setStatus("sent");
    } else {
      setStatus("idle");
      setError(res.error);
      // The token is single-use and may already be spent, so reissue one for the retry.
      setCaptcha("");
      setCaptchaReset((n) => n + 1);
    }
  }

  const CARD = "w-full scroll-mt-24 rounded-[16px] border border-[#e8e7e2] bg-[#f7f6f3] p-6 shadow-[0_4px_40px_rgba(0,0,0,0.06)]";

  if (status === "sent") {
    return (
      <div ref={ref} role="status" className={CARD}>
        <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">Enquiry sent</h3>
        <p className="mt-1 text-[14px] leading-[1.5] text-[#6e6e73]">Thanks — we’ve got your details and will be in touch within one business day.</p>
        <button type="button" onClick={onClose} className="cta-hover mt-5 rounded-full border border-[#d6d5d0] px-[22px] py-2.5 text-[13px] font-semibold uppercase leading-[20px] text-[#1d1d1f] transition-colors hover:bg-white">Close</button>
      </div>
    );
  }

  return (
    <div ref={ref} className={CARD}>
    <form onSubmit={submit} noValidate aria-labelledby="fe-title" className="grid grid-cols-1 gap-x-3 gap-y-3.5 sm:grid-cols-2">
      <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" value={botcheck} onChange={(e) => setBotcheck(e.target.value)} className="hidden" />
      <div className="mb-1 sm:col-span-2">
        <h3 id="fe-title" className="text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">Fitment enquiry</h3>
        <p className="mt-1 text-[14px] leading-[1.5] text-[#6e6e73]">Tell us about your vehicle and we’ll look into options for your area.</p>
      </div>
      <div><label htmlFor="fe-name" className={FIELD_LABEL}>Name<RequiredDot /></label><input id="fe-name" aria-required="true" className={INPUT} autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
      <div><label htmlFor="fe-email" className={FIELD_LABEL}>Email<RequiredDot /></label><input id="fe-email" aria-required="true" type="email" className={INPUT} autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
      <div><label htmlFor="fe-phone" className={FIELD_LABEL}>Phone<RequiredDot /></label><input id="fe-phone" aria-required="true" type="tel" className={INPUT} autoComplete="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></div>
      <div><label htmlFor="fe-pc" className={FIELD_LABEL}>Postcode<RequiredDot /></label><input id="fe-pc" aria-required="true" className={INPUT} inputMode="numeric" maxLength={4} autoComplete="postal-code" value={f.postcode} onChange={(e) => set("postcode", e.target.value.replace(/\D/g, "").slice(0, 4))} /></div>
      <div className="grid grid-cols-[1fr_1fr_88px] gap-3 sm:col-span-2">
        <div><label htmlFor="fe-make" className={FIELD_LABEL}>Make<RequiredDot /></label><input id="fe-make" aria-required="true" className={INPUT} placeholder="Toyota" value={f.make} onChange={(e) => set("make", e.target.value)} /></div>
        <div><label htmlFor="fe-model" className={FIELD_LABEL}>Model<RequiredDot /></label><input id="fe-model" aria-required="true" className={INPUT} placeholder="RAV4" value={f.vmodel} onChange={(e) => set("vmodel", e.target.value)} /></div>
        <div><label htmlFor="fe-year" className={FIELD_LABEL}>Year</label><input id="fe-year" className={INPUT} inputMode="numeric" maxLength={4} value={f.year} onChange={(e) => set("year", e.target.value.replace(/\D/g, "").slice(0, 4))} /></div>
      </div>
      <div className="sm:col-span-2"><label htmlFor="fe-msg" className={FIELD_LABEL}>Message <span className="font-normal text-[#9a9da5]">(optional)</span></label><textarea id="fe-msg" rows={3} className={`${INPUT} resize-y`} value={f.message} onChange={(e) => set("message", e.target.value)} /></div>
      <div className="sm:col-span-2"><Turnstile onToken={setCaptcha} resetKey={captchaReset} /></div>
      {error && <p role="alert" className="text-[.83rem] font-medium text-[#D93816] sm:col-span-2">{error}</p>}
      <div className="mt-1 flex gap-3 sm:col-span-2">
        <button type="button" onClick={onClose} className="cta-hover flex-1 rounded-full border border-[#d6d5d0] py-3 text-[14px] font-semibold uppercase leading-[20px] text-[#1d1d1f] transition-colors hover:bg-white">Cancel</button>
        <button type="submit" disabled={status === "sending"} className="cta-hover flex-[2] rounded-full bg-[var(--finevu-orange)] py-3 text-[14px] font-semibold uppercase leading-[20px] text-white disabled:opacity-70">{status === "sending" ? "Sending…" : "Send Enquiry"}</button>
      </div>
    </form>
    </div>
  );
}

// Minimum height for the form panel (~the open form plus Turnstile), so its success state
// doesn't collapse the row. The map keeps its natural height. Desktop only; on mobile they stack.
const PANEL_H = "md:min-h-[600px]";

/**
 * Map + checker. Opening the fitment enquiry slides the map out, moves the checker across
 * into the left column and brings the form in on the right; closing reverses it. All three
 * are direct grid children so `layout` can animate the checker between the two cells.
 */
function ServiceArea() {
  const [enquiryPc, setEnquiryPc] = useState<string | null>(null);
  const open = enquiryPc !== null;
  const ease = [0.22, 1, 0.36, 1] as const;
  const transition = { duration: 0.5, ease };
  return (
    <MotionConfig reducedMotion="user" transition={transition}>
      <div className="grid items-center gap-11 md:grid-cols-2 md:gap-16">
        {/* popLayout pulls the exiting panel out of flow at once, so the checker starts
            moving immediately instead of waiting for the exit to finish. */}
        <AnimatePresence mode="popLayout" initial={false}>
          {!open && (
            <motion.div key="map" layout initial={{ opacity: 0, x: -48 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -48 }} className="flex justify-center">
              <div className="relative aspect-[1102/1036] w-full max-w-[400px]">
                <Image src="/installation/aus-map.webp" alt="Map of Australia showing FineVu installation coverage" fill sizes="(max-width:768px) 80vw, 400px" className="object-contain" />
              </div>
            </motion.div>
          )}
          {/* layout="position" — the checker keeps its width, so animate position only and
              avoid the text stretching that a size animation would cause. */}
          <motion.div key="checker" layout="position">
            <h3 className="text-[22px] font-semibold leading-[33px] text-[#1d1d1f]">A growing national installer network</h3>
            <p className="mt-3.5 text-[18px] leading-[27px] tracking-[-0.4395px] text-[#5b5e66]">FineVu certified installers operate across major metropolitan areas with regional coverage expanding monthly. Enter your postcode to check availability in your area.</p>
            <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-[12px] leading-[18px] text-[#5b5e66]">
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-[5px] bg-[var(--finevu-orange)]" />Metro coverage now</span>
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-[5px] bg-[#9a9da5]" />Regional — confirmed at booking</span>
            </div>
            <PostcodeCheck enquiring={open} onEnquire={setEnquiryPc} onReset={() => setEnquiryPc(null)} />
            <p className="mt-5 text-[12px] leading-[18px] text-[#9a9da5]">Installation is not currently available in the Northern Territory.</p>
          </motion.div>
          {open && (
            <motion.div key="form" layout initial={{ opacity: 0, x: 48 }} animate={{ opacity: 1, x: 0, transition: { ...transition, delay: 0.12 } }} exit={{ opacity: 0, x: 48 }} className={`flex items-center ${PANEL_H}`}>
              <FitmentEnquiry key={enquiryPc} postcode={enquiryPc} onClose={() => setEnquiryPc(null)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default function Page() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <FullscreenHero
        id="top"
        image="/installation/hero.webp"
        stats={HERO_STATS}
        title={<>Leave the wiring to<br />the experts</>}
        subtitle="Your FineVu records straight out of the box, but full-time parking protection means hardwiring it properly into your fuse box. Our certified installers come to you, fit it cleanly, hide every cable and set it up right the first time."
        actions={
          <>
            <a href="#book" className="cta-hover rounded-full bg-[var(--finevu-orange)] px-[29px] py-[14px] text-[14px] font-semibold uppercase leading-[20px] text-white">Book Installation</a>
            <a href="#service-area" className="cta-hover rounded-full border border-white/60 bg-white/5 px-[29px] py-[14px] text-[14px] font-semibold uppercase leading-[20px] text-white transition-colors hover:bg-white/10">Check My Postcode</a>
          </>
        }
      />

      {/* Wizard */}
      <section id="book" className="scroll-mt-24 bg-white py-24 md:py-[96px]" data-nav-theme="light">
        <div className="mx-auto max-w-[1160px] px-6">
          <div className="mx-auto mb-11 max-w-[720px] text-center">
            <h2 className="text-[32px] font-semibold leading-[40px] tracking-[-0.5px] text-[#1d1d1f] md:text-[48px] md:leading-[60px]">Book your installation</h2>
            <p className="mt-4 text-[18px] leading-[27px] text-[#5b5e66]">Professional hardwire installation at your home or workplace. $250 flat rate, paid securely when you book.</p>
          </div>
          <BookingWizard />
        </div>
      </section>

      {/* Three steps */}
      <div id="how" className="scroll-mt-24">
        <Carousel
          theme="light"
          bgClassName="bg-[#f7f7f7]"
          pre="From box to windscreen. "
          post="In three steps."
          cards={THREE}
          imgAspect="1047 / 562"
          pinGutter
        />
      </div>

      {/* What's included */}
      <section className="bg-white py-24 md:py-[96px]" data-nav-theme="light">
        <div className="mx-auto max-w-[772px] px-6">
          <h2 className="mb-14 text-center text-[32px] font-semibold leading-[40px] tracking-[-0.5px] text-[#1d1d1f] md:text-[48px] md:leading-[60px]">One install. Everything covered.</h2>
          <ul className="grid gap-[24px]">
            {INCLUDED.map((it, i) => (
              <motion.li key={it.title} {...fadeUp} transition={{ duration: 0.45, delay: i * 0.05 }} className="flex items-start gap-[16px]">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[14px] bg-[var(--finevu-orange)] text-white"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>
                <div><b className="block text-[15px] font-semibold leading-[22.5px] text-[#1d1d1f]">{it.title}</b><span className="mt-1 block text-[14px] leading-[22.4px] text-[#5b5e66]">{it.sub}</span></div>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* Service area */}
      <section id="service-area" className="scroll-mt-24 bg-white pb-24 md:pb-[96px]" data-nav-theme="light">
        <div className="mx-auto max-w-[1000px] px-6">
          <h2 className="mb-11 text-center text-[32px] font-semibold leading-[40px] tracking-[-0.5px] text-[#1d1d1f] md:text-[48px] md:leading-[60px]">Installers near you. Australia-wide.</h2>
          <ServiceArea />
        </div>
      </section>

      {/* Why experts */}
      <section className="bg-[#f7f7f7] py-[70px] md:py-[90px]" data-nav-theme="light">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2 className="mb-14 text-center text-[32px] font-semibold leading-[40px] tracking-[-0.88px] text-[#1d1d1f] md:text-[44px] md:leading-[66px]">Why leave it to the experts?</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {WHY.map((w, i) => (
              <motion.div key={w.title} {...fadeUp} transition={{ duration: 0.55, delay: i * 0.08 }} className="rounded-[16px] border border-[#e8e7e2] bg-white px-[29px] py-[33px] shadow-[0px_2px_8px_rgba(0,0,0,0.04)]">
                <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#fff1e8] text-[var(--finevu-orange)]"><w.icon className="h-[22px] w-[22px]" strokeWidth={1.8} /></span>
                <h3 className="mt-5 text-[17px] font-semibold leading-[25.5px] text-[#1d1d1f]">{w.title}</h3>
                <p className="mt-2.5 text-[14px] leading-[23.1px] text-[#5b5e66]">{w.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-24 md:py-[96px]" data-nav-theme="light">
        <div className="mx-auto max-w-[800px] px-6">
          <h2 className="mb-12 text-center text-[32px] font-semibold leading-[40px] tracking-[-0.88px] text-[#1d1d1f] md:text-[44px] md:leading-[66px]">Installation questions.</h2>
          <Accordion items={FAQS} />
        </div>
      </section>

      {/* Learn more strip */}
      <LearnMoreLinks />

      {/* Fine print — copy lives in siteConfig.disclaimers */}
      <LegalDisclaimers theme="light" />

      <Footer />
    </div>
  );
}
