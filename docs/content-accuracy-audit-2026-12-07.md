# Content accuracy — FULL audit — 2026-12-07

**Mode: `full`. Scope: all eight MVP pages** (`/`, `/gx4k`, `/gx35`, `/installation`,
`/warranty`, `/terms-of-service`, `/support`, `/about`) plus the files that carry their claims,
on the `staging` branch at `d64c275`.

This is the first full pass since **2026-07-27** (2026-08-05 was a full pass over non-MVP pages;
2026-08-15 was a targeted reconciliation). It supersedes the line numbers in both, and checks
everything changed since: the installation port, the $275 price, NT coverage, the fitment
enquiry and the Morning/Afternoon booking window.

Sources of truth: `docs/content-sources/gx4k.txt`, `gx35.txt`, `general.txt` (read in full,
never edited). Consistency anchors: `lib/data/warranty.ts`, `lib/data/installation-terms.ts`,
`lib/data/installation-coverage.ts` + `public/installation/au-postcodes.json`.

Change log: `docs/content-accuracy-changes.csv` — **38 new rows (CA-91 – CA-128)**, 43 existing
rows re-verified, **CA-86 moved to Applied**.

---

## Headline

1. **The tax invoice names the wrong legal entity (CA-101).** `lib/data/business.ts` says
   *"AutoXtreme Pty Ltd"* with a placeholder ABN. `general.txt:7-8` and the Terms anchor both
   name **Motor One Group Pty Ltd, trading as AutoXtreme, ABN 31 097 188 219**. The ABN is not
   a missing fact — it has been in the source since the file was created. This also changes the
   Stripe-account question: the account and GST registration must sit with Motor One Group.
2. **The price change is clean.** Every visible price is $275 inc GST and matches
   `INSTALLATION_PRICE_CENTS = 27_500`; no `$250` remains in `app/`, `lib/`, `components/`,
   `config/` (only stale comments in `.env.example:97/:188`).
3. **NT is clean.** No "NT not serviced" copy remains; 49/49 NT postcodes are serviced.
4. **Half-day booking is clean** and **CA-86 is fixed** — the "hourly 9–5 Mon–Fri" promise is gone.
5. **`/installation` still restates coverage in its own words (CA-103):** "Australia-wide", a
   fully-orange map, "expanding monthly", "Regional — confirmed at booking". The dataset serves
   1,585 of 2,765 postcodes.
6. **Firmware sections are LIVE again** on both product pages (since `68c134a`), so the
   unsourced versions/dates (CA-13) and unsourced flashing steps (CA-119) can ship.
   CLAUDE.md open item 6 ("HIDDEN") is stale.

---

## Summary — new findings

| # | Page(s) | Issue | Status |
|---|---|---|---|
| CA-91 | GX4K / GX35 | "…at 30fps across two channels" — rear is Full HD | Pending |
| CA-92 | Home / GX4K / GX35 | "2-Channel UHD/QHD" kicker reads as both channels | Pending (low) |
| CA-93 | GX4K / GX35 | "+2,325 standby hours" — source says recording hours | Pending |
| CA-94 | GX4K / GX35 | 743 / 1,129 min missing "(32GB) with no data loss" qualifier | Pending |
| CA-95 | GX4K | Heat monitoring not scoped to parking | Pending (low) |
| CA-96 | Support / About | "Every FineVu dash cam is covered" — warranty §3 limits scope | Pending |
| CA-97 | Support | "technicians … repair or replace" — §6 "at our option" | Pending |
| CA-98 | Support | "Return shipping included" — §15 reimburse | Pending |
| CA-99 | Support | "receipt" / serial — §12/§13 wording | Pending (low) |
| CA-100 | Support | Hub promises "model FAQs" that don't exist | Pending |
| CA-101 | Booking email / invoice | Wrong legal entity + placeholder ABN | Pending |
| CA-102 | Installation | Step-4 placeholder names JB Hi-Fi, Autobarn | Pending |
| CA-103 | Installation | Coverage restated: "Australia-wide", full map, "expanding monthly" | Pending |
| CA-104 | About | "across the metro areas" — under-states since NT | Pending |
| CA-105 | Installation / Home | "Everything covered" / "fully covered" vs Terms §7/§16/§19 | Pending |
| CA-106 | About | Footage "holds up … as evidence" vs Terms :630-638 | Pending |
| CA-107 | Home | Five-star rows + "the numbers prove" — no source | Pending |
| CA-108 | config (dormant) | hero.sub + brandMarquee carry false claims if revived | Pending |
| CA-109 | Nav | "2K · Best Value" | Pending (low) |
| CA-110 | GX4K / GX35 / Support | App "updates firmware / speed-cam DB" — no source | Needs approval |
| CA-111 | GX35 | "jumps to 30fps on impact" — no source | Needs approval |
| CA-112 | GX4K / GX35 | SD-slot switch, QR pairing, button layout — no source | Needs approval |
| CA-113 | GX4K / GX35 | Vehicle profile / "Hybrid" ISG low-voltage — no source | Needs approval |
| CA-114 | GX4K / GX35 | "AI Auto Night Vision" / AI exposure / GX35 "AI-controlled HDR" | Needs approval |
| CA-115 | GX4K / GX35 | Memory-allocation footnotes — no source | Needs approval |
| CA-116 | GX35 | Box render with a "4K" badge on a 2K product | Needs approval |
| CA-117 | Support | App version / size / OS minimums hard-coded | Needs approval |
| CA-118 | Support | Sends AU customers to finevu-cs@finedigital.com | Needs approval |
| CA-119 | GX4K / GX35 | Firmware flashing steps + warning — no upstream source | Needs approval |
| CA-120 | Installation / About / products | "FineVu certified installers" — Terms say AutoXtreme staff | Needs approval |
| CA-121 | Installation | "one business day" + fitment wording (awaiting Tony) | Needs approval |
| CA-122 | Installation | "One price, every install" vs out-of-network quotes | Needs approval |
| CA-123 | Installation / email | Installer "calls ahead" — no source | Needs approval (low) |
| CA-124 | Installation | "No risk…", "manufacturer warranty stay protected", "switched fuse" | Needs approval |
| CA-125 | About | "Correct AU firmware … speed-cam DB from day one" | Needs approval |
| CA-126 | Footer | autoxtreme.com.au link — not in source | Needs approval |
| CA-127 | Footer | "trusted by drivers worldwide" | Needs approval (low) |
| CA-128 | Footer | "© 2026 FINEVU" — not a legal entity, year goes stale | Needs approval (low) |

