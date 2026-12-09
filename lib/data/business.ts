// Legal entity details for documents that have to name the seller — currently the
// booking confirmation / tax invoice sent after an installation payment (FB-01).
//
// Kept apart from config/site.config.ts on purpose: that file is marketing copy, this is
// the trading entity, and getting it wrong here is a compliance problem rather than a
// typo.

/**
 * The seller's ABN, from docs/content-sources/general.txt ("ABN: 31 097 188 219") and the
 * Terms anchor (installation-terms.ts §1). CA-101.
 *
 * For a sale over $82.50 including GST the ATO requires a tax invoice to carry the
 * seller's identity and ABN, and $275 is well over that. An ABN is public, not a secret,
 * so it lives in code; BUSINESS_ABN can still override it per environment. Set the same
 * value on the Stripe account so Stripe's own receipt matches ours.
 */
export const BUSINESS_ABN = "31 097 188 219";

/** The old placeholder. Kept only so abnIsPlaceholder() can catch an env var still set to it. */
export const ABN_PLACEHOLDER = "00 000 000 000";

export const BUSINESS = {
  /**
   * The entity the customer contracts with and pays: Motor One Group Pty Ltd, trading as
   * AutoXtreme, operating FineVu Australia (general.txt:7-8; installation-terms.ts §1-2).
   * Until 2026-12-08 this said "AutoXtreme Pty Ltd trading as FineVu Australia", which
   * named a different company from the one in the Terms.
   */
  legalName: "Motor One Group Pty Ltd",
  tradingAs: "AutoXtreme",
  brand: "FineVu Australia",
  abn: process.env.BUSINESS_ABN || BUSINESS_ABN,
  /**
   * Whether that entity is registered for GST — separate from holding an ABN, and
   * mandatory above $75k turnover. If it is NOT registered the invoice must not show a
   * GST line at all, so this drives the template rather than decorating it.
   */
  gstRegistered: process.env.BUSINESS_GST_REGISTERED !== "false",
  /**
   * A SINGLE address, for display and for Reply-To headers.
   *
   * CONTACT_TO_EMAIL may hold a comma-separated list (see app/api/contact/route.ts), so
   * the first entry is taken rather than the raw value — a comma-joined string rendered
   * into email copy reads as a mistake, and passing one as Reply-To is not reliably
   * parsed. Delivery to the full list is the route's job, not this constant's.
   */
  supportEmail:
    process.env.CONTACT_TO_EMAIL?.split(",")[0]?.trim() || "support@finevuaustralia.com.au",
  supportPhone: "1800 346 388",
  website: "finevuaustralia.com.au",
} as const;

/** True while the ABN is still the placeholder — used to flag invoices in dev/staging. */
export const abnIsPlaceholder = () => BUSINESS.abn === ABN_PLACEHOLDER;

/**
 * GST included in a GST-inclusive total, in cents: one eleventh, rounded to the cent.
 * Returns 0 when the entity is not GST-registered, since there is then no GST to show.
 */
export function gstComponentCents(totalCents: number): number {
  if (!BUSINESS.gstRegistered) return 0;
  return Math.round(totalCents / 11);
}

export const formatAud = (cents: number) =>
  `$${(cents / 100).toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
