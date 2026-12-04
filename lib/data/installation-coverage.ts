// Canonical service-area data for the mobile installation network.
//
// This file is the ANCHOR for installation coverage, the same way lib/data/warranty.ts
// anchors the warranty and lib/data/installation-terms.ts anchors the Terms. Any page
// that describes where installation is available (/installation, /about, /services)
// must agree with this file rather than restating coverage in its own words — the two
// times a page drifted from it, CA-41 ("nationwide" on /about) and CA-45 (a Victoria-only
// workshop on /services), the page was wrong and this table was the reference.
//
// ── ONE dataset: public/installation/au-postcodes.json ───────────────────────
// 2,765 suburb-level rows, each with a per-postcode supported flag. As of 2026-07-31 this
// is the ONLY coverage data the site consults, for both the standalone postcode checker
// and the booking wizard. Both resolve through resolveCoverage() — keep it that way. If
// you add a third place that answers a coverage question, route it through here too.
//
// ── REGENERATED 2026-08-06 — the defects below are FIXED ────────────────────
// The dataset was rebuilt from scratch (commit 49e015e) against a rewritten generator,
// and re-verified against the shipped JSON on 2026-08-14. Every defect previously
// recorded here is gone. Kept as a changelog so nobody re-reports them:
//
//   • Inner-Sydney checkerboard — RESOLVED. 2000 Sydney, 2007 Ultimo, 2008 Darlington,
//     2009 Pyrmont, 2010 Surry Hills, 2011 Kings Cross, 2016 Redfern and 2017 Zetland
//     are all serviced. The old file marked Ultimo unserviced between two serviced
//     neighbours, which no polygon could produce; that was a generator bug writing
//     per-postcode failures as 0, and an unknown number of false "not serviced"
//     answers reached customers before the rebuild.
//   • 52 non-geographic postcodes flagged serviced — RESOLVED, one remains (6849
//     Perth Bc). 1314 Eastern Suburbs Mc, 1481 Hurstville Bc and 0200 Anu now read
//     unserviced. Harmless either way; nobody types them.
//   • 7151 Casey (Antarctic base) and 9999 North Pole — RESOLVED, both unserviced.
//   • NT — was 49 postcodes, none serviced (the old hard block). Now covered state-wide by
//     client instruction in the generator itself (STATE_WIDE in autoxtreme-service-areas
//     scripts/merge_coverage.py, 9d7a9ab), so rebuilds keep it. See NT EXCLUSION — REMOVED.
//
// Provenance is now recorded in the file's own `note`: point-in-polygon against the
// installer map's service-area polygons with a documented NSW correction, unioned with
// the state-supplied drawings, then per-postcode overrides. ⚠️ The findings document it
// cites, docs/coverage-findings-2026-08-06.md, lives in the separate generator repo,
// autoxtreme-service-areas (github webmotoronecx/autoxtreme-service-areas), NOT in this
// one. That repo is the source: draw there, `./run.sh --full`, then copy its
// dist/au-postcodes.json over public/installation/au-postcodes.json. Confirmed by the user
// on 2026-12-04 as the correct coverage — no longer "pending an IT list".
//
// Still true, and the reason this is an ANCHOR rather than an AUTHORITY: this file is
// where coverage claims are reconciled, and pages must agree with it rather than
// restating coverage in their own words. Do not hand-edit the JSON — change the polygons,
// data/overrides.csv or STATE_WIDE in autoxtreme-service-areas and rebuild, or the next
// copy across silently reverts you. Narrowing coverage is the safe direction; do not widen it without a source.

// ── METRO_COVERAGE — COMMENTED OUT 2026-07-31, DO NOT DELETE ─────────────────
// The previous 19-range fallback table. Disabled by user decision so that au-postcodes.json
// is the single source of truth. Kept because it is the restore path if the JSON is ever
// withdrawn, and because it is the reference CA-41 (/about "nationwide") and CA-45
// (/services Victoria-only) were judged against.
//
// It was itself unsourced, and it agreed with the JSON on only 79.9% of the 2,700 non-NT
// postcodes: 106 postcodes it called metro the dataset calls unserviced, and 436 it called
// merely "regional" the dataset calls serviced. Per-range agreement ranged from 100%
// (Melbourne, Adelaide, Canberra, Ipswich) down to 44% (Wollongong) and 59% (Sunshine Coast).
//
// To restore: uncomment both blocks below and re-add the `if (!rows) return coverageMessage(pc)`
// line to resolveCoverage(). Do not "clean up" this comment — it is the only copy.
//
// /** Australian metro service areas: [postcodeFrom, postcodeTo, displayName]. */
// export const METRO_COVERAGE: readonly [number, number, string][] = [
//   [2000, 2249, "Sydney"], [2555, 2574, "Greater Sydney"], [2740, 2786, "Greater Sydney"],
//   [2500, 2530, "Wollongong"], [2250, 2330, "Newcastle & Central Coast"],
//   [2600, 2620, "Canberra"], [2900, 2920, "Canberra"], [3000, 3220, "Melbourne"],
//   [3214, 3227, "Geelong"], [3335, 3338, "Melbourne West"], [3750, 3810, "Melbourne outer"],
//   [4000, 4209, "Brisbane"], [4210, 4230, "the Gold Coast"], [4300, 4306, "Ipswich"],
//   [4500, 4521, "Moreton Bay"], [4550, 4580, "the Sunshine Coast"],
//   [5000, 5199, "Adelaide"], [6000, 6210, "Perth"], [7000, 7099, "Hobart"],
// ];
//
// /** Range-table fallback, used when the primary dataset was unavailable. */
// export function coverageMessage(pc: string): Coverage {
//   const n = parseInt(pc, 10);
//   if (isNaN(n)) return { msg: "", cls: "" };
//   if (pc.length === 4 && isExcludedPostcode(pc)) return { msg: COVERAGE_MESSAGES.excluded, cls: "err" };
//   for (const [lo, hi, name] of METRO_COVERAGE) {
//     if (n >= lo && n <= hi) return { msg: COVERAGE_MESSAGES.metro(name), cls: "ok" };
//   }
//   return { msg: COVERAGE_MESSAGES.regional, cls: "warn" };
// }