---

## Findings

### CA-101 — the tax invoice names a different entity from the contract

`lib/data/business.ts:23` / `:25` → rendered in `lib/email/bookingConfirmation.ts:88-89, :120-121`

```
current:  AutoXtreme Pty Ltd trading as FineVu Australia · ABN 00 000 000 000
replace:  Motor One Group Pty Ltd trading as AutoXtreme (FineVu Australia) · ABN 31 097 188 219
```

`general.txt:7-8`: *"FineVu Australia (Motor One Group Pty Ltd, trading as AutoXtreme) · ABN:
31 097 188 219"*. The Terms (`installation-terms.ts:18-21, :29, :42`) contract as Motor One
Group. "AutoXtreme Pty Ltd" appears in no source. Aligning the code is ours; whether the Stripe
account and `BUSINESS_GST_REGISTERED` sit with Motor One Group is an ops check (FB-01).

### CA-103 — `/installation` restates coverage in its own words

`app/installation/page.tsx:1101` headline, `:1015` map, `:1022-1026` copy + legend, `:85` FAQ

```
current:  Installers near you. Australia-wide.
          FineVu certified installers operate across major metropolitan areas with regional
          coverage expanding monthly.   [legend] Metro coverage now · Regional — confirmed at booking
replace:  Mobile installation across a growing network — enter your postcode to check your area.
          (drop the legend; neutralise the all-orange map; FAQ points to the checker + fitment form)
```

The rule (`general.txt:28-31`, `installation-coverage.ts:3-8`) is that pages defer to the
dataset. 1,585 / 2,765 postcodes are serviced (WA 131/426, QLD 219/446), so "Australia-wide" and
a full map overclaim exactly as "nationwide" did (CA-41). The checker now answers per postcode,
so "confirmed at booking" no longer describes the behaviour. Supersedes the unaddressed half of
CA-78. **CA-104** is the matching About line (`about:60` "across the metro areas").

### CA-102 — retailer names on an MVP page

`app/installation/page.tsx:687`, step 4 placeholder: `e.g. JB Hi-Fi, Autobarn` →
`e.g. store or website name`. `general.txt:101-103`: no retailer may be named anywhere.

### CA-91 / CA-92 — "two channels" at the headline resolution

`gx4k:480` "4K UHD at 30fps across two channels" / `gx35:453` "2K QHD … across two channels" →
"4K UHD front and Full HD rear at 30fps". Rear is FHD on both (`gx4k.txt:16`, `gx35.txt:16`).
CA-92 is the lower-stakes "2-Channel UHD/QHD" kicker (`page.tsx:178/:192`, `gx4k:41`, `gx35:43`).

### CA-93 / CA-94 / CA-95 — figures with the source's qualifier dropped

