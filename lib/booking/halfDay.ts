// The half-day the customer actually chooses.
//
// /installation step 3 used to offer on-the-hour start times straight from the GHL
// calendar. It now offers Morning or Afternoon, at the distributor's request
// (client email 2026-09-08, "we will update to AM or PM preference, not time").
//
// The change is DELIBERATELY presentation-only. A booking is still a real appointment at
// a real start time: the wizard resolves the chosen half to the earliest genuinely-free
// slot in it, and everything downstream — the hold, isSlotFree, Stripe, the webhook —
// keeps working on that ISO string exactly as before. Nothing here books a half-day.
//
// So the half is never stored or passed around. It is DERIVED from the slot wherever it
// needs to be shown (the wizard, the confirmation email), which is why there is no new
// field on BookingMetadata and no migration for bookings taken before this change.
//
// Client-safe on purpose: the wizard imports it, so it must stay free of secrets and of
// anything that would drag lib/ghl.ts (server-only) into the browser bundle. That is also
// why BOOKING_TIMEZONE lives here rather than there — see the re-export in lib/ghl.ts.

/** The zone every slot is expressed in. Matches the calendar's own timezone in GHL. */
export const BOOKING_TIMEZONE = "Australia/Melbourne";

export type HalfDay = "AM" | "PM";

export const HALF_DAYS: HalfDay[] = ["AM", "PM"];

/**
 * What the customer sees. Do NOT invent or widen these — they are a business fact, and
 * showing a window we cannot staff is exactly what this whole change avoids. If they need
 * to move, this is the only place to edit, but ask first.
 *
 * Ops approved 8:00 AM – 12:00 PM and 12:00 PM – 5:00 PM on 2026-09-10. The morning is
 * advertised from 9:00, not 8:00, DELIBERATELY: the GHL calendar's earliest start is 09:00
 * (starts run 09:00 / 10:30 / 12:00 / 13:30 / 15:00 at 90 minutes each), so an 8:00
 * appointment does not exist to be booked. Narrowing the promise to what the calendar can
 * actually deliver was chosen over widening the calendar — see the decision on 2026-09-10.
 *
 * So if the calendar's availability ever opens at 08:00, change this back to "8:00 AM".
 * The two must agree; nothing enforces that automatically.
 *
 * The 5:00 PM end already matches: the last start is 15:00 and a 90-minute job ends 16:30.
 */
export const HALF_DAY_LABEL: Record<HalfDay, string> = { AM: "Morning", PM: "Afternoon" };
export const HALF_DAY_RANGE: Record<HalfDay, string> = { AM: "9:00 AM – 12:00 PM", PM: "12:00 PM – 5:00 PM" };

/** "Morning (8:00 AM – 12:00 PM)" — the long form, for summaries and the email. */
export const halfDayFull = (h: HalfDay) => `${HALF_DAY_LABEL[h]} (${HALF_DAY_RANGE[h]})`;

// Reads the hour in the BOOKING timezone rather than the viewer's. A customer booking
// from Perth would otherwise see a 12:30 PM Melbourne slot land in the morning column.
const HOUR_FORMAT = new Intl.DateTimeFormat("en-AU", {
  hour: "numeric", hour12: false, timeZone: BOOKING_TIMEZONE,
});

/**
 * Which half of the day an ISO start time falls in. Noon starts the afternoon, matching
 * HALF_DAY_RANGE above.
 *
 * Returns null for anything unparseable rather than guessing a half — a caller showing
 * "Morning" for a time it could not read would be inventing the one fact this whole
 * change is about.
 */
export function halfOfIso(iso: string): HalfDay | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  // hour12:false can render midnight as "24" in some ICU versions; normalise it.
  const hour = Number(HOUR_FORMAT.format(d)) % 24;
  if (Number.isNaN(hour)) return null;
  return hour < 12 ? "AM" : "PM";
}