// ── NT EXCLUSION — REMOVED 2026-09-30 ─────────────────────────────────────────
// The Northern Territory used to be a hard block (EXCLUDED_STATE / isExcludedPostcode /
// isExcluded, plus the `excluded` messages): the checker refused NT postcodes and wizard
// step 2 refused NT addresses. Removed at Tony Noonan's request (monday 13122278195) — NT
// is now treated as serviceable: every NT row in au-postcodes.json is covered, generated
// state-wide by the service-areas repo. NT now resolves through the dataset like every other
// state. Note the
// commented-out METRO_COVERAGE restore path above still references isExcludedPostcode and
// COVERAGE_MESSAGES.excluded; drop those lines if it is ever restored.

export const COVERAGE_MESSAGES = {
  invalid: "Please enter a valid 4-digit Australian postcode.",
  unavailable: "Sorry, we couldn’t check availability just now — please try again.",
  /** Wizard variant of `unavailable`: never blocks, never promises. */
  unverified:
    "We couldn’t check your area just now — submit your booking and we’ll confirm availability within one business day.",
  serviced: (suburb: string, state: string) =>
    `Great — installation is available in ${suburb}, ${state}.`,
  // Fitment-enquiry copy (monday 13122278576, Tony Noonan 2026-09-24) — PROPOSED, awaiting
  // Tony's approval, incl. whether AutoXtreme can commit to "one business day". Must not
  // promise a price or that an install is possible: out-of-network fits are quoted.
  notServiced: (suburb: string, state: string) =>
    `We don’t have a certified installer in ${suburb}, ${state} yet. You can still submit your booking or ask us about fitment options, and we’ll confirm within one business day.`,
  /** Checker variant — paired with the "Ask about fitment options" enquiry form. */
  notServicedCheck: (suburb: string, state: string) =>
    `We don’t have a certified installer in ${suburb}, ${state} yet — but we may still be able to help. Send us your vehicle details and we’ll look into fitment options for your area. Installs outside our network are quoted individually.`,
  unknown:
    "Sorry, we don’t currently service that postcode. Submit a booking and we’ll confirm within one business day.",
  metro: (name: string) =>
    `Great news — certified installers service ${name}. Mobile installation is available in your area.`,
  regional:
    "You may be within our regional coverage. Submit your booking and we’ll confirm availability within one business day.",
} as const;

/** `enquire`: the checker should offer the fitment-enquiry form for this result. */
export type Coverage = { msg: string; cls: "ok" | "warn" | "err" | ""; enquire?: boolean };

/** A row of the primary dataset: [postcode, suburb, state, supportedFlag]. */
export type PostcodeRow = [string, string, string, number];

let postcodeCache: PostcodeRow[] | null = null;

/**
 * Fetch (and memoise) the coverage dataset. Returns null if it can't be loaded. With
 * METRO_COVERAGE commented out there is nothing to fall back to, so null means "we cannot
 * answer" — never "not serviced". Callers must not turn a failed fetch into a refusal.
 */
export async function loadPostcodeRows(): Promise<PostcodeRow[] | null> {
  if (postcodeCache) return postcodeCache;
  try {
    const res = await fetch("/installation/au-postcodes.json");
    if (!res.ok) return null;
    const data = (await res.json()) as { rows: PostcodeRow[] };
    postcodeCache = data.rows;
    return postcodeCache;
  } catch {
    return null;
  }
}

/**
 * The single coverage answer, used by BOTH the standalone postcode checker and the booking
 * wizard's step-2 validation. `rows: null` means the dataset could not be loaded, which
 * resolves to a non-committal "we'll confirm" — not a refusal.
 *
 * `blocking` selects the register only, not the outcome: the checker is an information
 * widget, so an unserviced suburb offers a fitment enquiry instead, while the wizard must not
 * dead-end a customer mid-booking, so the same fact is phrased as a warning they can
 * proceed past. Neither variant blocks.
 */
export function resolveCoverage(pc: string, rows: PostcodeRow[] | null, blocking = false): Coverage {
  if (!/^\d{4}$/.test(pc)) return { msg: COVERAGE_MESSAGES.invalid, cls: "err" };
  if (!rows) return { msg: COVERAGE_MESSAGES.unverified, cls: "warn" };
  const match = rows.find((r) => r[0] === pc);
  if (!match) return { msg: COVERAGE_MESSAGES.unknown, cls: "warn", enquire: !blocking };
  if (match[3]) return { msg: COVERAGE_MESSAGES.serviced(match[1], match[2]), cls: "ok" };
  return blocking
    ? { msg: COVERAGE_MESSAGES.notServiced(match[1], match[2]), cls: "warn" }
    : { msg: COVERAGE_MESSAGES.notServicedCheck(match[1], match[2]), cls: "warn", enquire: true };
}