- `gx4k:337, :355`, `gx35:417` "+2,325 standby hours" → "+2,325 more recording hours vs standard
  parking" (`gx4k.txt:56`, `gx35.txt:62`; same reframing CA-54 fixed).
- `gx4k:111` "743 minutes … without filling the card" / `gx35:120` 1,129 → "with no data loss
  (measured on a 32GB card)" (`gx4k.txt:57`, `gx35.txt:63`).
- `gx4k:74, :116` heat power-save → add "while parked" (`gx4k.txt:35`).

### CA-96 – CA-100 — `/support` drifts from the warranty anchor

| Row | Line | current → replace | Anchor |
|---|---|---|---|
| CA-96 | support:118, about:51-52 | "Every FineVu dash cam is covered" → "…bought new in Australia from FineVu Australia or an authorised retailer…" | warranty.ts §3 :79-87 |
| CA-97 | support:121 | "Our technicians assess and repair or replace" → "We assess and, at our option, repair or replace" | §6 :171-180 |
| CA-98 | support:122 | "Return shipping included" → "Return postage covered or reimbursed" | §15 :471-487 |
| CA-99 | support:118, :120 | "receipt" → "proof of purchase"; serial "(where available)" | §12 :393, §13 :427 |
| CA-100 | support:316, :278 | "…quick start guides and model FAQs" → "Firmware, manuals and guides for your model." | hub renders no FAQs |

### CA-105 / CA-106 / CA-107 — claims the Terms don't make

- `installation:1086` "One install. Everything covered." and `page.tsx:220` "fully covered" →
  Terms §7/§16/§19 include only what's booked, allow approved extras, give no express
  workmanship cover.
- `about:35` footage "to hold up for insurance claims and as evidence" → Terms :630-638 say there
  is no such guarantee.
- `page.tsx:270-274` five-star rows and `:247` "a standard the numbers prove" — the sources
  record the SGcarmart quotes with no rating.

### CA-108 / CA-109 — dormant config, nav badge

`config/site.config.ts:223` hero.sub and `:229-239` brandMarquee render nowhere today, but carry
the CA-61 rear-STARVIS error, "BUILT-IN GPS" (false for GX35), "TRUE 4K" (GX4K only) and
"4 million+". Fix or delete before reviving. `Navigation.tsx:28` "2K · Best Value" has no basis.

### CA-110 – CA-128 — no source (Needs approval)

Each is listed in the summary with file:line in the CSV. The groups:

- **Product features with no source** (CA-110 – CA-115): in-app firmware/speed-cam updates, GX35
  30fps-on-impact, SD-slot switch / QR pairing / buttons, vehicle profile + "Hybrid" ISG, AI
  night vision / AI exposure / GX35 "AI-controlled HDR", memory-allocation footnotes. All need
  the GX4K/GX35 manuals or FineVu.
- **Artwork** (CA-116): `/gx35/box.webp` is a generated render with a "4K" badge on a 2K box.
- **App store metadata and HQ contact** (CA-117, CA-118): hard-coded version 1.1.77 / 117 MB /
  OS minimums; `finevu-cs@finedigital.com` sends AU customers to Korea HQ.
- **Firmware steps** (CA-119): flashing instructions with no upstream source, now live.
- **Installation operations** (CA-120 – CA-124): "certified installers" (Terms say AutoXtreme
  staff), the "one business day" / fitment wording awaiting Tony, "one price, every install" vs
  out-of-network quotes, "calls ahead", and absolute safety / vehicle-warranty promises
  ("switched fuse" alone is doubtful for parking mode).
- **About / footer** (CA-125 – CA-128): "correct AU firmware from day one", the
  autoxtreme.com.au link, "trusted by drivers worldwide", "© 2026 FINEVU".

---

## Existing rows — re-verified

- **Moved to Applied:** CA-86 (hourly-slot promise gone; Morning/Afternoon windows ops-approved).
- **Still reproduce, notes refreshed:** CA-01, 02, 13 (now live), 14 (+ about:156), 24, 25, 26,
  27 (+ about:156, :168), 35 (wording now "booking is confirmed instantly"), 37, 38 (support
  "Start a Warranty Claim" now → /warranty-claim), 40 (now contradicts Format Free 2.0), 53
  (+ gx4k:534), 66 (+ about:137), 68 (+ support:191), 69 (+ support:109), 70, 75 (AU handles now
  in staging config, source still says "being created"), 80 (+ about:187, staging "Where to
  Buy"), 83, 84, 85, 89.
- **Still hold (Applied):** CA-03, 05, 08, 12, 15, 28, 29, 32, 76, 79, 87, 88, 90.
- **Fixed on staging only:** CA-61 — main (production) still says rear STARVIS; ships with the
  staging → main release.
- **Re-scoped:** CA-36 (ABN exists → CA-101), CA-41 (now under-states → CA-104), CA-78 (headline
  → CA-103).

---

## ✅ Verified correct — no change needed

- **Price:** every visible mention is $275 inc GST (`installation:50, 58, 79, 84, 474, 485, 525,
  546, 703, 734, 791-792, 1064`); Stripe 27,500 AUD; email amount from `session.amount_total`.
- **NT / coverage data:** NT selectable and unblocked; 49/49 NT postcodes serviced; 1,585 of 2,765
  overall, matching `general.txt:61`.
- **Half-day:** step 3 Morning 9–12 / Afternoon 12–5, email prints the window; no copy promises an
  exact time; Terms §4/§13 "arrival window" agree.
- **Specs:** sensors (IMX515 8.5MP; STARVIS 2 IMX675 5.12MP + HDR; rear 2MP), resolutions, FOVs,
  weights/sizes, GPS (GX4K built-in, GX35 external included), dual-band Wi-Fi, supercapacitor,
  G-sensor, Format Free 2.0, memory-allocation modes by name, FVMA/LDWS, speed cameras quarterly
  (GX4K). Both `compareRows` copies are identical and match except CA-14 / CA-93.
- **Bento / disclaimers:** 3-Year Warranty [1], microSD 128GB GX4K / 64GB GX35 [2] (AU override),
  Hardwire Kit & Power Cable [3]; disclaimer order 1/2/3 intact and every sup marker maps.
- **Warranty anchor:** periods (36 months main unit + rear, 6 months accessories / microSD / GPS),
  ACL notice, §6 remedies, §24 Victoria law, contact blocks — internally consistent and match
  `general.txt`.
- **Contacts:** 1800 818 288, support@finevuaustralia.com.au, Level 9, 3 Nexus Court, Mulgrave VIC
  3170, ABN 31 097 188 219 — correct wherever shown (footer, support, warranty, Terms, email).
- **Reviews:** all three SGcarmart quotes verbatim.
- **Installation facts:** 60–90 min, mobile at home or work, pay at booking, free reschedule with
  >24h notice by phone; step 6 two-state; Terms checkbox; payment-method artwork matches `["card"]`.

---

## Not content claims, but found on the way

- **CLAUDE.md open item 6 is stale** — firmware sections are live, not hidden.
- **CLAUDE.md open item 1** treats the ABN as unknown; it is in `general.txt`.
- **`git diff main staging -- config/` is not empty** (CA-61, CA-75 socials, CP casing), contrary
  to CLAUDE.md's rule; it resolves when staging is promoted.
- `.env.example:97/:188` still say $250 (comments).
- `components/Hero.tsx` links to the deleted `/how-it-works` but is imported nowhere (dead code).

## Coverage report

**Read in full, every line:** `app/page.tsx` (336), `app/gx4k/page.tsx` (880),
`app/gx35/page.tsx` (874), `app/installation/page.tsx` (1139), `app/warranty/page.tsx` (13),
`app/terms-of-service/page.tsx` (19), `app/support/page.tsx` (391), `app/about/page.tsx` (254),
`app/layout.tsx` (75), `config/site.config.ts` (330), `config/site.config.staging.ts` (71),
`components/Footer.tsx` (152), `components/Navigation.tsx` (564), `components/LearnMoreLinks.tsx`
(61), `components/AppSupport.tsx` (216), `components/LegalDisclaimers.tsx` (65),
`lib/data/warranty.ts` (745), `lib/data/installation-terms.ts` (896),
`lib/data/installation-coverage.ts` (165), `lib/data/firmware.ts` (262), `lib/data/business.ts`
(59), `lib/stripe.ts` (184), `lib/email/bookingConfirmation.ts` (203), `lib/booking/halfDay.ts`
(70), and all four `docs/content-sources/*.txt`.

**Partial / not read:** `components/sections/FirmwareDownloads.tsx` (theme tokens :61-84
skipped), `PolicyDocument.tsx` (visible strings only), renderer components with no copy of their
own (Accordion, Carousel, BentoCard, FeatureTabs, BookingCheckout, PageHero, ProductSubNav).
**Image artwork** is checked only where already tracked (CA-26 No.1 tiles) plus the two box
renders (CA-116); text baked into other images is not verifiable from code.

**Method:** four parallel readers, one per page group, each reading its files end to end against
the sources and re-verifying every tracker row for its pages; key findings (CA-101 entity,
CA-102 placeholder, CA-91 wording, CA-103 headline, CA-13 live firmware) spot-checked directly.
