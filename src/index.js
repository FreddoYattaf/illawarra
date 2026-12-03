/**
 * ILLAWARRA ESCARPMENT TRAVERSE — 364 demonstration Worker
 * Build 017 · ILLA · 2027 · DEMO · illawarra.364.digital
 * ---------------------------------------------------------------------------
 * FROM 017-2.0 THIS FILE IS THE RUN21SYD (009) WORKER, forked, so the demo has
 * RUN21SYD's full dashboard. Its config below is this event's: one race (R1,
 * Saturday 30 October 2027), distances 19 and 6, one wave each, prices from
 * KV (6KM $50, 19KM $100), TEST_PAYMENTS true — nothing is ever charged and
 * Shopify is never called. The demo's public pages, Race 1 copy and email are
 * the section at the bottom of the file ("017 · ILLAWARRA"), which also holds
 * the front door: it answers its own routes and hands the rest — the dashboard
 * above all — to RUN21SYD's router (RUN21_BASE).
 *
 * The RUN21SYD comments below are kept as they were; where they talk about
 * Shopify, the receiver Sheet or Run 21's races they describe the parent build.
 *
 * Bindings: DB illawarra-demo · KV illawarra · TIMING_DB run21syd-timing-2026
 * (read only) · REG_DB run21syd (read only) · service TIMING run21syd-timing-2026.
 * Secrets: DASH_PASSWORD, RESEND_API_KEY.
 */
const BUILD = '017-2.9';
/*
 * CHANGELOG (newest first, old entries never edited)
 *   017-2.9  4 Dec 2026  New entrants show on the Results tab (Entered · race not
 *                        started, with their camera photo) and their page says
 *                        "No results yet. Race not started." under the hero photo.
 *   017-2.8  4 Dec 2026  Email resized for 600 wide and phones: heavy Arial Black type
 *                        (no narrow Bebas), race number digits shrink on a phone.
 *   017-2.7  4 Dec 2026  Race numbers in Unbounded ExtraBold (364 Digital's font): the
 *                        email builds the number from digit images (/bibdigit/N.png);
 *                        the confirmation screen and lookup cards use the web font.
 *   017-2.6  4 Dec 2026  Confirmation email: a full-width race bib — race number, name,
 *                        distance and age group, all large.
 *   017-2.5  4 Dec 2026  Favicon (/favicon.svg, also /favicon.ico) on the public pages
 *                        and the dashboard: gold ridge line on dark green.
 *   017-2.4  4 Dec 2026  Camera (/dashboard/snap): photograph a race number on a phone,
 *                        Claude reads it, the photo becomes that runner's hero
 *                        image and the phone opens their results page. Photos in
 *                        R2 illawarra-snaps (binding SNAPS), table snaps.
 *   017-2.3  2 Dec 2026  Discounts: example code RUNSYD → TRAVERSE10.
 *   017-2.2  2 Dec 2026  Photos in the dashboard: a Photos screen (Entries group) with
 *                        every Race 1 runner's photos, live search and distance
 *                        buttons; and each runner's photos inside their details
 *                        on the Entries screen.
 *   017-2.1  2 Dec 2026  Dashboard in the Traverse's colours (green, bronze-gold,
 *                        stone) instead of 364 red. Same menu and screens.
 *   017-2.0  2 Dec 2026  Full RUN21SYD dashboard: the Worker is now the
 *                        RUN21SYD file with this event's config and the demo
 *                        pages on top. Data moved to RUN21SYD's tables.
 *   017-1.4  2 Dec 2026  Simple dashboard (replaced by 2.0).
 *   017-1.3  2 Dec 2026  Logo as a cropped PNG at /logo.png.
 *   017-1.2  2 Dec 2026  Lookup with photo banner and runner photo cards.
 *   017-1.1  2 Dec 2026  Trail-runners hero, larger logo, no camera labels.
 *   017-1.0  2 Dec 2026  Sign up, lookup, results with photos, Race 1, email.
 */

/**
 * RUN21SYD — Cloudflare Worker
 * Run 21 Sydney · Run 21 Events · three races, October to December 2026
 * run21sydney.364.digital
 * ---------------------------------------------------------------------------
 * THIS IS NOT XRACE. It started life as the XRACE Worker and the plumbing
 * survived — KV staging, the Shopify draft order, the HMAC on the webhook, the
 * localStorage cart. Everything about WHAT is being sold is different. There
 * are no shirts, no Hall of Fame, no Nippers and no ten locations.
 *
 * PAGES
 *   /              Enter — pick a distance, an entry type, which race, then who.
 *   /lookup        Public entrant search.
 *   /embed/lookup  The same widget, page furniture off, for the Shopify site.
 *   /manage        Manage my registration — change wave or drop a distance.
 *   /thanks        Where comp and test entries land. Card payers land on Shopify.
 *   /dashboard     Operator dashboard (009: Blue Lake 007's), behind the CZ26 password.
 *   /dashboard/classic  The old dashboard, kept for the rest of the season.
 *
 * THE SHAPE OF THE FORM
 *
 *   1. PICK A DISTANCE. 21 KM, 10 KM or 5 KM.
 *   2. PICK AN ENTRY TYPE. Single Entry only since 17 Nov 2026 (the Two Series
 *      Pass is off sale; the step is skipped when there is one choice).
 *   3. PICK WHICH RACE. One for a single. A Two Series Pass covers both races,
 *      so it has nothing to choose and shows them ticked and locked.
 *   4. WHO IS RUNNING. Name, gender, age group and a WAVE. No contact details —
 *      see below.
 *      Waves belong to the distance: seven in the half marathon, one each in
 *      the 10 and the 5. One wave choice covers every race on a pass.
 *   5. ENTRY PROTECTION, per entry.
 *   6. ADD ANOTHER, or go to checkout. Then a promo code and pay.
 *
 *   THE CART SURVIVES THE BACK BUTTON. The whole order is written to
 *   localStorage on every change, so somebody who reaches Shopify, remembers
 *   their partner and hits back finds their list still there. On a two-entrant
 *   order they will not type it all in again — they will give up.
 *
 * WHAT MAKES THIS BUILD DIFFERENT FROM EVERY OTHER 364 HEADLESS ONE
 *
 *   NO EMAIL IS ASKED FOR ON THIS FORM. Removed 16 September 2026, Freddo's
 *   call. Shopify's checkout collects the address and Shopify sends the
 *   confirmation; nothing ever goes out from us, so there was nothing for a
 *   second address to be for. It also ends the 422 for good: Shopify validates
 *   the domain on any email it is handed and refused the entire draft order
 *   over it, and the surest way not to be refused is not to hand it one.
 *
 *   THE ADDRESS STILL LANDS IN D1 — IT JUST ARRIVES THE OTHER WAY ROUND. The
 *   orders/paid webhook carries whatever the customer typed at Shopify's
 *   checkout, and processPaidOrder writes it onto the order and onto every
 *   entry on it. Manage my registration, the Mailchimp export and email search
 *   on the dashboard all carry on working unchanged. What moved is the SOURCE
 *   of the address, not whether there is one.
 *
 *   ONE ORDER, ONE ADDRESS. Shopify collects one email per checkout, so a
 *   parent entering themselves and two children puts the same address on all
 *   three rows. That is right: it is the person who can actually be written to,
 *   and their manage link reaches every entry they paid for.
 *
 *   COMP AND TEST ENTRIES HAVE NO ADDRESS AT ALL, because they never touch
 *   Shopify. Those rows land with the email blank, and the race office can type
 *   one in from Find someone if that entrant ever needs a manage link.
 *
 *   THE MOBILE WENT THE SAME DAY. Twenty years of events and not one
 *   race-morning text has ever been sent; broadcast SMS was considered and ruled
 *   out. A field every entrant fills in and nobody ever reads is a step in the
 *   way of a sale. The column stays in the database and on the exports — the
 *   race office can type a number onto a row — but nothing asks for one.
 *
 *   SO THE ENTRY FORM COLLECTS NO CONTACT DETAILS AT ALL. The only way to reach
 *   an entrant is the email Shopify took at the checkout.
 *
 *   BIB NUMBERS ARE NOT EMAILED. Shopify's confirmation cannot carry them and
 *   nothing here sends mail. The entrant looks their number and start wave up on
 *   Find my entry, which is a page on run21.com.au with /embed/lookup in it.
 *   That page is load-bearing now: if it is not up, an entrant has no way to
 *   find their bib.
 *
 *   ONE ENTRY BECOMES SEVERAL ROWS. A three-series pass is one thing bought and
 *   three starts run. The RECEIVER does that fan-out; this file sends the pass
 *   and the list of races and lets it. Nothing here multiplies a price by the
 *   number of races — $199 is $199 whether it covers one start or three.
 *
 * ---------------------------------------------------------------------------
 * MONEY. THE WORKER IS THE ONLY THING THAT KNOWS A PRICE.
 *
 * Pricing lives in KV; the constants below are only the seed. The dashboard's
 * Pricing panel writes over them. Shopify has NO products for any of this — the
 * Worker builds a DRAFT ORDER out of CUSTOM LINE ITEMS and sets every price
 * itself.
 *
 * EARLY BIRD IS A DATE, NOT A BUTTON. Every price has an early and a standard
 * figure and the switch is EARLY_BIRD_UNTIL. The browser is TOLD which band is
 * running; the server works it out again at checkout and the server wins. A
 * customer who left a tab open across the 1st of October pays standard.
 *
 * NO CARD FEE. Surcharging stopped being allowed in Australia, so from build
 * 2026-10-27-a the price on the form is the price paid. The fee plumbing is
 * left in place at 0 so old orders still read correctly.
 *
 * ---------------------------------------------------------------------------
 * HOW A PAYMENT LANDS IN THE SHEET
 *
 *   1. The browser posts the whole order to /api/checkout.
 *   2. The Worker recalculates every cent from KV pricing. The browser's numbers
 *      are read for NOTHING except the promo code string and which buttons were
 *      pressed.
 *   3. The full payload is stashed in KV under a fresh UUID.
 *   4. A Shopify draft order is created from custom line items with that UUID on
 *      it as the note attribute _run21syd_token.
 *   5. The customer pays on Shopify's invoice page.
 *   6. Shopify fires orders/paid at /api/shopify/webhook. The HMAC is verified
 *      against the app's client secret — an unverified body is never read.
 *   7. The customer's email is lifted off that webhook — it is the only place we
 *      ever see one — and added to the payload.
 *   8. The Worker reads the payload back out of KV and POSTs it to the receiver,
 *      which fans it out to one row per person per race and bibs every row.
 *
 *   NOTHING IS WRITTEN BEFORE THE MONEY MOVES. Abandoned carts expire out of KV
 *   after a week and the sheet never hears about them.
 *
 * ---------------------------------------------------------------------------
 * DEPLOY
 *   Workers & Pages (Build > Compute > Workers & Pages) > the run21sydney
 *   Worker > Edit code > Ctrl+A > delete > paste this whole file > Deploy.
 *   (If Deploy is greyed out: click line 1, spacebar then backspace, then Deploy.
 *   Check the version dropdown shows the new code as Active.)
 *
 *   SETTINGS > VARIABLES (plain text)
 *     WEBHOOK_URL      the receiver's /exec URL
 *     SHOPIFY_STORE    run21-australia.myshopify.com   (no https://, no slash)
 *
 *   SETTINGS > VARIABLES (click Encrypt before Save)
 *     WEBHOOK_TOKEN          RUN21SYD2026token   (17 characters, matches the
 *                            receiver's Script Property)
 *     SHOPIFY_CLIENT_ID      from the Shopify app
 *     SHOPIFY_CLIENT_SECRET  from the Shopify app — this also verifies the webhook
 *
 *   SETTINGS > BINDINGS
 *     KV namespace, Variable name: KV   (must be exactly KV)
 *     (TRAP: "Add binding" > "KV namespace" only shows a docs panel. The blue
 *     "Add Binding" button at the BOTTOM advances to the real form. Then redeploy.)
 *
 *   DOMAIN
 *     Worker > Domains > Add Domain > Custom domain > zone 364.digital >
 *     prefix run21sydney > Add > wait for Active. Test on the real tab (Visit),
 *     not Cloudflare's preview pane, with a hard refresh (Ctrl+Shift+R).
 *
 *   THE SHOPIFY APP (Dev Dashboard)
 *     Scopes: write_draft_orders, read_draft_orders, write_orders, read_orders,
 *     write_products, read_products. All six — the brief is right that a
 *     narrower set does not work for draft-order checkout.
 *     Custom distribution to run21-australia.myshopify.com.
 *
 *   THEN, IN ORDER:
 *     /api/health          -> hit this FIRST, always
 *     /api/shopify/diag    -> should report scopesOk true and name the store
 *     /api/shopify/setup   -> registers the orders/paid webhook. Run it ONCE.
 *
 * BEFORE GO-LIVE
 *   · TEST_PAYMENTS = false        DONE, 4 August 2026 — real money is possible
 *   · Delete the /api/shopify/diag and /api/shopify/setup routes
 *   · Rotate SHOPIFY_CLIENT_SECRET
 *   · Check the Shopify order confirmation email is switched ON and reads the
 *     way Run 21 want it to. It is now the ONLY thing the entrant receives —
 *     Settings > Notifications > Order confirmation in the Shopify admin.
 *   · Nothing in this build sends mail. The send-as alias line that used to sit
 *     here went with the entry form's email field on 16 September 2026.
 *
 * LOOK AND FEEL: RUN 21, matched to the live Shopify site rather than to the
 * brief's Dark Blue row. Orange #f26522 through to teal #2fae8f as one gradient
 * behind everything, white Bebas Neue on the gradient, white cards with near-
 * black Poppins inside them. Admin is the standard 364 light red. Green means
 * "a file moves" and nothing else.
 * ---------------------------------------------------------------------------
 */

// ── WHICH BUILD IS ACTUALLY RUNNING ─────────────────────────────────────────
// Bump this on every reissue. /api/health reports it, so there is never any
// argument about whether a paste actually went live — you read the stamp back
// off the running Worker instead of guessing from whether a feature appeared.
// Two rounds of "I changed it and nothing happened" is what put this here.
const BASE_BUILD = '2026-12-01-b';

/* ============================================================ CHANGELOG ====
 * What changed, newest first. One entry per build. Add a line here before
 * handing the file over — never edit an old entry.
 *
 * 2026-12-01-b · 009 · BANK RECONCILIATION. Money › Bank account gets a
 *        Reconciliation card: the statement checked against itself (each
 *        balance = previous balance + amount; opening + in − out = closing;
 *        any jump listed as a missing line) and card sales in `orders` against
 *        Shopify payouts in the bank, by month. Paste-in now treats a line as
 *        already there when date, amount and balance match, whatever the
 *        wording (CommBank's CSV and PDF word Shopify differently), and a
 *        heading row is skipped quietly. Data: the 1 Dec CommBank CSV
 *        (30 Jun–30 Nov) loaded straight into D1 — 35 new lines, the 28 already
 *        there matched exactly; 9 Oct $255.54 regrouped to Shopify sales; rule
 *        DIRECT CREDIT now → Shopify sales (was Sales, a group no line used).
 *
 * 2026-12-01-a · 009 · BANK ACCOUNT SCREEN BACK. An earlier build had a bank
 *        account page (pasted bank statement, groups, notes, rules) whose code
 *        was lost when the Worker was replaced on 27 Oct; its data stayed in
 *        D1 (ledger, ledger_cats, ledger_rules). Rebuilt on those same tables
 *        as Money › Bank account: money out / in / balance, totals by group,
 *        every line with its group and note, paste-in of new statement lines
 *        (duplicates skipped), and rules.
 *
 * 2026-11-17-b · 009 · Headline for one race: "Race Two · Sunday 6 December 2026"
 *        and "21, 10 or 5 kilometres." (Freddo's wording); "pick your races"
 *        dropped from the line under it.
 *
 * 2026-11-17-a · 009 · ONE RACE LEFT. The Two Series Pass is off sale: Single
 *        Entry is the only entry type, so the form skips the "How many races?"
 *        step. The form and checkout only offer races whose day has not
 *        passed (Race One, 15 Nov, is gone), and with one race left it is
 *        filled in. Existing Two Series Pass entries keep their name
 *        everywhere (PASS_LABELS). A cart saved in a browser before this
 *        that holds a pass or a finished race is dropped on load.
 *
 * 2026-11-10-a · 011 · BIB CODES TO THE TIMER. The timer pull now carries each
 *        starter's 5-letter bib code (bib_codes) as "Code", so the timer can read
 *        a bib by its letters when the number is half hidden.
 *
 * 2026-11-09-b · 010 · TIMER PULL. /api/export?view=timer&race=R1 (or R2) hands
 *        the My Lappy timer one race's starters, in the shape the timer reads:
 *        Race number, Distance, Start, First name, Last name, Gender, Age group,
 *        Status. Active starts only, card and comp orders (test orders never),
 *        no email, no phone. Same EXPORT_TOKEN as the Excel pull. The timer for
 *        each race day (run21syd-timing-2026 for R1, run21syd-r2-timing-2026
 *        for R2) sets REG_URL to its race and pulls every 20 seconds.
 *
 * 2026-11-09-a · 009 · FREE ORDERS FIXED. A promo code that makes the order
 *        free (e.g. a 100% code) failed with D1_ERROR NOT NULL: a free order
 *        never reaches Shopify, so it has no email, and entries.email is NOT
 *        NULL in D1. The entry now saves with a blank email (''), never a
 *        made-up one. The race office can type the address in on Entries.
 * 2026-11-04-b · 009 · COPY, NOT CSV. The Entries screen's Download button and
 *        the Wave counts, Mailchimp list, Orders and Everything buttons no
 *        longer save a CSV file. Each opens the same box as Season's export:
 *        the list ready to copy, with a Copy everything button, so it pastes
 *        straight into Excel one row per line, headings and all. The Excel
 *        link in Settings is unchanged.
 * 2026-11-04-a · 009 · BIB CODES. Freddo's 1,500 five-letter codes, one per race
 *        number 1001 to 2500, live in the D1 table bib_codes (bib, code),
 *        which the Worker creates and fills by itself the first time it is
 *        needed. The code is matched on the race number, so it follows a
 *        number wherever it goes, including a move between races. Every
 *        start-list export now has a CODE column beside BIB. A number
 *        outside 1001 to 2500 has a blank code. The MYLAPS timing and photos
 *        module reads the same table.
 * 2026-11-02-a · 009 · MOVE BETWEEN RACES. On the dashboard's Entries screen an
 *        open race now has a "Move to Race One / Race Two" button. The entrant
 *        keeps their distance and wave, gets the next race number in the other
 *        race, and no money changes hands. The old number is never reused:
 *        race_config.bib_high (added by the dashboard on first use) holds the
 *        highest number moved out, and nextBib counts above it.
 *        Not offered when the entry is already in the other race (a Two
 *        Series Pass), nor into a race whose day has already come. Every move
 *        goes in the change log.
 * 2026-10-27-a · 009 · CARD FEE REMOVED. Surcharging is no longer allowed in
 *        Australia, so the 1.5% card processing fee is gone everywhere: the
 *        order summary on the entry form, the Shopify line items, and the
 *        Card fee boxes in both dashboards. The fee is fixed at 0 in code and
 *        any rate saved in KV is ignored, so it cannot come back by a stray
 *        save. Old orders keep the fee they paid (orders.fee_cents is
 *        untouched and still shows in the downloads).
 * 2026-10-01-b · 009 · Season's Sales list now leads with the number of people who
 *        entered in each period (Sales today through All time), with the
 *        dollar value in smaller writing beside it. People count every entry
 *        except test orders, comp included; dollars are card orders only.
 * 2026-10-01-a · 009 · DASHBOARD UPGRADE. /dashboard is now Blue Lake 007's
 *        dashboard (blue lake 007 · 2.6, 28 Sep 2026) rebuilt on this build's
 *        own tables: Season (Entries, Taken, a Sales list for today,
 *        yesterday, 7, 30 and 90 days and all time, and each race), Entries,
 *        Numbers, Pricing, Discounts, Campaigns and Settings. Left out:
 *        People, Upgrades, days to the next race, Changes, Emails, FAQ and the
 *        website screens. The old dashboard moves to /dashboard/classic for the
 *        rest of the season. Campaigns needed three quiet hooks on the
 *        registration side — the entry page notes a visit on a ?door= link,
 *        checkout notes each cart, a paid order records its campaign — none
 *        of which can stop a page or an order. New tables camp_links,
 *        camp_visits, camp_carts and the column orders.door are made by the
 *        Worker on first use. Registration itself is unchanged.
 * 2026-09-16-c · Live build before 009 (no changelog before this one).
 * ======================================================================== */

// ── EVENT ───────────────────────────────────────────────────────────────────
const EVENT = {
  code: 'ILLA',
  name: 'Illawarra Escarpment Traverse',
  short: 'Illawarra Escarpment Traverse',
  client: 'Traivora',
  currency: 'AUD',
};

// ── HEADER IMAGE ────────────────────────────────────────────────────────────
// Lives in Cloudflare R2 on the shared 364 bucket, one folder per client code.
// Swap the file under the same name and the picture changes with no redeploy.
// Set HERO_IMG to '' to drop the header — the pages fall back to text.
//
// FILENAME CASE MATTERS. R2 is case-sensitive: header.JPG and header.jpg are two
// different objects. If the header does not appear, open HERO_IMG directly in a
// browser tab before you touch anything in here.
const ASSETS   = 'https://assets.364.digital/';
const HERO_IMG = ASSETS + 'run21syd/header.jpg';
const HERO_ALT = 'Runners on the Parramatta River path at Sydney Olympic Park';

// ── THE LOGO ────────────────────────────────────────────────────────────────
// Same bucket, same rule: swap the file under the same name and the logo
// changes with no redeploy.
//
// USE A PNG OR AN SVG, NOT A JPG. This sits on the gradient, so it needs a
// transparent background — a JPG carries a white box around it and there is no
// way to hide that. Export it white, because it only ever appears on the sweep.
//
// FILENAME CASE MATTERS. R2 is case-sensitive: logo.PNG and logo.png are two
// different objects. If the logo does not appear, open LOGO_IMG directly in a
// browser tab before touching anything in here.
//
// Set LOGO_IMG to '' and the header falls back to the RUN21 wordmark set in
// Bebas, which is a perfectly good stand-in — nothing breaks.
const LOGO_IMG = ASSETS + 'run21syd/logo.png';
const LOGO_H   = 46;   // height in px on a desktop; it scales down on a phone

// ── BACK TO THE MAIN SITE ───────────────────────────────────────────────────
// Somebody who lands on the entry form with a question currently has nowhere to
// go but the back button, and a back button part-way through a form is an
// abandoned entry. These are the three things they are most likely to want.
// Set any of them to '' and that link disappears.
const SITE_URL  = 'https://run21.com.au';
const FAQ_URL   = 'https://run21.com.au/pages/faq';
const CONTACT_EMAIL = 'contact@run21.com.au';

// ── WHERE "MANAGE MY REGISTRATION" LIVES ────────────────────────────────────
// The lookup card carries a button through to Manage my registration. When the
// lookup is embedded on the Shopify site that button has to leave the iframe and
// land on the SHOPIFY page holding the manage widget — not on this Worker, which
// the public never sees.
//
// Leave it as '/manage' and everything still works; it just sends people to the
// Worker's own copy of the page. Set it to the Shopify page once that page
// exists, e.g. 'https://run21.com.au/pages/manage-my-entry'.
const MANAGE_URL = '/manage';

// ── THE RACES ───────────────────────────────────────────────────────────────
// TWO RACES from 18 August 2026. The 11 October race and the Three Series Pass
// both came out together, and the two that remain were renumbered: what used to
// be Race Two is now Race One.
//
// NOTHING IN THIS FILE COUNTS TO THREE ANY MORE. Every "is this the whole
// series" test reads RACES.length rather than a literal, so adding a third race
// back is this array plus its pass and its prices — no logic changes.
//
// code is what travels in the payload and what the receiver maps to a tab. The
// tab names themselves live in the receiver and only there — this file must
// never need to know them.
const RACES = [
  { code: 'R1', name: 'Race Day', date: 'Saturday 30 October 2027', short: '30 Oct', iso: '2027-10-30' },
];
const RACE_CODES = RACES.map((r) => r.code);
function raceFor(code) { return RACES.filter((r) => r.code === code)[0] || null; }

// ── DISTANCES (the brief calls these RACE IDs) ──────────────────────────────
// km is what makes "down a distance" decidable without a lookup table.
const DISTANCES = [
  { id: '19', label: '19KM', sub: 'Stanwell Park Beach Reserve to Hopetoun Park. Hard.', sku: '19KM', km: 19 },
  { id: '6',  label: '6KM',  sub: 'Hopetoun Park, Bulli Tops. Moderate.',               sku: '6KM',  km: 6  },
];
const DISTANCE_IDS = DISTANCES.map((d) => d.id);
function distFor(id) { return DISTANCES.filter((d) => d.id === id)[0] || null; }

// ── PASSES ──────────────────────────────────────────────────────────────────
// n is how many races the entrant must pick. THE THREE SERIES PASS IS GONE —
// removed 18 August 2026 along with the October race.
//
// With two races, a Two Series Pass now covers BOTH of them, so there is nothing
// left to choose on it and the form says so rather than showing a picker with
// no decision in it. The SKU is deliberately still 2SERIES: it is what was sold
// under that name and what reconciliation runs on.
//
// 17 NOVEMBER 2026: THE TWO SERIES PASS IS OFF SALE. Race One has been run, so
// only Single Entry is sold. Entries already sold as a Two Series Pass keep
// that name through PASS_LABELS, which every screen and export reads.
const PASSES = [
  { code: '1', n: 1, label: 'Single Entry',    sub: 'One race, your pick.',            sku: '1SERIES' },
];
const PASS_CODES = PASSES.map((p) => p.code);
function passFor(code) { return PASSES.filter((p) => p.code === code)[0] || null; }
const PASS_LABELS = { '1': 'Single Entry', '2': 'Two Series Pass', '3': 'Three Series Pass' };

// Races still open for entry: race day itself included, gone the day after.
function openRaces() { const t = sydneyToday(); return RACES.filter((r) => r.iso >= t); }

// ── WAVES ───────────────────────────────────────────────────────────────────
// Per DISTANCE, not per race day. Chosen by the entrant and compulsory. The 10
// and the 5 have exactly one each — the form still shows it, because seeing the
// start time you have been given is worth more than saving a tap.
const WAVES = {
  '19': [{ wave: '07:00', target: '' }],
  '6':  [{ wave: '10:00', target: '' }],
};
function waveList(id) { return (WAVES[id] || []).map((w) => w.wave); }

const WAVE_BLURB =
  'You can choose any wave start in the half marathon — the target times are just a guide. ' +
  'The half marathon course closes at 9:00 am for runners. For walkers the course stays open until ' +
  '9:30 am. Walkers, and anyone expecting to take three hours or longer, please start in the 6:00 am ' +
  'wave. Merit prizes in the half marathon are awarded only to entrants who start in the 7:30 am wave.';

// ── OPTION LISTS ────────────────────────────────────────────────────────────
const GENDERS = ['Male', 'Female', 'X'];
const AGE_GROUPS = ['10-19', '20-29', '30-39', '40-49', '50-59', '60-69', '70-79', '80+'];

// ── PRICING SEED (KV wins the moment the dashboard saves) ───────────────────
// early and std for every distance and pass. EARLY_BIRD_UNTIL is inclusive:
// an order placed on 30 September gets the early price, one placed on the 1st
// of October does not.
const DEFAULT_PRICING = {
  surchargePct: 0,   // NO CARD FEE (Australia, Oct 2026). Do not raise.
  earlyBirdUntil: '2026-11-30',
  // The three-series column is gone with the pass. If a saved KV pricing blob
  // still has a '3' in it that is harmless — getPricing only reads the keys
  // this seed defines.
  entries: {
    '19': { '1': { early: 100, std: 100 } },
    '6':  { '1': { early: 50, std: 50 } },
  },
  protection: {
    standard:   { label: 'Standard No Refund Entry', blurb: 'Your entry is not refundable or transferable.',              sku: '',         price: 0  },
    flexible:   { label: 'Flexible entry',           blurb: 'Change your name over or move to another race.',             sku: 'FLEXI-10', price: 10 },
    refundable: { label: 'Refundable entry',         blurb: 'Pull out any time before race day and get your money back.', sku: 'FLEXI-50', price: 50 },
  },
};
const PROT_CODES = ['standard', 'flexible', 'refundable'];

// ── PAYMENTS: TEST MODE ─────────────────────────────────────────────────────
// TRUE  = no Shopify call at all. The order goes straight through the receiver
//         stamped method='test' with a TEST reference. Nothing is charged.
// FALSE = real money. A Shopify draft order is created and the customer pays.
//
// FLIPPED TO FALSE, 4 AUGUST 2026, at Freddo's request and as the brief asked —
// live payments straight away.
//
// THIS FILE CANNOT TAKE A PAYMENT ON ITS OWN. With this false, the three
// SHOPIFY_* variables MUST be set on the Worker or the entry form gets as far as
// the pay button and then says Shopify is not configured. Check /api/health
// shows shopifyStore, shopifyClientId and shopifyClientSecret all true BEFORE
// you deploy this, or the form is dead in the water.
//
// Whether a card is really charged then depends on which gateway is enabled in
// Shopify: with the Bogus Gateway on, nothing real happens and you can put a
// whole order through end to end for free. With a live provider on, it is real
// money. Shopify decides that, not this file.
//
// Set it back to true and nothing can be charged — useful for demoing the form
// to somebody with Shopify out of the way.
const TEST_PAYMENTS = true;   // 017: always. This demo never takes money.

// Shopify Admin API version. One edit here when it needs moving.
const SHOPIFY_API = '2025-01';

// How long an unpaid order sits in KV before it evaporates.
const STAGE_TTL = 60 * 60 * 24 * 7;

// Dashboard sessions.
const SESSION_TTL = 60 * 60 * 24 * 14;

// Twenty entrants in one order is a running club, not a family.
const MAX_ENTRIES = 20;

// ── SMALL HELPERS ───────────────────────────────────────────────────────────
const money = (n) => Math.round((Number(n) || 0) * 100) / 100;
const clean = (v, max) => {
  let s = String(v == null ? '' : v).replace(/[\t\r\n]+/g, ' ').trim();
  if (max && s.length > max) s = s.slice(0, max);
  return s;
};
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
const html = (body) =>
  new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// A participant's name. Letters, spaces, hyphens and apostrophes — real names
// have all four and nothing else belongs on a bib or in a CSV.
function cleanName(v) {
  return String(v == null ? '' : v)
    .replace(/[^A-Za-z\u00C0-\u024F' \-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

// THERE IS NO EMAIL VALIDATOR IN THIS FILE ANY MORE, and there should not be one
// again. The form does not ask for an address, the Worker never hands Shopify
// one, and the only address that exists arrives already typed and already
// accepted on Shopify's own checkout. Checking it again on the way in would be
// second-guessing the one system that has actually met the customer.

// ── NO CONTACT DETAILS ARE COLLECTED ON THIS FORM ──────────────────────────
// Email went on 16 September 2026; the mobile went the same day. Neither is
// asked for and neither is needed.
//
// THE MOBILE WENT BECAUSE IT WAS NEVER USED. Twenty years of events and not one
// race-morning text has ever been sent. Broadcast SMS was considered and ruled
// out. A field every entrant fills in and nobody ever reads is a step in the way
// of a sale, and the country-code picker it needed was the most fiddly control
// on the page.
//
// WHAT REPLACED BOTH: Shopify's checkout takes the email and sends the
// confirmation; the entrant reads their bib number and start wave off Find my
// entry on run21.com.au. There is no message this build needs to push at
// anybody, so there is nothing it needs an address or a number for.
//
// THE DATABASE COLUMNS STAY. entries.phone_e164 and entries.email are still
// there, still exported, still editable from the dashboard, and still searched
// by Find someone — so the race office can type a number onto a row when they
// have a reason to. Nothing is asked for; things can still be recorded.
//
// PUTTING A MOBILE FIELD BACK is a bigger job than deleting one: the E.164
// normalising, the trunk-zero stripping and the country picker all came out with
// it. The last version that had them is BUILD 2026-09-16-b.

// Today, in Sydney. The early-bird switch is a DATE, and a Worker running in
// UTC would flip it ten hours early for an Australian customer — which means
// somebody entering at 9am on 30 September in Sydney would be charged the
// standard price. Do not simplify this to toISOString().
function sydneyToday() {
  const f = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit',
  });
  return f.format(new Date());   // yyyy-mm-dd
}

// ── PAYMENT REFERENCES / IDEMPOTENCY ────────────────────────────────────────
// The reference is the idempotency key and the receiver dedupes on it: if the
// ref is already in any tab, the receiver returns ok WITHOUT writing again.
//
// For a CARD order the ref is built from the Shopify order id, which is unique
// per order and identical on every webhook retry. Shopify retries orders/paid
// on any non-200, so this is what stops somebody being entered twice.
//
// For a COMP or TEST order there is no Shopify order, so the browser mints one
// id per submission and resends it on every attempt. Anything that does not look
// like real entropy is replaced with a server-side UUID.
function paymentRef(prefix, requestId) {
  const id = clean(requestId, 60).replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  const key = id.length >= 16 ? id.slice(0, 32) : crypto.randomUUID().replace(/-/g, '').toUpperCase();
  return prefix + '-' + key;
}

// ── PRICING (KV) ────────────────────────────────────────────────────────────
async function getPricing(env) {
  let saved = null;
  try {
    const raw = env.KV ? await env.KV.get('pricing') : null;
    if (raw) saved = JSON.parse(raw);
  } catch (_) { /* a corrupt key must never take the form down */ }
  const p = JSON.parse(JSON.stringify(DEFAULT_PRICING));
  if (!saved) return p;

  // A rate saved in KV before Oct 2026 is ignored: there is no card fee.
  if (saved.earlyBirdUntil) p.earlyBirdUntil = clean(saved.earlyBirdUntil, 10);
  DISTANCE_IDS.forEach((d) => {
    PASS_CODES.forEach((k) => {
      const s = ((saved.entries || {})[d] || {})[k];
      if (!s) return;
      if (s.early != null) p.entries[d][k].early = money(s.early);
      if (s.std != null) p.entries[d][k].std = money(s.std);
    });
  });
  PROT_CODES.forEach((k) => {
    const s = (saved.protection || {})[k];
    if (s && s.price != null) p.protection[k].price = money(s.price);
  });
  return p;
}

// Which band is running right now, and what one entry costs in it. The SERVER
// decides this, always — the browser is only ever told the answer.
function bandNow(pricing) {
  return sydneyToday() <= clean(pricing.earlyBirdUntil, 10) ? 'early' : 'std';
}
function priceFor(pricing, distId, passCode, band) {
  const cell = (pricing.entries[distId] || {})[passCode];
  if (!cell) return null;
  return money(band === 'early' ? cell.early : cell.std);
}

// Everything the entry form needs to draw itself, and nothing it does not.
function publicConfig(pricing) {
  const band = bandNow(pricing);
  return {
    event: { name: EVENT.name, short: EVENT.short, client: EVENT.client, currency: EVENT.currency },
    races: openRaces(),
    distances: DISTANCES,
    passes: PASSES,
    band: band,
    earlyBirdUntil: pricing.earlyBirdUntil,
    // A flat price table the browser can look up without doing any arithmetic:
    // prices['21']['3'] is what a three-series half marathon costs today.
    prices: (() => {
      const out = {};
      DISTANCE_IDS.forEach((d) => {
        out[d] = {};
        PASS_CODES.forEach((k) => { out[d][k] = priceFor(pricing, d, k, band); });
      });
      return out;
    })(),
    protection: PROT_CODES.map((k) => ({
      code: k, label: pricing.protection[k].label,
      blurb: pricing.protection[k].blurb, price: money(pricing.protection[k].price),
    })),
    waves: WAVES,
    waveBlurb: WAVE_BLURB,
    genders: GENDERS,
    ageGroups: AGE_GROUPS,
    surchargePct: pricing.surchargePct,
    testMode: TEST_PAYMENTS,
  };
}
// ── RECEIVER — now a direct D1 call instead of an HTTP post ─────────────────
// Same name, same arguments, same return shape, so every call site in this file
// carries on unchanged: checkout, the Shopify webhook, the dashboard, manage.
async function receiver(env, payload) {
  if (!env.DB)
    return { ok: false, error: 'Registration is not connected yet. The D1 binding DB is missing on the Worker.' };

  const b = payload || {};
  const a = clean(b.action, 40);

  try {
    // No action means a paid order landing. That is the hot path.
    if (!a) return await writeOrder(env, b);

    if (a === 'validate-code') return await validateCode(env, b.code);
    if (a === 'auth-password') {
      const pw = env.DASH_PASSWORD || 'CZ26';
      return sameSecret(clean(b.password, 40), pw)
        ? { ok: true } : { ok: false, error: 'That password did not work.' };
    }
    if (a === 'manage-request') return await manageRequest(env, b.identifier);
    if (a === 'manage-load')    return await manageLoad(env, b.link);
    if (a === 'manage-change')  return await manageChange(env, b);
    if (a === 'dash-log') {
      await logChange(env, OPERATOR_LABEL, null, clean(b.logAction, 40), '', '', clean(b.detail, 2000));
      return { ok: true };
    }
    if (a === 'dash-summary')      return await dashSummary(env);
    if (a === 'dash-startlist')    return await dashStartlist(env);
    if (a === 'dash-waves')        return await dashWaves(env, b.sheet);
    if (a === 'dash-export')       return await dashExport(env);
    if (a === 'dash-mailchimp')    return await dashMailchimp(env);
    if (a === 'dash-find')         return await dashFind(env, b.q);
    if (a === 'dash-edit')         return await dashEdit(env, b);
    if (a === 'dash-withdraw')     return await dashWithdraw(env, b);
    if (a === 'dash-changes')      return await dashChanges(env, b.q);
    if (a === 'dash-codes-get')    return await dashCodesGet(env);
    if (a === 'dash-codes-set')    return await dashCodesSet(env, b.codes);
    if (a === 'dash-bib-status')   return await dashBibStatus(env);
    if (a === 'dash-bib-renumber') return await dashBibRenumber(env, b.sheet);
    if (a === 'dash-bib-run')      return await dashBibRun(env, b.sheet, b.run);
    if (a === 'dash-bib-clear')    return await dashBibClear(env, b.sheet);

    return { ok: false, error: 'Unknown action: ' + a };
  } catch (err) {
    // The callers expect an object back, never a throw. Keep that contract.
    return { ok: false, error: String((err && err.message) || err) };
  }
}

// Only ever called with 'q=<term>' by /api/lookup.
async function receiverGet(env, params) {
  if (!env.DB) return { ok: false, error: 'The D1 binding DB is missing on the Worker.' };
  try {
    return await lookup(env, new URLSearchParams(String(params || '')).get('q') || '');
  } catch (err) {
    return { ok: false, error: 'Lookup failed: ' + String((err && err.message) || err) };
  }
}

// ── D1 ENGINE ───────────────────────────────────────────────────────────────
// Names here are deliberately distinct from the ones already in this file.
// runSql not run, nowTs not now, and there is no second copy of RACES,
// DISTANCES, WAVES, clean, json, raceFor or distFor — those are yours, above.
const OPERATOR_LABEL = 'ILLA operator';
const TZ = 'Australia/Sydney';

// ALL MONEY IS INTEGER CENTS in the database. The rest of this file is in
// dollars, so the conversion happens here and nowhere else.
const cents = (v) => Math.round((Number(v) || 0) * 100);
const dollars = (c) => (Number(c) || 0) / 100;
const nowTs = () => Math.floor(Date.now() / 1000);

const all = async (env, sql, params) => (await env.DB.prepare(sql).bind(...(params || [])).all()).results || [];
const one = async (env, sql, params) => await env.DB.prepare(sql).bind(...(params || [])).first();
const runSql = async (env, sql, params) => await env.DB.prepare(sql).bind(...(params || [])).run();

// PASSES in this file is an array of objects, so a pass code becomes a label
// through passFor() rather than a lookup map.
function passLabel(code) { return PASS_LABELS[String(code || '')] || String(code || ''); }

// Sydney time for anything a human reads. The database is UTC seconds
// throughout — storing local time is how you get an hour-wide hole every April.
function sydney(ts, withTime) {
  if (!ts) return '';
  const opts = withTime
    ? { timeZone: TZ, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }
    : { timeZone: TZ, day: '2-digit', month: 'short', year: 'numeric' };
  return new Intl.DateTimeFormat('en-AU', opts).format(new Date(ts * 1000));
}
function sydneyDayStart(daysAgo) {
  return Math.floor(new Date(sydneyToday() + 'T00:00:00+11:00').getTime() / 1000) - (daysAgo * 86400);
}

// Constant-time compare, for the dashboard password and the export token.
function sameSecret(a, b) {
  const x = String(a == null ? '' : a), y = String(b == null ? '' : b);
  if (!x || !y || x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= (x.charCodeAt(i) ^ y.charCodeAt(i));
  return diff === 0;
}

// ── WRITING A PAID ORDER ────────────────────────────────────────────────────
// THE DEDUPE IS THE PRIMARY KEY. Shopify retries orders/paid on any non-200 and
// paymentRef comes from the Shopify order id, so a retry carries the identical
// reference. INSERT OR IGNORE either writes or does nothing, and meta.changes
// says which. Nothing written means a duplicate delivery: answer ok, write
// nothing, and Shopify stops retrying.
async function writeOrder(env, p) {
  const ref = clean(p.paymentRef || p.order, 80);
  if (!ref) return { ok: false, error: 'No payment reference on that order.' };
  const entries = Array.isArray(p.entries) ? p.entries : [];
  if (!entries.length) return { ok: false, error: 'That order had no entries on it.' };

  const method = ['card', 'comp', 'test'].indexOf(clean(p.method, 10)) !== -1 ? clean(p.method, 10) : 'card';
  const ts = nowTs();

  // ONE ADDRESS PER ORDER, AND IT CAME FROM SHOPIFY'S CHECKOUT. The entry form
  // does not ask for one, so this is the only email that exists: whatever the
  // customer typed when they paid, lifted off the orders/paid webhook by
  // processPaidOrder. It goes on the order AND on every entry on it, because
  // Manage my registration, the Mailchimp export and dashboard search all read
  // entries.email and none of them should have to join back to the order.
  //
  // A COMP OR TEST ORDER HAS NONE, because it never went near Shopify. Those
  // rows land with email NULL and that is correct — do not invent a placeholder,
  // because a fake address in the Mailchimp export is worse than a gap.
  const orderEmail = clean(p.buyerEmail, 120).toLowerCase() || null;

  // THE MOBILE COLUMN IS NOT ASKED FOR ANY MORE and will usually be empty. Every
  // line item is requires_shipping:false, so Shopify's checkout has no shipping
  // step and no phone box — if a number does come back on the webhook it is
  // because the customer's Shopify account already had one. Recorded if it turns
  // up, never chased, never used.
  const orderPhone = clean(p.buyerPhone, 20) || null;
  let goods = 0;
  entries.forEach((e) => { goods += cents(e.price) + cents(e.protectAmt); });

  const ins = await runSql(env,
    `INSERT OR IGNORE INTO orders
       (payment_ref, order_label, method, buyer_email, currency,
        goods_cents, discount_cents, fee_cents, amount_cents, promo_code,
        ordered_at, created_at, notes)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [ref, clean(p.order, 40), method,
     orderEmail,
     clean(p.currency, 4) || 'AUD',
     goods, cents((p.discount || {}).amount), cents(p.cardFee), cents(p.amount),
     clean((p.discount || {}).code, 40) || null,
     p.orderedAt ? Math.floor(new Date(p.orderedAt).getTime() / 1000) || ts : ts,
     ts, clean(p.notes, 500) || null]);

  if (!ins.meta.changes) {
    const had = await one(env,
      `SELECT COUNT(*) AS n FROM starts s JOIN entries e ON e.id = s.entry_id WHERE e.payment_ref = ?`, [ref]);
    return { ok: true, duplicate: true, ref, rows: (had && had.n) || 0 };
  }

  // ---- the fan-out ----
  // One entry row per person, one start row per race. A Two Series Pass is one
  // entry and two starts, taking a bib from each round's own series.
  //
  // THE ORDER ROW IS A CLAIM AND AN UNFINISHED CLAIM MUST BE RELEASED. There is
  // no transaction across the awaits below, so a failure half way would leave
  // the order row written — and Shopify's retry would see it, conclude "already
  // done", and leave somebody paid and half entered with nothing saying so. Any
  // failure deletes the order row on the way out; the cascade takes the rest.
  let rows = 0;
  try {
    for (const e of entries) {
      const who = e.participant || {};
      const dist = distFor(clean(e.raceId, 4)) ? clean(e.raceId, 4) : '21';
      const er = await runSql(env,
        `INSERT INTO entries
           (payment_ref, distance, pass, fname, lname, gender, age_group, email, phone_e164,
            protection, price_cents, protection_cents, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [ref, dist, clean(e.pass, 2) || '1',
         clean(who.firstName, 60), clean(who.lastName, 60),
         clean(who.gender, 10), clean(who.ageGroup, 10),
         orderEmail || '', orderPhone,   // entries.email is NOT NULL in D1: blank, never invented
         clean(e.protection, 20) || 'standard',
         cents(e.price), cents(e.protectAmt), ts, ts]);
      const entryId = er.meta.last_row_id;

      const races = (Array.isArray(e.races) ? e.races : []).filter((c) => RACE_CODES.indexOf(c) !== -1);
      for (const code of races) {
        // BIB ALLOCATION IS READ-THEN-WRITE AND NOT ATOMIC. Two orders in the
        // same instant read the same MAX(bib); UNIQUE(race_code,bib) refuses the
        // second, which is right — a duplicate bib is far worse than a retry —
        // so this reads again and takes the next free number.
        let placed = false;
        for (let attempt = 0; attempt < 5 && !placed; attempt++) {
          const bib = await nextBib(env, code);
          try {
            await runSql(env,
              `INSERT INTO starts (entry_id, race_code, bib, distance, wave, status, created_at, updated_at)
               VALUES (?,?,?,?,?, 'active', ?, ?)`,
              [entryId, code, bib, dist, clean(who.wave, 10), ts, ts]);
            placed = true; rows++;
          } catch (err) {
            if (String(err).indexOf('UNIQUE') === -1) throw err;
          }
        }
        if (!placed) throw new Error('Could not allocate a bib in ' + code + ' after 5 attempts.');
      }
    }
  } catch (err) {
    try { await runSql(env, `DELETE FROM orders WHERE payment_ref = ?`, [ref]); } catch (_) { /* see above */ }
    throw err;
  }
  await ndOrderLanded(env, ref, p);   // 009: Campaigns. Cannot fail the order.
  return { ok: true, ref, rows };
}

// Next bib in a round's own series. On the second run new entries jump to the
// offset and existing bibs never move, which is what the dashboard promises.
async function nextBib(env, code) {
  const cfg = await one(env, `SELECT bib_start, bib_offset, bib_run FROM race_config WHERE race_code = ?`, [code]);
  if (!cfg) return null;
  const base = cfg.bib_run === 2 ? cfg.bib_offset : cfg.bib_start;
  const top = await one(env, `SELECT MAX(bib) AS m FROM starts WHERE race_code = ? AND bib >= ?`, [code, base]);
  let m = (top && top.m) ? top.m : 0;
  // 009 (2026-11-02-a): a number taken out of this race by a move is never
  // handed out again. bib_high is the highest number ever moved out. The
  // column is added by the dashboard; until it exists this quietly does
  // nothing, so registration can never be stopped by it.
  try {
    const h = await one(env, `SELECT bib_high FROM race_config WHERE race_code = ?`, [code]);
    if (h && h.bib_high != null && h.bib_high >= base && h.bib_high > m) m = h.bib_high;
  } catch (_) { /* column not there yet */ }
  return m ? m + 1 : base;
}


// ── BIB CODES (009, 2026-11-04-a) ───────────────────────────────────────────
// One five-letter code per race number, 1001 to 2500, in order: the first five
// letters belong to 1001, the next five to 1002, and so on. Supplied by Freddo
// on 4 November 2026. They are copied into the D1 table bib_codes, which is
// what the exports and the MYLAPS timing and photos module read. This list is
// only the seed: if a code ever needs changing, change it in D1.
const BIB_CODES = [
  'PEWHRXKJWCHNECMNCRCMRCUKUWXCHUUNMPHJCRPNPXWMRKMNJMEMWNMPKMXCJPREPXUPNENXUWUURJUKMRUREJRUMJKRHNKXJWPK',
  'XWKJMUNPRUXHRENKNERJJUPNWXRWNKXCMHUKXPKENPNKRHPHREUPRKXEWXJWEUMJPRJCRMPNKRNNWHXJHXJWEXWMUCXHNPHUWXMC',
  'JPEHNUCHEWJKUKREPWJUCRKMJWJRJNHNKHMUJXHJNWMUHKJRKUWNMWXHXNEKCWNMNJEXREHEKMJCRUKUCEHEPKHEXNJRKCMNRXWK',
  'PXCPRHRKREWKWXMURUPUXKMXRWMWRXXCJKPJXWRMCJHRXJEJEPEMRJPHMKNJKJEKXUKEHRKRMWMWMWPWNPKJPUCPKWCUWUMRMHUC',
  'WNHWECHNHXNKUWRCEWMNWMUEHPNWECNPHNPUMCPUCHJPJJCMCPPWRJKCUHNHMWENPCWMEREMNCPXENHUWKHRWNMEKERCWPKPUEKU',
  'WEUHPUKURCEWUNXHURJPPRCWRJWPHPPRNKUKUMKNKCRJWWUXMHRXNWRHMJMWMWMEUWNMPRUXHKNJUPWEKHJHKRMUCHUXWHCMJEMX',
  'NXWEKREHNKMCXJNWHRUWHKHKCREWKRRWPJXRUEJXERWXNWNWHEPWJNXNXPNEEUNKHWKRNRKNMNENKMRXKUENPUWHWKUJNWCNUXHK',
  'NRJMHCUCJUCWKUMXRHNXXJWEWJKMXMCJWCPHXCNCCHUECUEJXKKHWRJHKHWKRMXMJCWEKCXHPWXKJCPRUMNMCKHNUKKJCRWRNUEC',
  'HCWHMJKWUMXJNPJRJPEJUXHWCEMPCEJXMJUEXJCMPKRWJMRXERPWPRNPWUPKHXRKNKRCNRJPCJCCJWXNUCPJNXKPERJPERCHJXNH',
  'EJHUHKNUXJNUJHPMKJWKJUJKJCUJNMRWKXKXCECWJRNCHXJXHMMRKWCHNKPWKENHRJXNENKMPKJHEWCRKRWKRHJMRKKNUHNJXUHJ',
  'JHJWJKRHRNCNMECJXUWPCRCHXPUWKCCXWECJPEUMXPCEJRMPJNEKNHKRPNCJMRWMREJHMNCUXWMUWEXUJCHRNHWXCKNKXKPPEMRM',
  'RMWKPCEXNEUNPHWUMJXHWHJUXKXMKURJXUNEJPCRNWNKXWKRJHNCWCXMJEUPKWCUCWPKWEJUCMKXCMJECRMXCNWKHCJCNHKXCWCN',
  'XEWNRWHXJNMHPENCNEKUHMNKWXNCPJJXKCPKREMERPEXNNEKMXPRPEHEJKHWUXEJEPNPKMNUJXUJPCNKNCJEPMJUCUJHRXJJHEUJ',
  'PJHCMPREKRENWRURUWXKPJCHJXWMPKEUMNEHMPMHRCPKHXJPHUERUPKKRXJXKUMWCMKPWXKJHUCNHCKMUJMWNREKXJCEXRUPCKJX',
  'KMNREWUXKUUEUNMWKMNMHXMJEHMXKMPXJCXPNJWKJXKPHXPXCPEUNWRRKWRKRPCEHKPXPWKCRPHNMUWHCMCEXXKRNPJERHWNJCXW',
  'REMRKKREWKUCHPKPUREUXWUJPEJNEKNRMNEJEPCEEXWKUJKCWXJKCKMEHWJXHRKCHHUNRKCMREPXUKWEMCPUKCXWKHRHNJCXHPNP',
  'MNPWECXNJWRKPWPUEHPCMEWUWPWUWNNCPCEUCUREKPMCEMJEPEUWEPCJUWJUPRCJENMXHJHUHPERPHRPHUHEMXWPUWNPHMNKPWPK',
  'NUENMKXWMCECXEXWPXMUWPXCRWUWJNCKJCEHCKMNEMNJWUKUMRNKUNMCHXEHNRURCHCNKHPXMPUWEPEMMJXUWCNKMCXKPKEPCMPW',
  'RKPCWXKNWEUMKPHRJKHJNMWEMWNRHPNKJKXNPUCPHWREPEHPJEWKHKMHCERJXJWRMKRHXRJUPKPNEMUEEUWPWMWMNRRUXWREXRMX',
  'XNCJPUKWUKUEKNHXCUHCUPWJECRJHRMNUPWWMJXRNJCNMJKHPKWMKNPRCNURUWJRMRUWCMXRKMUNCKUEWRMXJXERPKJRWXMXUXMU',
  'WJWEXJKHWNMUPHUWMUNWEKHEXNJEMWJPHXKHNEJPXKWCMRKJMWCEMHRNCXEKRPEHCUNRUJCKWMXXMCPNRHPHNHKHJRPUPUCJRENK',
  'HKMWUJUJHEPUPMURKRUMWXWMNCPUPXJCNJUKCEJMNPNWJMNWMNXJMHKCRCEPJWJMHNUNJNWXHMENKCXNCPWPWECHPNWMJNKCMNCR',
  'XRKEWXWPJRKXKUPPCHXUUWHUWPENMPXRJNEERUXPRKRNWWNHUMEREXWNXHWPWJXJKRWERNPNJKCWMHCPRWPRMPXPUPRUCXUPHKUH',
  'MRECMWXWRWRXWPWJCKJKUMXEUKRWEKNWMPREWXKEPRXHWXNRHNJEJCNCRNCMMPKWKKCJUCHUPEJEHMHKCNRCJHNEURCKPMEKJUPC',
  'XRMKNHPJRUHXHJUWRNPHCMHKXCEUCJXNJNXUEMRXWJXEHRKHKNWXUKNNRKPRKHNEUJWPXUCXRCMEMKUEEMCPKPMPRUCRWXPCKWEM',
  'CWUHRWHXKWPHPXUPKNKXMNECHJUXNEWUWPEPRCHURUREJUJENUNMERKXUHJCWUENUNHPCKEHXRXNHKNREXUCXPMERHEWECMJURJW',
  'UMJRJJWHCPECEWMXKEJXHKWJUKPUPMJEKPMHEKNUCKECPUCJHUCJCMCXMEWJKJUCHHWEMREPCHUNXPURWCJKRHRMXPXKEUCRXHPH',
  'CWHCWWMUWEPRXMCHPXWERWRHMXWCHNERKCNEJCMXJKWCUJRMKHEHRXUEPRNUNMWJNUMXMPMHWREJKRNKMPJPCCPWHMXWUCMEWJEC',
  'MNCKHHRECPPCHPCMUNPJREHUEPNMNWPUHEJPRPNWUWNPMXERKJPJXNCWKCPEWCKWKWPRNMRMEJPNERKMKUHEKECJPRHRUPJMJMUR',
  'KRWHPUJHKHJCNKMUCPRJKERHNNRPWJCRUCWCRHCUJPXCKWUJHKCKNJHNMHNMMREMCCXCRMWPMJWJXRKRERUNHMEHPRCERKEUJXUE',
  'WECNPCWRXWHPUCXPUNREHPNMEJWMCMPUKMCEKMNUKUCPHHENJPPNCPKPNKPMNKWRNJKWHNRECKNEKPXKERXHKNUCJPHNCPREJEPM',
  'XHKXRNXWCHNWXJHPRNHJXHKHJHKUPWURWPJHRXCWJENUXXKJHMMPCNEJURHCNJRPHWCNKWWJCMJCPWUKJEMNWKWMJKUJHJEJPCUE',
  'EURCRERCRUJNEHCXCRCJNJMKWHXURKEMPRWCHRXHXNPRNNRHKEJXNMCREHWPXPUCHWJNHXUHWPUUKXHXJRJNWPHRHEXPXKEPRJRM',
  'HWRCNKERJKENEHERXREWRWUEREPENXUEUHUUEMPWCXJPUXCPMUWMXUWXPKWCENXMKMNWNPRKJPCENEUCPUKCMJMREMMXEPHHKPNW',
  'WNXPWJMRXHUHNHPXPHXPRUEXPWRMJKXMEKRJMKJXEKEJRHKPWEUMXNREWUMWMEUHCWKHNPKJWEHCWXUCJHJNXWJRXHEMRCMPKRJM',
  'PMNHKHRXHJPCMCJMKNXNRECUKJWUNWHRXMHRXUWEMWHUNKMRHMJUJPKWKMPNRMRXRJXURNKRXCRMWMWCWKHJUHPRKWJWRXPKNMWH',
  'MCHENJKCXCUJHWRMWXUMEXWHJMNHMEXNCWHMJHKEWUNWCWHRKCEUKMNWJRNCKWNHCEMEPWMRUNXWNJEMCNHRWPMWNXUNRKHCWKHN',
  'NCRWHJMWPMRNCERXHPRWECHNMWMNECNWRNXENMWPRJWRPKNMRUXHXWJWEMKCNHXCPXPCMNUEURPCUHPKMNEPCRUKPEMEMECMPHNR',
  'PWERPPCNKCEXEHKHXKMCUWNCWJHXPRWUEKEJWREWEXUKHCNEHJECHMKHEPHUJNPCNNCEUKKHWCKWHPXEMHCPWXWKHPPJNWNKUEWX',
  'NWRUNNKXPXRCUPMHWXRJMCKNMUXUWNKXRHKJMNPURPNRXUNUCKUPRPJNJHKCCKNEUWKUMJRHMPENJUMPWREWCRHCXWCKXKUJUJXP',
  'RKCENXCMECJKHUCWRXMWWMPWJHJWPCWHNPKEXJXKKRKPXWCWJWRUKRJWJENPUEXCUNCWUJERKHXXCPKJPKNURRPWCKWKJEHCWCNR',
  'KJEHWRXRCRWJUHUHUHNCPNMCUCUCNPWEWNWNEJHMCENHJURKNCNKNHXPMCXEHJHKURXJNKMHPWHHKNCWMXWCKPKUCWHEHRCRWKEN',
  'RMUWJCWPJPCRPUJUERXHMUJEMHRUWHXUCRXNHUKRMKXCHKHXMHXJUMHJUCWREPMEMJURCPXHXEKHEHXJWJMJHWEPWURCJHRJNXNK',
  'PCJMCEUPWJUCEXKJXHXJXCPXPPMCEUJUEKREPHPUXNHXERNMNRCNUPHMNCJEJXCEPHEHJKHPREMNXRMKNKEUHPUWJRUEJMCPEUJP',
  'EXRJNENRMNEXHXUJPEWECUHRMMEUNUEXMPWMCKRPUXKRHECPCNJCURJEUMHWEMNUXXCUNURHNXRKHNMPRHXJPXRURPXMPHNNRECK',
  'RMHKJHKCPNMKNCPCEHWKNMCNWRWEHJJRUHCMJPEKJCKNWRCKERHECHXMJHNURWNEKPCNHXJECMUMERUKHXKNEKNWHMMPWCPCWUCK',
  'MJRJXXWXNKJMJMCKJRUEPKXPWEMWCXHJNUHPJKMKWUXWPPHUMREPMUPRUMWPXKUPUNRPJMJUXUREXRHRUXRKPEHRKRNMKEKNXENJ',
  'KPUEXCXJHXHNXCPHKCNMJWJNKNJMJNEHJUPJRKHWRCJMXWUKHPMPKRHNEPUXEUPNXXNXUHCUKUKJREKUUHMXWXWJMNPJUHKNUEMK',
  'RUCPCHXPWNMPREHXNJUNKMUHCXUKXJCWHEXKRPNEXJRUNWUERKRURUHWMEPEWRKJCJEJNJPENCJENRWXNHJPNCKMRMRXHJWRXKHK',
  'XKCPCHKEUNJEKEXEWPJNHXPHEJUWKMKXJCJPXWRCKUEPRCXKMHNPNHPKURHRWHMCHNEXRPJRCNCWPENJMEMWRMPHWCXPRNKECKCH',
  'UWCJEUPNKERWJWEHKRWMEJUNUEUKEJPNWUJJNCHNRCHJKMWCNUMRXMJRMHRMRHCWRWKREURMWMRJPXNCHWPNRCPJCWRWHKMKJXKE',
  'NCKRNMPUHEKPXEUNXCKNHWMNXPUMCXMCMKRHKECHPJXUPKHJWXNKJENCXPKMEUEPEXJMRWPEKCHNKRCKRWNCHNHWNWHCUCUJREHJ',
  'UMKERJHRJKHUCKJUNPJPMJUXJXHXPCMJWHMWMPJMWNWUCJRMJEHNHRMWECMNMNJHEXEXNJXJRPCCHCHCCKJHKREUEMJUNUECUEPJ',
  'PWNWUEPMHRRJXRECHEHKHXKHWRUNCUJMNRHXEKXCRKWHCHWKCXPHEPENEWPJRKXRWUENPUENJRXXEURCRMCUHXRXRCNHMUWREWEK',
  'HRNJHRHPXJPXPJNJNXCWRNWCWNHRKUKUWEXHKNKUKEXMNXUNKMHWXHRKCHJRHUPHKUKRWNWEKMPCMCXRNUJMWPMHWPHPHXUNPEWP',
  'HPXJKRJECJJMRHRCMRCNXRMWCUXKNJJCHJCJHPWPCKHXWKMHRWNXNEJHKCECNJNWPXURUJNRXEPEHNRUCJNUPENMCWUNMERCWNUH',
  'HCWEUNJHRHRXKXCRWJXJKMHXCJWEJNPMXUCKHKPCPXHJXCKWKWURXRPJNHECPJNUCEWRKUKJPUPNXCJHUWXKXJHJHPUNKEHCXJKC',
  'WPCKNCWHRNWXJNHCKNHMKCURXHPMJHHXJMRUCHMUEKEHXKNRUCJUHCNERUHEPEKPCHMUWNUHRKNJWEUPRWJEHHCKCEPNCJXKNKUH',
  'WECRWMJHRKMHNXCPREWJXWUHWUPEPWHMEKHHKRERRKPEXRERXWPKMUHKXKMXECWUPJRKWHNJXKXUKMXKEJECWUKWNRJNPNJPKCRH',
  'JRCEMNMKWJMHRUJUJCXJJUMCKPRWJUPUPHEUCJPNPHWRXPHMKXMRWCURUNMRKNKCEPNMEHREUHRMWKUCHJUCKPJPEUEPRPHJUEMW',
  'PCNUWCMCJCEWEMCPMXCRWUXCWNJXURWUNCJJUWCENCKEXPHNUJRWNMWCPHMJHPWUEHCXMEWMKPRCJCXKCHMNRWUPXMJPRJRRCMNP',
  'WXUMPNPEPMXUXWNRNCUXHJRPNUJKEKWPHEXNURWERCWJXUHKMCNMCXJMHCHMEXUPNMCEMREMNHCXREUHCJRCUHPHUNNHUXUNECNX',
  'PKJPEXPKUKXURPNJREWPUWXNEHWCXRCRWNHUJMUCNPJEHPJEUMWNPKHEHMRWCWRWRJPUMNHJNWXHMXJUKPHMRWCUNHEWRJCKPMNP',
  'RUJHMRCXNRHPMHMCHEMNEKXEWJKXUXMKNKEXWHCXJXRHPNKWHJEPCMKXJXKNCXJEPEXUECNKMJHMKWECRKUEWKCEKRHXNPCWEHXP',
  'EUHCPRHUWCCEPCUNHXERJMWCWXRNEPUNURJRCKWMJXPWRJXPJENHUPCJNMPKWRXEKNXUEMUPRWHECPRHXNRMRPWRCUCKMWNERNXH',
  'UWNEXUPWCXRJMCURUXECMPXUHXNCURKRNEJHKPKPXWPEPHXWUWJKECMRMHJXEUWXENWMNPHJMNUNMHPNXNENMRWHRWXPHRMEXKXP',
  'CJUPKKJEXKWJRCKUCMHXUEHUNPURMPHJCJHHEUKUMRPXHRUEUCPHEJNNHXKEKMKXKXJRJMNKMXEWXMXHNHUCHRUPHCJHJEKHJNHK',
  'HWPKNCMUHKJXJMXEJMXWRHUCJKHKMWERXCENMJKMHNCJUCXNMJEUKCERHXMCEPEXURCPECMENCHHCPCHHUEXEXJRNXKEHNRJECPK',
  'EMWRPHUPKMRKPXRPCRPECHWPMENRXCECNMPPRWUHHEPCXMUXJHJERWHCXMUMCNUERUMKCPWUPKCWCXHKJMNEPUNHXRUCPEMNENRC',
  'MKHNCNUHJHERECXCHRPEWUHPNKUXUMEHCPUJXPRPECHCXMXJPRRWHWXPRMRJKXUHXCUCXCUEKCRUHJXJWPHMHWUCXJNRERJWKHPR',
  'XHKUEMHWCHCRNURKWRNEXNJCHWPWPCHERKRKUWRNHRPNJPRCKHWPRWRWRXNXERJNXCWUWUMRXJWNXMUXXMPUMEKWUNCUWHNJKCJU',
  'KCUJHMKNPHRHRMJXPRJCEJHKMHNERUWRPJUPNWMKJMHREHRCXJMXMEWHCPMWXUMCPHKRHCCHJMCKWXJMKJUXUHXUERRNJMCUMPUJ',
  'MECXHUCWNWHWJHCCMRKCMXMCRMNXENCPUNWPNRCMCHNEPHNEHWEJWMECHKCRRNXNWEXJURWHEJKJECUCRCJCKUPHWUJUNCWRPHCX',
  'MUMHKCMCRNJKEPJEPRHCRNKPKPHRUCJRWEPRNXKPECUWHNWXCJJERENMNJNHCPRHEJRJMRKXPERPURUKHJPNEMEPXPHCREWCJCRU',
  'HPXUMNCNJWRXNPNWCUXPXNCXKPMRUJHMXWXKXNEHEXNUWJRUWMUKWMPXUNUHRMJECENRPRMJPCHJWUMREKPNEJPHPJHPKMUWMRKJ',
].join('');
const BIB_CODE_FIRST = 1001;

let BIB_CODES_READY = false;
async function ensureBibCodes(env) {
  if (BIB_CODES_READY || !env.DB) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS bib_codes (bib INTEGER PRIMARY KEY, code TEXT NOT NULL UNIQUE)`).run();
  const have = await env.DB.prepare(`SELECT COUNT(*) AS n FROM bib_codes`).first();
  const want = BIB_CODES.length / 5;
  if (!have || Number(have.n) < want) {
    // One statement, values written in: D1 allows only 100 bound values per
    // query, and these are our own letters and numbers, nothing typed by anyone.
    const values = [];
    for (let i = 0; i < want; i++) values.push('(' + (BIB_CODE_FIRST + i) + ",'" + BIB_CODES.slice(i * 5, i * 5 + 5) + "')");
    await env.DB.prepare('INSERT OR IGNORE INTO bib_codes (bib, code) VALUES ' + values.join(',')).run();
  }
  BIB_CODES_READY = true;
}
// Never lets a missing table stop an export: worst case the CODE column is blank.
async function bibCodesSafe(env) { try { await ensureBibCodes(env); return true; } catch (_) { return false; } }

// ── PROMO CODES ─────────────────────────────────────────────────────────────
async function validateCode(env, codeStr) {
  const code = clean(codeStr, 40).toUpperCase();
  if (!code) return { ok: false, reason: 'not_found' };
  const c = await one(env, `SELECT * FROM promo_codes WHERE code = ?`, [code]);
  if (!c) return { ok: false, reason: 'not_found' };
  if (!c.active) return { ok: false, reason: 'inactive' };
  if (c.expires_at && c.expires_at < nowTs()) return { ok: false, reason: 'expired' };
  if (c.max_uses != null && c.used >= c.max_uses) return { ok: false, reason: 'exhausted' };
  // priceOrder() expects percent as a number and fixed as DOLLARS.
  return { ok: true, code: c.code, type: c.type, value: c.type === 'fixed' ? dollars(c.value) : c.value };
}

// ── THE EXCEL PULL ──────────────────────────────────────────────────────────
// Excel's Get Data > From Web cannot send a header without a custom connector,
// so the credential travels in the URL. Anyone holding that URL holds every
// entrant's name, email and mobile — it ends up saved inside the workbook and in
// the history of any browser it was tested in. One token, held by the race
// office, rotated after the event. &pii=0 drops email and phone, which is what
// anything going to a volunteer or a timing contractor should use.
function csvEscape(v) { return '"' + String(v == null ? '' : v).split('"').join('""') + '"'; }
function toCsv(header, rows) {
  // A UTF-8 BOM on the front or Excel turns every accented name into mojibake.
  return '\uFEFF' + [header.map(csvEscape).join(',')]
    .concat(rows.map((r) => r.map(csvEscape).join(','))).join('\r\n');
}

async function exportRows(env, url) {
  const view = clean(url.searchParams.get('view'), 20) || 'startlist';
  const race = clean(url.searchParams.get('race'), 4).toUpperCase();
  const withTest = url.searchParams.get('include_test') === '1';
  const withPii = url.searchParams.get('pii') !== '0';

  if (view === 'orders') {
    const rows = await all(env,
      `SELECT o.*,
              (SELECT COUNT(*) FROM entries e WHERE e.payment_ref = o.payment_ref) AS people,
              (SELECT COUNT(*) FROM starts s JOIN entries e2 ON e2.id = s.entry_id
                WHERE e2.payment_ref = o.payment_ref) AS starts
         FROM orders o WHERE (? = 1 OR o.method = 'card') ORDER BY o.created_at DESC`, [withTest ? 1 : 0]);
    return {
      header: ['PAYMENT REF', 'ORDER', 'METHOD', 'BUYER EMAIL', 'PEOPLE', 'STARTS', 'GOODS',
        'DISCOUNT', 'CARD FEE', 'AMOUNT', 'CURRENCY', 'PROMO', 'ORDERED', 'NOTES'],
      rows: rows.map((o) => [o.payment_ref, o.order_label, o.method, withPii ? o.buyer_email : '',
        o.people, o.starts, dollars(o.goods_cents), dollars(o.discount_cents),
        dollars(o.fee_cents), dollars(o.amount_cents), o.currency, o.promo_code || '',
        sydney(o.ordered_at, true), o.notes || '']),
      name: 'run21syd-orders',
    };
  }

  const codesOk = await bibCodesSafe(env);
  const rows = await all(env,
    `SELECT v.*${codesOk ? ', bc.code AS bib_code' : ''} FROM v_rows v
      ${codesOk ? 'LEFT JOIN bib_codes bc ON bc.bib = v.bib' : ''}
      WHERE v.status = 'active' AND (? = '' OR v.race_code = ?) AND (? = 1 OR v.method = 'card')
      ORDER BY v.race_code, v.bib`, [race, race, withTest ? 1 : 0]);

  const header = ['RACE', 'RACE DAY', 'BIB', 'CODE', 'FIRST NAME', 'LAST NAME', 'DISTANCE', 'WAVE',
    'GENDER', 'AGE GROUP', 'PASS', 'PROTECTION']
    .concat(withPii ? ['EMAIL', 'MOBILE'] : [])
    .concat(['ORDER', 'METHOD', 'PAID', 'ENTERED']);

  return {
    header,
    rows: rows.map((r) => [
      r.race_name, r.race_date, r.bib, r.bib_code || '', r.fname, r.lname,
      (distFor(r.distance) || {}).label || r.distance,
      r.wave || '', r.gender || '', r.age_group || '',
      passLabel(r.pass), r.protection,
    ].concat(withPii ? [r.email || '', r.phone_e164 || ''] : [])
     .concat([r.order_label || '', r.method, dollars(r.amount_cents), sydney(r.ordered_at, true)])),
    name: 'run21syd-startlist' + (race ? '-' + race.toLowerCase() : ''),
  };
}

// ── THE TIMER PULL (2026-11-09-b) ───────────────────────────────────────────
// The My Lappy timer reads a bare JSON list, one object per starter, with these
// exact keys. Race 1 and Race 2 are separate timers, so race= is required: with
// no race, nothing is sent rather than both days mixed together. Card and comp
// orders (a comp runner still runs), never test ones. No email, no phone.
async function timerRows(env, url) {
  const race = clean(url.searchParams.get('race'), 4).toUpperCase();
  if (!race) return [];
  const rows = await all(env,
    `SELECT v.bib, v.distance, v.wave, v.fname, v.lname, v.gender, v.age_group, c.code FROM v_rows v
      LEFT JOIN bib_codes c ON c.bib = v.bib
      WHERE v.status = 'active' AND v.race_code = ? AND v.method IN ('card', 'comp') AND v.bib IS NOT NULL
      ORDER BY v.bib`, [race]);
  return rows.map((r) => ({
    'Race number': r.bib,
    'Distance': (distFor(r.distance) || {}).label || r.distance,
    'Start': r.wave || '',
    'First name': r.fname || '',
    'Last name': r.lname || '',
    'Gender': r.gender || '',
    'Age group': r.age_group || '',
    'Status': 'ACTIVE',
    'Code': r.code || '',
  }));
}

// ── PUBLIC LOOKUP ───────────────────────────────────────────────────────────
// The Smith Rule: name, race, distance, wave, bib. No email, no phone, and NO
// ORDER NUMBER — that was pulled in August 2026. Do not put it back.
async function lookup(env, q) {
  const term = clean(q, 60);
  if (!term) return { ok: false, error: 'Type a name.' };
  const like = '%' + term.toLowerCase() + '%';
  const rows = await all(env,
    `SELECT * FROM v_rows
      WHERE status = 'active'
        AND (LOWER(lname) LIKE ? OR LOWER(fname) LIKE ? OR CAST(bib AS TEXT) = ?)
      ORDER BY race_code, bib LIMIT 60`, [like, like, term]);
  return {
    ok: true,
    results: rows.map((r) => ({
      bib: r.bib, fname: r.fname, lname: r.lname,
      raceName: r.race_name, raceDate: (raceFor(r.race_code) || {}).date || r.race_date,
      distance: (distFor(r.distance) || {}).label || r.distance, wave: r.wave || '',
    })),
  };
}

// ── MANAGE MY REGISTRATION ──────────────────────────────────────────────────
// WE NEVER CONFIRM OR DENY that an address is registered — the same sentence
// comes back either way, so this cannot be used to find out who is entered.
async function manageRequest(env, identifier) {
  const said = 'If that order number or email address is registered, we have emailed a link to the address on the entry.';
  const v = clean(identifier, 120).toLowerCase();
  if (!v) return { ok: false, error: 'Type the email address you entered with, or your order number.' };
  const hit = await one(env,
    `SELECT e.email FROM entries e LEFT JOIN orders o ON o.payment_ref = e.payment_ref
      WHERE LOWER(e.email) = ? OR LOWER(o.order_label) = ? OR LOWER(o.payment_ref) = ? LIMIT 1`, [v, v, v]);
  if (!hit) return { ok: true, message: said };
  const token = crypto.randomUUID().replace(/-/g, '');
  await runSql(env, `INSERT INTO manage_links (token, email, created_at, expires_at) VALUES (?,?,?,?)`,
    [token, hit.email, nowTs(), nowTs() + (60 * 60 * 24 * 200)]);
  // SENDING THE EMAIL IS NOT WIRED UP — a Worker needs an outbound provider.
  // The link is minted and stored; nothing goes out yet.
  return { ok: true, message: said, token };
}

async function manageLoad(env, link) {
  const t = clean(link, 64);
  const l = t ? await one(env, `SELECT * FROM manage_links WHERE token = ?`, [t]) : null;
  if (!l || (l.expires_at && l.expires_at < nowTs()))
    return { ok: false, error: 'That link is not valid any more. Ask for a new one below.' };
  await runSql(env, `UPDATE manage_links SET last_used_at = ? WHERE token = ?`, [nowTs(), t]);
  const rows = await all(env,
    `SELECT * FROM v_rows WHERE LOWER(email) = ? AND status = 'active' ORDER BY race_code`, [l.email]);
  if (!rows.length) return { ok: false, error: 'There are no entries on that link any more.' };
  const today = sydneyToday();
  return {
    ok: true,
    name: rows[0].fname + ' ' + rows[0].lname,
    order: rows[0].order_label || rows[0].payment_ref,
    entries: rows.map((r) => {
      const d = distFor(r.distance) || {};
      const closed = r.race_date <= today;
      const down = DISTANCES.filter((x) => x.km < (d.km || 0));
      return {
        race: r.race_code, raceName: r.race_name,
        raceDate: (raceFor(r.race_code) || {}).date || r.race_date,
        bib: r.bib, distance: d.label || r.distance, wave: r.wave || '',
        pass: passLabel(r.pass), closed,
        canChangeWave: !closed && (WAVES[r.distance] || []).length > 1,
        waves: WAVES[r.distance] || [],
        canChangeDistance: !closed && down.length > 0,
        downTo: down.map((x) => ({ id: x.id, label: x.label })),
      };
    }),
  };
}

async function manageChange(env, b) {
  const t = clean(b.link, 64);
  const l = t ? await one(env, `SELECT * FROM manage_links WHERE token = ?`, [t]) : null;
  if (!l || (l.expires_at && l.expires_at < nowTs()))
    return { ok: false, error: 'That link is not valid any more.' };
  const row = await one(env,
    `SELECT * FROM v_rows WHERE race_code = ? AND bib = ? AND LOWER(email) = ?`,
    [clean(b.race, 4), Number(clean(b.bib, 12)) || -1, l.email]);
  if (!row) return { ok: false, error: 'That entry is not on this link.' };
  if (row.race_date <= sydneyToday())
    return { ok: false, error: 'That race has been and gone — changes are closed.' };

  const wave = clean(b.wave, 10);
  if (wave) {
    if ((WAVES[row.distance] || []).filter((w) => w.wave === wave).length === 0)
      return { ok: false, error: 'That is not a start wave in the ' + row.distance + ' KM.' };
    await runSql(env, `UPDATE starts SET wave = ?, updated_at = ? WHERE id = ?`, [wave, nowTs(), row.start_id]);
    await logChange(env, 'entrant', row, 'wave', row.wave, wave, '');
    return { ok: true, message: 'Your start wave is now ' + wave + '. You keep bib ' + row.bib + '.' };
  }

  // DOWN ONLY, and free. Moving up costs money and is a race-office job.
  const to = clean(b.raceId, 4);
  if (to) {
    const from = distFor(row.distance), tgt = distFor(to);
    if (!tgt) return { ok: false, error: 'That distance does not exist.' };
    if (!from || tgt.km >= from.km)
      return { ok: false, error: 'You can only move down a distance here. To move up, email the race office.' };
    const newWave = (WAVES[to] || [])[0];
    await runSql(env, `UPDATE starts SET distance = ?, wave = ?, updated_at = ? WHERE id = ?`,
      [to, newWave ? newWave.wave : null, nowTs(), row.start_id]);
    await logChange(env, 'entrant', row, 'distance', from.label, tgt.label, '');
    return { ok: true, message: 'You are now in the ' + tgt.label + ' and you keep bib ' + row.bib +
             (newWave ? '. Your start is ' + newWave.wave + '.' : '.') };
  }
  return { ok: false, error: 'Nothing to change.' };
}

async function logChange(env, actor, row, what, from, to, detail) {
  await runSql(env,
    `INSERT INTO changelog (at, actor, start_id, entry_id, race_code, bib, what, from_value, to_value, detail)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
    [nowTs(), actor, row ? row.start_id : null, row ? row.entry_id : null,
     row ? row.race_code : null, row ? row.bib : null,
     what, from == null ? null : String(from), to == null ? null : String(to), detail || null]);
}

// ── DASHBOARD ───────────────────────────────────────────────────────────────
// Every shape below is what the dashboard in this same file already expects.
async function dashSummary(env) {
  const s = await one(env,
    `SELECT (SELECT COUNT(*) FROM starts WHERE status='active') AS starts,
            (SELECT COUNT(*) FROM entries) AS people,
            (SELECT COUNT(*) FROM entries WHERE pass='1') AS singles,
            (SELECT COUNT(*) FROM entries WHERE pass='2') AS twos`);
  const rec = await one(env,
    `SELECT (SELECT COUNT(*) FROM entries WHERE created_at >= ?) AS today,
            (SELECT COUNT(*) FROM entries WHERE created_at >= ?) AS last7`,
    [sydneyDayStart(0), sydneyDayStart(7)]);

  const breakdown = [];
  for (const r of RACES) {
    const items = [];
    for (const d of DISTANCES) {
      const c = await one(env,
        `SELECT COUNT(*) AS n FROM starts WHERE race_code = ? AND distance = ? AND status='active'`, [r.code, d.id]);
      items.push({ label: d.label, count: (c && c.n) || 0 });
    }
    const tot = await one(env, `SELECT COUNT(*) AS n FROM starts WHERE race_code = ? AND status='active'`, [r.code]);
    breakdown.push({ name: r.name, date: r.date, items, starts: (tot && tot.n) || 0 });
  }

  const recent = await all(env, `SELECT * FROM v_rows WHERE status='active' ORDER BY ordered_at DESC LIMIT 12`);
  return {
    ok: true,
    // The "Raw file" button opens this. There is no sheet any more, so it opens
    // the CSV export instead — same intent, one click, live data.
    sheetUrl: '/api/export?token=' + encodeURIComponent(env.EXPORT_TOKEN || 'gina-bobina-ginabina'),
    stats: { starts: s.starts, people: s.people, singles: s.singles, twos: s.twos,
             today: rec.today, last7: rec.last7 },
    breakdown,
    recent: recent.map((r) => ({
      fname: r.fname, lname: r.lname,
      distance: (distFor(r.distance) || {}).label || r.distance,
      pass: passLabel(r.pass), race: r.race_name, bib: r.bib,
      when: sydney(r.ordered_at, true), amount: dollars(r.amount_cents), method: r.method,
    })),
  };
}

async function dashWaves(env, scope) {
  const race = RACE_CODES.indexOf(clean(scope, 4)) !== -1 ? clean(scope, 4) : '';
  const out = [];
  for (const d of DISTANCES) {
    const rows = await all(env,
      `SELECT wave, COUNT(*) AS n FROM starts
        WHERE distance = ? AND status='active' AND (? = '' OR race_code = ?)
        GROUP BY wave ORDER BY wave`, [d.id, race, race]);
    const listed = WAVES[d.id] || [];
    const seen = {};
    rows.forEach((r) => { seen[r.wave || ''] = r.n; });
    const waves = listed.map((w) => ({ wave: w.wave, target: w.target, count: seen[w.wave] || 0, odd: false }));
    // Anything not on the official list. Should be empty; if it is not,
    // something wrote a wave nobody can start in.
    rows.forEach((r) => {
      if (listed.filter((w) => w.wave === r.wave).length === 0)
        waves.push({ wave: r.wave || '(blank)', target: '', count: r.n, odd: true });
    });
    let total = 0; waves.forEach((w) => { total += w.count; });
    out.push({ distance: d.label, total, waves });
  }
  return { ok: true, distances: out };
}

async function dashStartlist(env) {
  const rows = await all(env, `SELECT * FROM v_rows WHERE status='active' ORDER BY race_code, bib`);
  return { ok: true, list: rows.map((r) => ({
    race: r.race_name, date: r.race_date, bib: r.bib,
    name: r.fname + ' ' + r.lname,
    distance: (distFor(r.distance) || {}).label || r.distance,
    wave: r.wave || '', gender: r.gender || '', ageGroup: r.age_group || '',
    pass: passLabel(r.pass),
  })) };
}

async function dashMailchimp(env) {
  // COMP AND TEST ROWS HAVE NO ADDRESS, because they never went through
  // Shopify. Without this WHERE they all collapse into one blank-email row that
  // gets pasted into Mailchimp and bounces.
  const rows = await all(env,
    `SELECT email, MIN(fname) AS fname, MIN(lname) AS lname, MIN(distance) AS distance, MIN(pass) AS pass
       FROM entries WHERE email IS NOT NULL AND email <> ''
      GROUP BY LOWER(email) ORDER BY lname`);
  return { ok: true, list: rows.map((r) => ({
    email: r.email, fname: r.fname, lname: r.lname,
    distance: (distFor(r.distance) || {}).label || r.distance, pass: passLabel(r.pass),
  })) };
}

async function dashExport(env) {
  const codesOk = await bibCodesSafe(env);
  const rows = await all(env, `SELECT v.*${codesOk ? ', bc.code AS bib_code' : ''} FROM v_rows v
    ${codesOk ? 'LEFT JOIN bib_codes bc ON bc.bib = v.bib' : ''} ORDER BY v.race_code, v.bib`);
  const TAB = String.fromCharCode(9), NL = String.fromCharCode(10);
  const header = ['RACE', 'RACE DAY', 'BIB', 'CODE', 'FIRST NAME', 'LAST NAME', 'DISTANCE', 'WAVE', 'GENDER',
    'AGE GROUP', 'PASS', 'PROTECTION', 'EMAIL', 'MOBILE', 'STATUS', 'ORDER', 'METHOD', 'PAID', 'ENTERED'];
  const body = rows.map((r) => [
    r.race_name, r.race_date, r.bib, r.bib_code || '', r.fname, r.lname,
    (distFor(r.distance) || {}).label || r.distance, r.wave || '', r.gender || '', r.age_group || '',
    passLabel(r.pass), r.protection, r.email || '', r.phone_e164 || '', r.status,
    r.order_label || '', r.method, dollars(r.amount_cents), sydney(r.ordered_at, true),
  ].map((c) => String(c == null ? '' : c).split(TAB).join(' ').split(NL).join(' ')).join(TAB));
  return { ok: true, tsv: [header.join(TAB)].concat(body).join(NL) };
}

async function dashFind(env, q) {
  const term = clean(q, 80).toLowerCase();
  if (!term) return { ok: true, results: [] };
  const like = '%' + term + '%';
  const rows = await all(env,
    `SELECT v.*, e.notes AS notes FROM v_rows v JOIN entries e ON e.id = v.entry_id
      WHERE LOWER(v.fname) LIKE ? OR LOWER(v.lname) LIKE ? OR LOWER(v.email) LIKE ?
         OR v.phone_e164 LIKE ? OR LOWER(v.order_label) LIKE ? OR CAST(v.bib AS TEXT) = ?
      ORDER BY v.race_code, v.bib LIMIT 50`, [like, like, like, like, like, term]);
  return { ok: true, results: rows.map((r) => ({
    ref: String(r.start_id), race: r.race_code, raceName: r.race_name,
    bib: r.bib, raceId: r.distance,
    distance: (distFor(r.distance) || {}).label || r.distance,
    wave: r.wave || '', fname: r.fname, lname: r.lname,
    gender: r.gender || '', ageGroup: r.age_group || '',
    email: r.email || '', phone: r.phone_e164 || '',
    pass: passLabel(r.pass), passRaces: r.pass === '2' ? 'both races' : 'one race',
    order: r.order_label || r.payment_ref,
    status: r.status === 'withdrawn' ? 'WITHDRAWN' : '',
    notes: r.notes || '',
  })) };
}

// The race office can do everything the entrant can and more, including moving
// somebody UP a distance. MONEY COLUMNS ARE NOT EDITABLE — a wrong charge is a
// Shopify refund, not a cell edit.
async function dashEdit(env, b) {
  const row = await one(env, `SELECT * FROM v_rows WHERE start_id = ?`, [Number(clean(b.ref, 20)) || -1]);
  if (!row) return { ok: false, error: 'Could not find that entry.' };
  const u = b.updates || {};
  const ts = nowTs();
  const startCols = { BIB: 'bib', RACE_ID: 'distance', WAVE: 'wave' };
  const entryCols = { FNAME: 'fname', LNAME: 'lname', GENDER: 'gender', AGEGROUP: 'age_group',
    EMAIL: 'email', PHONE: 'phone_e164', NOTES: 'notes' };
  const nowVal = { BIB: row.bib, RACE_ID: row.distance, WAVE: row.wave, FNAME: row.fname,
    LNAME: row.lname, GENDER: row.gender, AGEGROUP: row.age_group, EMAIL: row.email,
    PHONE: row.phone_e164, NOTES: row.notes };

  for (const k of Object.keys(u)) {
    const val = clean(u[k], 200);
    if (String(nowVal[k] == null ? '' : nowVal[k]) === val) continue;
    if (startCols[k]) {
      if (k === 'BIB' && val) {
        const clash = await one(env,
          `SELECT id FROM starts WHERE race_code = ? AND bib = ? AND id <> ?`,
          [row.race_code, Number(val) || -1, row.start_id]);
        if (clash) return { ok: false, error: 'Bib ' + val + ' is already taken in ' + row.race_name + '.' };
      }
      await runSql(env, `UPDATE starts SET ${startCols[k]} = ?, updated_at = ? WHERE id = ?`,
        [k === 'BIB' ? (Number(val) || null) : (val || null), ts, row.start_id]);
    } else if (entryCols[k]) {
      await runSql(env, `UPDATE entries SET ${entryCols[k]} = ?, updated_at = ? WHERE id = ?`,
        [val || null, ts, row.entry_id]);
    } else continue;
    await logChange(env, OPERATOR_LABEL, row, k.toLowerCase(), nowVal[k], val, 'dashboard edit');
  }
  return { ok: true };
}

// The row STAYS, marked withdrawn. Other races on the same pass are untouched.
async function dashWithdraw(env, b) {
  const row = await one(env, `SELECT * FROM v_rows WHERE start_id = ?`, [Number(clean(b.ref, 20)) || -1]);
  if (!row) return { ok: false, error: 'Could not find that entry.' };
  await runSql(env,
    `UPDATE starts SET status='withdrawn', withdrawn_at = ?, withdrawn_by = ?, updated_at = ? WHERE id = ?`,
    [nowTs(), OPERATOR_LABEL, nowTs(), row.start_id]);
  await logChange(env, OPERATOR_LABEL, row, 'withdraw', 'active', 'withdrawn', '');
  return { ok: true, message: row.fname + ' ' + row.lname + ' is withdrawn from ' + row.race_name + '.' };
}

async function dashChanges(env, q) {
  const term = clean(q, 80).toLowerCase();
  const like = '%' + term + '%';
  const rows = await all(env,
    `SELECT c.*, e.fname, e.lname FROM changelog c LEFT JOIN entries e ON e.id = c.entry_id
      WHERE ? = '' OR LOWER(e.fname) LIKE ? OR LOWER(e.lname) LIKE ? OR CAST(c.bib AS TEXT) = ?
      ORDER BY c.at DESC LIMIT 200`, [term, like, like, term]);
  return { ok: true, count: rows.length, list: rows.map((c) => ({
    fname: c.fname || '', lname: c.lname || '', bib: c.bib || '',
    race: (raceFor(c.race_code) || {}).name || c.race_code || '',
    what: c.what, from: c.from_value || '', to: c.to_value || '',
    when: sydney(c.at, true), by: c.actor,
  })) };
}

async function dashBibStatus(env) {
  const sheets = [];
  for (const r of RACES) {
    const cfg = await one(env, `SELECT * FROM race_config WHERE race_code = ?`, [r.code]);
    const s = await one(env,
      `SELECT COUNT(*) AS active, COUNT(bib) AS bibbed, MAX(bib) AS maxBib
         FROM starts WHERE race_code = ? AND status='active'`, [r.code]);
    // UNIQUE(race_code,bib) makes this list structurally impossible to fill. It
    // stays because a report that can only be empty is still worth showing.
    const dupes = await all(env,
      `SELECT bib FROM starts WHERE race_code = ? AND bib IS NOT NULL
        GROUP BY bib HAVING COUNT(*) > 1`, [r.code]);
    sheets.push({
      race: r.code, name: r.name, date: r.date,
      active: s.active, bibbed: s.bibbed, maxBib: s.maxBib,
      base: cfg ? (cfg.bib_run === 2 ? cfg.bib_offset : cfg.bib_start) : 0,
      run: cfg ? cfg.bib_run : 1, dupes: dupes.map((d) => d.bib),
    });
  }
  return { ok: true, sheets };
}

async function dashBibRenumber(env, code) {
  const c = clean(code, 4).toUpperCase();
  const cfg = await one(env, `SELECT * FROM race_config WHERE race_code = ?`, [c]);
  if (!cfg) return { ok: false, error: 'No such race.' };
  const rows = await all(env,
    `SELECT s.id FROM starts s JOIN entries e ON e.id = s.entry_id
      WHERE s.race_code = ? AND s.status='active' ORDER BY e.created_at, s.id`, [c]);
  // Clear first. Renumbering in place trips UNIQUE on a number about to be
  // vacated but not vacated yet.
  await runSql(env, `UPDATE starts SET bib = NULL WHERE race_code = ?`, [c]);
  try { await runSql(env, `UPDATE race_config SET bib_high = NULL WHERE race_code = ?`, [c]); } catch (_) { /* fine */ }
  const base = cfg.bib_run === 2 ? cfg.bib_offset : cfg.bib_start;
  let n = base;
  for (const r of rows) {
    await runSql(env, `UPDATE starts SET bib = ?, updated_at = ? WHERE id = ?`, [n, nowTs(), r.id]);
    n++;
  }
  await logChange(env, OPERATOR_LABEL, null, 'bib', '', c + ' renumbered from ' + base, '');
  return { ok: true, message: rows.length + ' bibs renumbered in ' + c + ' from ' + base + '.' };
}

async function dashBibRun(env, code, runNo) {
  const c = clean(code, 4).toUpperCase();
  const r = Number(runNo) === 2 ? 2 : 1;
  await runSql(env, `UPDATE race_config SET bib_run = ? WHERE race_code = ?`, [r, c]);
  await logChange(env, OPERATOR_LABEL, null, 'bib', '', c + ' bib run ' + r, '');
  return { ok: true, message: c + ' is now on run ' + r + '. Existing bibs are untouched.' };
}

async function dashBibClear(env, code) {
  const c = clean(code, 4).toUpperCase();
  const res = await runSql(env, `UPDATE starts SET bib = NULL, updated_at = ? WHERE race_code = ?`, [nowTs(), c]);
  try { await runSql(env, `UPDATE race_config SET bib_high = NULL WHERE race_code = ?`, [c]); } catch (_) { /* fine */ }
  await logChange(env, OPERATOR_LABEL, null, 'bib', '', c + ' cleared', '');
  return { ok: true, message: 'Cleared ' + res.meta.changes + ' bibs in ' + c + '.' };
}

async function dashCodesGet(env) {
  const rows = await all(env, `SELECT * FROM promo_codes ORDER BY code`);
  return { ok: true, codes: rows.map((c) => ({
    code: c.code, type: c.type,
    value: c.type === 'fixed' ? dollars(c.value) : c.value,
    maxUses: c.max_uses == null ? '' : c.max_uses,
    used: c.used, active: !!c.active, note: c.note || '',
  })) };
}

async function dashCodesSet(env, codes) {
  const list = Array.isArray(codes) ? codes : [];
  const keep = [];
  for (const c of list) {
    const code = clean(c.code, 40).toUpperCase();
    if (!code) continue;
    keep.push(code);
    const type = c.type === 'fixed' ? 'fixed' : 'percentage';
    const value = type === 'fixed' ? cents(c.value) : (Number(c.value) || 0);
    const max = String(c.maxUses == null ? '' : c.maxUses).trim() === '' ? null : (Number(c.maxUses) || 0);
    await runSql(env,
      `INSERT INTO promo_codes (code, type, value, max_uses, active, note, created_at)
       VALUES (?,?,?,?,?,?,?)
       ON CONFLICT(code) DO UPDATE SET
         type=excluded.type, value=excluded.value, max_uses=excluded.max_uses,
         active=excluded.active, note=excluded.note`,
      [code, type, value, max, c.active ? 1 : 0, clean(c.note, 200), nowTs()]);
  }
  // Anything deleted from the table goes, and its `used` count with it — which
  // is correct, the code no longer exists.
  const have = await all(env, `SELECT code FROM promo_codes`);
  for (const h of have) {
    if (keep.indexOf(h.code) === -1) await runSql(env, `DELETE FROM promo_codes WHERE code = ?`, [h.code]);
  }
  return { ok: true };
}
// ── SHOPIFY ─────────────────────────────────────────────────────────────────
// Client credentials grant. The token is cached in KV for slightly less than its
// life, because minting a fresh one on every checkout is a round trip the
// customer waits for.
//
// The token can come back prefixed shpat_ OR shpca_ depending on the store, so
// nothing is ever gated on the prefix. The only real test is whether a call works.
async function shopifyToken(env) {
  if (!env.SHOPIFY_STORE || !env.SHOPIFY_CLIENT_ID || !env.SHOPIFY_CLIENT_SECRET)
    return { ok: false, error: 'Shopify is not configured. SHOPIFY_STORE, SHOPIFY_CLIENT_ID or SHOPIFY_CLIENT_SECRET is missing on the Worker.' };

  try {
    const cached = env.KV ? await env.KV.get('shopify_token') : null;
    if (cached) return { ok: true, token: cached };
  } catch (_) { /* fall through and mint a new one */ }

  let r;
  try {
    r = await fetch('https://' + env.SHOPIFY_STORE + '/admin/oauth/access_token', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        client_id: env.SHOPIFY_CLIENT_ID,
        client_secret: env.SHOPIFY_CLIENT_SECRET,
        grant_type: 'client_credentials',
      }),
    });
  } catch (err) {
    return { ok: false, error: 'Could not reach Shopify: ' + String(err) };
  }

  const text = await r.text();
  let data = null;
  try { data = JSON.parse(text); } catch (_) { /* handled below */ }
  if (!r.ok || !data || !data.access_token)
    return { ok: false, error: 'Shopify would not issue a token (' + r.status + '): ' + text.slice(0, 200) };

  const life = Number(data.expires_in) || 86400;
  try {
    if (env.KV) await env.KV.put('shopify_token', data.access_token, { expirationTtl: Math.max(60, life - 300) });
  } catch (_) { /* caching is a nicety, not a requirement */ }
  return { ok: true, token: data.access_token, scope: data.scope };
}

async function shopify(env, path, method, body) {
  const t = await shopifyToken(env);
  if (!t.ok) return t;
  let r;
  try {
    r = await fetch('https://' + env.SHOPIFY_STORE + '/admin/api/' + SHOPIFY_API + path, {
      method: method || 'GET',
      headers: {
        'X-Shopify-Access-Token': t.token,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    return { ok: false, error: 'Shopify call failed: ' + String(err) };
  }
  const text = await r.text();
  let data = null;
  try { data = JSON.parse(text); } catch (_) { /* handled below */ }
  if (!r.ok) return { ok: false, status: r.status, error: 'Shopify said no (' + r.status + '): ' + text.slice(0, 300) };
  return { ok: true, data: data };
}

// Webhook authenticity. HMAC-SHA256 of the RAW body with the app's CLIENT
// SECRET, base64, compared to the X-Shopify-Hmac-Sha256 header.
//
// THE RAW BODY, BYTE FOR BYTE. Parse the JSON first and re-serialise it and the
// digest will not match — key order and whitespace change. Read text(), verify,
// and only then parse.
//
// Compared in constant time, because a timing-leaky compare on a signature check
// is the sort of thing that looks fine forever and then does not.
async function verifyShopifyHmac(secret, rawBody, header) {
  if (!secret || !header) return false;
  try {
    const key = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody));
    const bytes = new Uint8Array(sig);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const mine = btoa(bin);
    if (mine.length !== header.length) return false;
    let diff = 0;
    for (let i = 0; i < mine.length; i++) diff |= (mine.charCodeAt(i) ^ header.charCodeAt(i));
    return diff === 0;
  } catch (_) {
    return false;
  }
}

// ── VALIDATE AN ORDER ───────────────────────────────────────────────────────
// Everything is checked here, server-side, and everything is priced here. The
// browser's numbers are read for the promo code string and which buttons were
// pressed, and for nothing else at all.
//
// Returns { ok, error } or { ok:true, order } with every cent worked out.
function validateOrder(body, pricing) {
  const band = bandNow(pricing);

  const entriesIn = Array.isArray(body.entries) ? body.entries : [];
  if (!entriesIn.length) return { ok: false, error: 'Add at least one entry before you pay.' };
  if (entriesIn.length > MAX_ENTRIES)
    return { ok: false, error: 'That is more than ' + MAX_ENTRIES + ' entries in one order. Split it into two.' };

  const entries = [];
  let entryTotal = 0, starts = 0;

  for (let i = 0; i < entriesIn.length; i++) {
    const e = entriesIn[i];
    const where = 'Entry ' + (i + 1);

    const dist = distFor(clean(e.raceId, 4));
    if (!dist) return { ok: false, error: where + ': pick a distance.' };

    const pass = passFor(clean(e.pass, 2));
    if (!pass) return { ok: false, error: where + ': the Two Series Pass is no longer on sale. Pick a Single Entry.' };

    // ---- which races ----
    // A pass that covers the whole series takes every race whatever the browser
    // sent — there is nothing to choose and nothing to get wrong. Written
    // against RACES.length, not a literal, so this survives a race being added
    // or dropped.
    let races;
    const OPEN = openRaces().map((r) => r.code);
    if (!OPEN.length) return { ok: false, error: 'Entries are closed. Every race this year has been run.' };
    if (pass.n >= OPEN.length) {
      races = OPEN.slice(0, pass.n);
    } else {
      const want = (Array.isArray(e.races) ? e.races : []).map((c) => clean(c, 4).toUpperCase());
      const seen = {};
      races = OPEN.filter((c) => want.indexOf(c) !== -1 && !seen[c] && (seen[c] = 1));
      if (races.length !== pass.n)
        return { ok: false, error: where + ': a ' + pass.label + ' covers ' + pass.n + ' race' +
                 (pass.n === 1 ? '' : 's') + '. Pick ' + (pass.n === 1 ? 'one' : String(pass.n)) + '.' };
    }

    // ---- entry protection ----
    const protCode = clean(e.protection, 20) || 'standard';
    if (PROT_CODES.indexOf(protCode) === -1)
      return { ok: false, error: where + ': that entry protection option does not exist.' };

    // ---- the person ----
    const p = e.participant || {};
    const firstName = cleanName(p.firstName);
    const lastName = cleanName(p.lastName);
    if (!firstName || !lastName) return { ok: false, error: where + ': we need a first and last name.' };

    const gender = clean(p.gender, 10);
    if (GENDERS.indexOf(gender) === -1) return { ok: false, error: where + ': choose a gender.' };

    const ageGroup = clean(p.ageGroup, 10);
    if (AGE_GROUPS.indexOf(ageGroup) === -1) return { ok: false, error: where + ': choose an age group.' };

    // NO CONTACT DETAILS ARE READ OFF A PARTICIPANT. No email, no mobile. If a
    // stale browser or a hand-built request sends p.email or p.phone anyway they
    // are ignored rather than stored — the only address this build recognises is
    // the one Shopify hands back on the webhook, and no number is wanted at all.
    //
    // A PARTICIPANT IS NOW A NAME, A GENDER, AN AGE GROUP AND A WAVE. That is
    // everything needed to put somebody on a start line and in a results file.

    const wave = clean(p.wave, 10);
    const allowed = waveList(dist.id);
    if (allowed.indexOf(wave) === -1)
      return { ok: false, error: where + ': choose a start wave for the ' + dist.label + '.' };

    // ---- money ----
    const price = priceFor(pricing, dist.id, pass.code, band);
    if (price == null) return { ok: false, error: where + ': that combination is not for sale.' };
    const protAmt = money(pricing.protection[protCode].price);
    entryTotal = money(entryTotal + price + protAmt);
    starts += races.length;

    entries.push({
      raceId: dist.id, distLabel: dist.label, distSku: dist.sku,
      pass: pass.code, passLabel: pass.label, passSku: pass.sku,
      races: races,
      protection: protCode, protLabel: pricing.protection[protCode].label,
      protSku: pricing.protection[protCode].sku,
      price: price, protectAmt: protAmt,
      participant: {
        firstName: firstName, lastName: lastName, gender: gender, ageGroup: ageGroup,
        wave: wave,
      },
    });
  }

  return { ok: true, order: { entries: entries, entryTotal: entryTotal, starts: starts, band: band } };
}

// ── PRICE AN ORDER ──────────────────────────────────────────────────────────
// THE DISCOUNT APPLIES TO ENTRIES AND PROTECTION, which on this build is
// everything there is. THE CARD FEE IS CHARGED ON THE LOT, after the discount.
function priceOrder(o, pricing, promo) {
  const goods = money(o.entryTotal);
  let discount = 0, promoCode = '';
  if (promo && promo.ok) {
    promoCode = promo.code;
    discount = (promo.type === 'fixed') ? money(promo.value) : money(goods * (Number(promo.value) || 0) / 100);
    if (discount > goods) discount = goods;
  }
  const subtotal = money(goods - discount);
  const fee = money(subtotal * pricing.surchargePct);
  const total = money(subtotal + fee);
  return { goods: goods, promoCode: promoCode, discount: discount, subtotal: subtotal, fee: fee, total: total };
}

// The payload the receiver eventually gets. Built once, stashed in KV, and read
// back after the money has moved — so what lands in the sheet is what the Worker
// priced, not what a browser said afterwards.
function receiverPayload(o, m, extra) {
  return Object.assign({
    entries: o.entries.map((e) => ({
      raceId: e.raceId, pass: e.pass, races: e.races,
      protection: e.protection, price: e.price, protectAmt: e.protectAmt,
      participant: e.participant,
    })),
    discount: { code: m.promoCode, amount: m.discount },
    cardFee: m.fee,
    amount: m.total,
    currency: EVENT.currency,
    orderedAt: new Date().toISOString(),
  }, extra || {});
}

// ── SHOPIFY LINE ITEMS ──────────────────────────────────────────────────────
// CUSTOM line items — title and price, no variant_id — so Shopify needs no
// products for any of this and the Worker sets every price.
//
// The SKU goes on the line item AND into its properties. Shopify's handling of
// sku on a custom line item has moved around between versions and the SKUs are
// what reconciliation runs on, so they go in twice on purpose.
function lineItems(o, m, pricing) {
  const items = [];

  // One line per entry, with the person and their races named on it, so the
  // order reads properly in Shopify without opening the spreadsheet.
  o.entries.forEach((e) => {
    const sku = 'RUN21SYD-REG-' + e.distSku + '-' + e.passSku;
    const who = (e.participant.firstName + ' ' + e.participant.lastName).trim();
    const when = e.races.map((c) => raceFor(c).name).join(', ');
    items.push({
      title: e.distLabel + ' — ' + e.passLabel,
      price: e.price.toFixed(2),
      quantity: 1, sku: sku, taxable: true, requires_shipping: false,
      properties: [
        { name: 'SKU', value: sku },
        { name: 'Runner', value: who },
        { name: 'Races', value: when },
        { name: 'Start wave', value: e.participant.wave },
      ],
    });
  });

  // Entry protection, grouped so three people taking Refundable is one line of
  // quantity three rather than three identical lines.
  const groups = {};
  o.entries.forEach((e) => { if (e.protectAmt > 0) groups[e.protection] = (groups[e.protection] || 0) + 1; });
  Object.keys(groups).forEach((k) => {
    const p = pricing.protection[k];
    items.push({
      title: 'Entry protection — ' + p.label,
      price: money(p.price).toFixed(2),
      quantity: groups[k], sku: p.sku, taxable: true, requires_shipping: false,
      properties: [{ name: 'SKU', value: p.sku }],
    });
  });

  // The card fee, last, named so nobody has to ask what it is.
  if (m.fee > 0) {
    items.push({
      title: 'Card processing fee (' + (pricing.surchargePct * 100).toFixed(1) + '%)',
      price: m.fee.toFixed(2),
      quantity: 1, taxable: true, requires_shipping: false,
    });
  }

  return items;
}

// ── CHECKOUT ────────────────────────────────────────────────────────────────
async function checkout(env, body, origin, door) {
  const pricing = await getPricing(env);

  const v = validateOrder(body, pricing);
  if (!v.ok) return v;
  const o = v.order;

  // Promo code, checked against the Codes table. Validated but NOT consumed
  // here — the receiver burns the use when the order actually lands, so an
  // abandoned cart cannot eat somebody's single-use code.
  let promo = null;
  const codeStr = clean(body.promo, 40);
  if (codeStr) {
    const res = await receiver(env, { action: 'validate-code', code: codeStr });
    if (!res || !res.ok) {
      const why = {
        not_found: 'That promo code is not one of ours.',
        inactive: 'That promo code is switched off.',
        expired: 'That promo code has expired.',
        exhausted: 'That promo code has been used up.',
      };
      return { ok: false, error: why[(res && res.reason) || ''] || 'That promo code could not be used.' };
    }
    promo = res;
  }

  const m = priceOrder(o, pricing, promo);

  // ---- Comp path: nothing to pay, no Shopify, straight to the sheet ----
  if (m.total <= 0) {
    const ref = paymentRef('COMP', body.requestId);
    await ndCartStart(env, ref, door, o, m, ref);   // 009: Campaigns
    const res = await receiver(env, receiverPayload(o, m, {
      order: ref, paymentRef: ref, method: 'comp',
      notes: 'comp entry — no payment taken', door: door || '',
    }));
    if (!res || !res.ok) return { ok: false, error: (res && res.error) || 'That entry could not be saved.' };
    return { ok: true, redirect: origin + '/thanks?ref=' + encodeURIComponent(ref) + '&mode=comp' };
  }

  // ---- TEST MODE: no Shopify contacted, nothing charged ----
  // Written exactly as a real order would be, stamped so nobody could mistake it
  // for real.
  if (TEST_PAYMENTS) {
    const ref = paymentRef('TEST', body.requestId);
    await ndCartStart(env, ref, door, o, m, ref);   // 009: Campaigns
    const res = await receiver(env, receiverPayload(o, m, {
      order: ref, paymentRef: ref, method: 'test',
      notes: 'TEST ORDER — no money changed hands, Shopify was never contacted', door: door || '',
    }));
    if (!res || !res.ok) return { ok: false, error: (res && res.error) || 'That test order could not be saved.' };
    return { ok: true, redirect: origin + '/thanks?ref=' + encodeURIComponent(ref) + '&mode=test' };
  }

  // ---- REAL MONEY: stage in KV, then hand the customer to Shopify ----
  if (!env.KV)
    return { ok: false, error: 'The KV binding is missing on the Worker, so the order cannot be staged. Registration is not ready.' };

  const token = crypto.randomUUID();
  // 009: the campaign and the cart travel with the staged order, so the paid
  // order can be credited to its campaign when Shopify's webhook brings it back.
  const staged = receiverPayload(o, m, { stagedAt: new Date().toISOString(), door: door || '', cartToken: token });

  try {
    await env.KV.put('order:' + token, JSON.stringify(staged), { expirationTtl: STAGE_TTL });
  } catch (err) {
    return { ok: false, error: 'Could not stage the order: ' + String(err) };
  }
  await ndCartStart(env, token, door, o, m, null);   // 009: Campaigns

  const raceTags = {};
  o.entries.forEach((e) => e.races.forEach((c) => { raceTags[c] = 1; }));

  const draft = {
    draft_order: {
      line_items: lineItems(o, m, pricing),
      currency: EVENT.currency,
      taxes_included: true,
      tags: ['RUN21SYD', 'RUN21SYD2026'].concat(Object.keys(raceTags)).join(','),
      note: EVENT.name + ' — ' + o.entries.length + ' ' + (o.entries.length === 1 ? 'entry' : 'entries') +
            ' across ' + o.starts + ' ' + (o.starts === 1 ? 'start' : 'starts'),
      // THE TOKEN IS THE WHOLE TRICK. It is the only thing that survives the
      // round trip to Shopify and back, and it is what the webhook uses to find
      // the registration again. Do not rename it without changing the webhook.
      note_attributes: [
        { name: '_run21syd_token', value: token },
        { name: 'Entries', value: String(o.entries.length) },
        { name: 'Starts', value: String(o.starts) },
        { name: 'Pricing', value: o.band === 'early' ? 'Early bird' : 'Standard' },
      ],
    },
  };
  if (m.discount > 0) {
    draft.draft_order.applied_discount = {
      description: 'Promo code ' + m.promoCode,
      value_type: 'fixed_amount',
      value: m.discount.toFixed(2),
      amount: m.discount.toFixed(2),
    };
  }

  // NO EMAIL FIELD ON THIS DRAFT ORDER, EVER. Shopify validates the domain on
  // anything it is handed and answers 422 on anything it dislikes, killing the
  // whole checkout and throwing away a form somebody had already filled in.
  // There is nothing here for it to object to. Shopify's own checkout asks the
  // customer for an address, which is where every address on this build now
  // comes from — see processPaidOrder.
  //
  // DO NOT ADD draft_order.email BACK to "save the customer a step". It saves
  // them nothing: they are typing it into Shopify's box either way.
  const made = await shopify(env, '/draft_orders.json', 'POST', draft);

  if (!made.ok) return { ok: false, error: made.error || 'Shopify would not create the order.' };

  const d = (made.data || {}).draft_order || {};
  if (!d.invoice_url)
    return { ok: false, error: 'Shopify created the order but gave us no checkout link. Nothing has been charged.' };

  return { ok: true, redirect: d.invoice_url, total: m.total };
}

// ── THE WEBHOOK TRACE ───────────────────────────────────────────────────────
// Every hit on the webhook is written to KV — the ones that worked, the ones
// that were rejected at the door, and the ones that got further and broke.
// /api/shopify/lastwebhook reads the last ten back.
//
// This exists because "the money left the customer's account and nothing
// reached the sheet" has too many possible causes to guess at: Shopify might
// not be calling us at all, or calling and being turned away on the signature,
// or reaching the receiver and being refused there. Those are three completely
// different jobs and from the outside they look identical.
//
// NOTHING SENSITIVE GOES IN HERE. Order name and id, what happened, what we
// sent back. No customer details, no secrets, no payload.
async function trace(env, entry) {
  try {
    if (!env.KV) return;
    const raw = await env.KV.get('webhook_trace');
    let list = [];
    try { list = raw ? JSON.parse(raw) : []; } catch (_) { list = []; }
    list.unshift(Object.assign({ at: new Date().toISOString() }, entry));
    await env.KV.put('webhook_trace', JSON.stringify(list.slice(0, 10)),
                     { expirationTtl: 60 * 60 * 24 * 14 });
  } catch (_) { /* a trace must never break the thing it is tracing */ }
}

// ── PROCESS A PAID ORDER ────────────────────────────────────────────────────
// Shared by the live webhook and by the manual replay, so a replayed order goes
// through exactly the same code as a live one — including the receiver's
// dedupe, which is what makes replaying safe to do twice.
//
// Returns { status, detail } where status is what the webhook should answer.
async function processPaidOrder(env, order, how) {
  const attrs = Array.isArray(order.note_attributes) ? order.note_attributes : [];
  let token = '';
  attrs.forEach((a) => { if (a && a.name === '_run21syd_token') token = String(a.value || ''); });

  const label = String(order.name || order.order_number || order.id || '');

  // No token means this order did not come from the entry form — placed by hand
  // in Shopify, or something else from the store. Nothing to register, and
  // retrying will never change that.
  if (!token) return { status: 200, detail: 'no run21syd token on ' + label + ' — nothing to register' };

  let staged = null;
  try {
    const rawStaged = env.KV ? await env.KV.get('order:' + token) : null;
    if (rawStaged) staged = JSON.parse(rawStaged);
  } catch (_) { /* treated as a miss below */ }

  // The token was there but the payload is gone — either it expired (a week-old
  // draft finally paid) or KV is unhappy. A 500 asks Shopify to come back; if it
  // is truly expired the retries fail too and the order sits in Shopify where
  // somebody can see it and enter it by hand.
  if (!staged) return { status: 500, detail: 'staged order not found for the token on ' + label };

  const payload = Object.assign({}, staged, {
    order: label,
    // The Shopify order id is unique per order and identical on every retry, so
    // it is the idempotency key.
    paymentRef: 'RUN21SYD-' + String(order.id),
    method: 'card',
    currency: order.currency || EVENT.currency,
  });

  // THIS IS WHERE THE EMAIL COMES FROM, AND IT IS THE ONLY PLACE. The entry form
  // does not ask for one. Shopify's checkout does, Shopify sends the
  // confirmation to it, and this is our one sight of it — so it is lifted off
  // the webhook here and written onto the order and every entry on it.
  //
  // order.email is what was typed at the checkout; customer.email is the account
  // it was paid from, and is only used if the first is somehow missing.
  //
  // IF IT IS EMPTY, THE ORDER STILL GOES IN. A paid entrant with no address is a
  // person who ran; a refused webhook is a person who paid and is not entered.
  // The note is there so the race office can see which rows need an address
  // typing in before any mail-out.
  const shopEmail = clean(order.email || (order.customer || {}).email, 120).toLowerCase();
  payload.buyerEmail = shopEmail;

  // And a number, on the rare order that carries one. Nothing asks for it and
  // nothing reads it — it is here because writing down a detail Shopify handed
  // over for free costs nothing, and not having it later costs a phone call.
  payload.buyerPhone = clean(order.phone || (order.customer || {}).phone
                             || ((order.shipping_address || {}) || {}).phone, 20);
  if (!shopEmail)
    payload.notes = (payload.notes ? payload.notes + ' | ' : '') +
      'Shopify sent no email address on this order — nothing to write to';

  // What Shopify actually took, against what we priced.
  const paid = money(order.total_price);
  if (paid && Math.abs(paid - money(staged.amount)) > 0.01)
    payload.notes = (payload.notes ? payload.notes + ' | ' : '') +
      'Shopify took $' + paid.toFixed(2) + ' but the order was priced at $' + money(staged.amount).toFixed(2);

  if (how) payload.notes = (payload.notes ? payload.notes + ' | ' : '') + how;

  const res = await receiver(env, payload);
  if (!res || !res.ok)
    return { status: 500, detail: 'receiver refused ' + label + ': ' + ((res && res.error) || 'no answer') };

  return { status: 200, detail: 'written: ' + label + ' — ' + ((res.rows || 0) + ' rows'),
           rows: res.rows, ref: res.ref, duplicate: !!res.duplicate };
}

// ── SHOPIFY WEBHOOK: orders/paid ────────────────────────────────────────────
// This is the moment a registration becomes real. Nothing reaches the sheet
// before it.
//
// THE RETURN CODE MATTERS. Shopify retries a webhook on any non-200, backing off
// over roughly two days. So:
//   200  we are done, or there is nothing we could ever do — stop retrying.
//   500  something transient broke — please come back, and the receiver's
//        dedupe makes the retry harmless.
// Getting this backwards either loses paid orders or hammers Apps Script forever.
async function shopifyWebhook(env, request) {
  const raw = await request.text();
  const sig = request.headers.get('X-Shopify-Hmac-Sha256') || '';

  const good = await verifyShopifyHmac(env.SHOPIFY_CLIENT_SECRET, raw, sig);
  if (!good) {
    // Shopify DID call us and we turned it away. That is a very different
    // problem from Shopify never calling, so it is worth a line in the trace.
    await trace(env, { result: 'REJECTED', detail: 'HMAC did not verify. Either SHOPIFY_CLIENT_SECRET ' +
      'is not the secret of the app that owns this webhook, or something is rewriting the body in transit.',
      hadSignature: !!sig, bodyBytes: raw.length });
    return new Response('unauthorised', { status: 401 });
  }

  let order = null;
  try { order = JSON.parse(raw); } catch (_) {
    await trace(env, { result: 'BAD JSON', detail: 'verified, but the body would not parse' });
    return new Response('bad json', { status: 200 });
  }

  const out = await processPaidOrder(env, order, '');
  await trace(env, {
    result: out.status === 200 ? 'OK' : 'FAILED',
    order: String(order.name || order.id || ''),
    total: order.total_price,
    financialStatus: order.financial_status,
    status: out.status,
    detail: out.detail,
  });

  // The staged payload is deliberately LEFT IN KV to time out on its own.
  // Deleting it here would mean a Shopify retry — which can arrive after a
  // success if our 200 got lost — found nothing and returned 500 forever.
  return new Response(out.detail, { status: out.status });
}

// ── MANUAL REPLAY ───────────────────────────────────────────────────────────
// For an order that was paid while nothing was listening — a webhook that was
// not registered yet, or a run of failures. Fetches the order from Shopify and
// puts it through the same code the webhook uses.
//
// SAFE TO RUN TWICE. The receiver dedupes on the payment reference, which is
// built from the Shopify order id, so a second replay writes nothing and says
// so. It is not safe to run if the staged payload has expired — a week — and it
// will tell you that rather than writing half an order.
async function shopifyReplay(env, which) {
  const q = clean(which, 40);
  if (!q) return { ok: false, error: 'Give an order: ?order=1002 or ?order=<the long numeric id>' };

  let order = null;
  if (/^[0-9]{6,}$/.test(q)) {
    const r = await shopify(env, '/orders/' + q + '.json', 'GET');
    if (!r.ok) return { ok: false, error: r.error };
    order = (r.data || {}).order || null;
  } else {
    const name = q.charAt(0) === '#' ? q : '#' + q;
    const r = await shopify(env, '/orders.json?status=any&limit=50&name=' + encodeURIComponent(name), 'GET');
    if (!r.ok) return { ok: false, error: r.error };
    order = ((r.data || {}).orders || [])[0] || null;
  }
  if (!order) return { ok: false, error: 'No order found for ' + q };

  const out = await processPaidOrder(env, order, 'replayed by hand on ' + new Date().toISOString().slice(0, 10));
  await trace(env, { result: out.status === 200 ? 'REPLAY OK' : 'REPLAY FAILED',
                     order: String(order.name || order.id || ''), status: out.status, detail: out.detail });
  return { ok: out.status === 200, order: order.name, id: order.id,
           financialStatus: order.financial_status, total: order.total_price,
           rows: out.rows, duplicate: out.duplicate, detail: out.detail };
}

// A quick look at what Shopify has, so you can find the order to replay without
// digging through the admin. Names and totals only.
async function shopifyOrders(env) {
  const r = await shopify(env, '/orders.json?status=any&limit=20', 'GET');
  if (!r.ok) return { ok: false, error: r.error };
  const list = ((r.data || {}).orders || []).map((o) => {
    const attrs = Array.isArray(o.note_attributes) ? o.note_attributes : [];
    let hasToken = false;
    attrs.forEach((a) => { if (a && a.name === '_run21syd_token') hasToken = true; });
    return {
      id: o.id, order: o.name, created: o.created_at,
      total: o.total_price, currency: o.currency,
      // THE ONE THAT MATTERS. orders/paid only fires when a payment is
      // captured. Anything sitting at 'pending' never triggered the webhook and
      // never will — that is a gateway question, not a code one.
      financialStatus: o.financial_status,
      fromEntryForm: hasToken,
    };
  });
  return { ok: true, count: list.length, orders: list };
}

// ── SHOPIFY SETUP AND DIAGNOSTICS ───────────────────────────────────────────
// Both of these are for getting the build stood up. DELETE THEM BEFORE GO-LIVE.
async function shopifyDiag(env) {
  const t = await shopifyToken(env);
  if (!t.ok) return { ok: false, error: t.error };
  const shop = await shopify(env, '/shop.json', 'GET');
  if (!shop.ok) return { ok: false, error: shop.error };
  const s = (shop.data || {}).shop || {};
  const scopes = String(t.scope || '');
  // WRITE COVERS READ. Shopify's write_X scopes include read access, so an app
  // granted write_orders satisfies a read_orders requirement even though the
  // literal string is absent from the granted list. A plain substring search
  // cries wolf on a perfectly good app — do not "simplify" this back.
  const has = (want) => {
    if (scopes.indexOf(want) !== -1) return true;
    if (want.indexOf('read_') === 0) return scopes.indexOf('write_' + want.slice(5)) !== -1;
    return false;
  };
  const need = ['write_draft_orders', 'read_draft_orders', 'write_orders', 'read_orders', 'write_products', 'read_products'];
  const missing = need.filter((x) => !has(x));
  const hooks = await shopify(env, '/webhooks.json', 'GET');
  const list = hooks.ok ? ((hooks.data || {}).webhooks || []) : [];
  return {
    ok: true,
    store: s.name, domain: s.myshopify_domain, currency: s.currency,
    // The store must be in AUD or every price on the checkout is a different
    // number from the one on the form.
    currencyMatches: String(s.currency || '') === EVENT.currency,
    scopes: scopes,
    scopesOk: missing.length === 0,
    missingScopes: missing,
    webhooks: list.map((w) => ({ id: w.id, topic: w.topic, address: w.address })),
    testPayments: TEST_PAYMENTS,
  };
}

async function shopifySetup(env, origin) {
  const address = origin + '/api/shopify/webhook';
  const existing = await shopify(env, '/webhooks.json', 'GET');
  if (existing.ok) {
    const list = (existing.data || {}).webhooks || [];
    const already = list.filter((w) => w.topic === 'orders/paid' && w.address === address)[0];
    if (already)
      return { ok: true, already: true, id: already.id, address: address,
               message: 'The orders/paid webhook was already registered. Nothing to do — do not run this again.' };
  }
  const made = await shopify(env, '/webhooks.json', 'POST', {
    webhook: { topic: 'orders/paid', address: address, format: 'json' },
  });
  if (!made.ok) return { ok: false, error: made.error };
  const w = (made.data || {}).webhook || {};
  return { ok: true, id: w.id, topic: w.topic, address: w.address,
           message: 'orders/paid is registered. Run this ONCE — running it again just makes duplicates.' };
}

// ── DASHBOARD SESSIONS ──────────────────────────────────────────────────────
// One shared password, as the brief asks. The RECEIVER holds the password and
// checks it, so changing it is a one-line edit in the Apps Script and a
// redeploy — no Worker change, no secret to rotate here.
//
// Because it is shared, the changes log records that a change was made "by
// organiser" and not by whom. If that ever matters, the emailed-code model from
// XRACE is the upgrade.
async function authPassword(env, password) {
  const res = await receiver(env, { action: 'auth-password', password: clean(password, 40) });
  if (!res || !res.ok) return { ok: false, error: (res && res.error) || 'That password did not work.' };
  if (!env.KV) return { ok: false, error: 'The KV binding is missing on the Worker, so sign-in cannot be kept.' };
  const key = crypto.randomUUID().replace(/-/g, '');
  await env.KV.put('sess:' + key, 'dashboard', { expirationTtl: SESSION_TTL });
  return { ok: true, session: key };
}

async function sessionOk(env, key) {
  const k = clean(key, 64).replace(/[^A-Za-z0-9]/g, '');
  if (!k || !env.KV) return false;
  try { return !!(await env.KV.get('sess:' + k)); } catch (_) { return false; }
}

// ── HEALTH: THE HANDSHAKE ───────────────────────────────────────────────────
// Reporting whether the variables are FILLED IN is nearly useless — it says
// "there is a token" and cannot say whether it is the RIGHT token. So health
// actually TALKS to the receiver: it sends a promo-code lookup for a code that
// does not exist. Harmless, writes nothing, consumes nothing, and the answer
// separates the two cases perfectly —
//   token good  -> 'not_found', because there is no such code
//   token bad   -> 'unauthorised', before it looks at anything
//
// THE SECRET IS NEVER PRINTED. Only its LENGTH and whether it has whitespace
// stuck to it. RUN21SYD2026token is 17 characters; a paste that picked up a
// trailing newline reads 18 and is otherwise completely invisible.
async function handshake(env) {
  const out = { tried: false, ok: false, detail: '' };
  if (!env.WEBHOOK_URL || !env.WEBHOOK_TOKEN) {
    out.detail = 'Not tried — WEBHOOK_URL or WEBHOOK_TOKEN is missing.';
    return out;
  }
  out.tried = true;
  const res = await receiver(env, { action: 'validate-code', code: '__health_check__' });
  if (res && res.error === 'unauthorised') {
    out.detail = 'REJECTED. The receiver will not accept this token. The Worker WEBHOOK_TOKEN ' +
                 'and the receiver Script Property RUN21SYD_WEBHOOK_TOKEN do not match.';
    return out;
  }
  if (res && res.ok === false && res.reason) { out.ok = true; out.detail = 'Accepted.'; return out; }
  if (res && res.ok === true) { out.ok = true; out.detail = 'Accepted.'; return out; }
  if (res && res.error) {
    out.detail = 'COULD NOT REACH THE RECEIVER (this is not a token fault): ' + String(res.error).slice(0, 200);
    return out;
  }
  out.detail = 'Unclear answer from the receiver: ' + JSON.stringify(res).slice(0, 200);
  return out;
}

// The token's shape, never its value. Whitespace is called out separately
// because it is the one fault you cannot see by looking.
function tokenShape(tok) {
  const raw = String(tok == null ? '' : tok);
  return {
    length: raw.length,
    expected: 17,
    lengthLooksRight: raw.length === 17,
    hasWhitespace: raw !== raw.trim() || raw.indexOf(' ') !== -1,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// SHARED LOOK — RUN 21, taken off the live Shopify site rather than off the
// brief's Dark Blue row. Dark Blue is gone. If you want it back it is one
// variable block, but nothing else in this file knows the difference.
//
// THE GRADIENT IS THE BRAND. Orange #f26522 running through to teal #2fae8f,
// left to right, fixed behind the whole page so it does not slide about while
// somebody scrolls a long form on a phone.
//
// ON THE GRADIENT: white Bebas Neue, and nothing else. Body copy never sits
// directly on it — it goes in a white card or on a dark scrim panel, because
// grey-on-orange-into-teal is unreadable at every point along the sweep.
//
// IN THE CARDS: near-black #16232b on white, Poppins. Secondary #5b6a72 is the
// floor and nothing dimmer goes on a page that gets read one-handed at a start
// line.
//
// THE BUTTONS. Two kinds, deliberately:
//   ON THE GRADIENT — white pill, orange text. This is the site's own
//     "ENTER HERE" button and it breaks the 364 white-text-on-fills rule. It is
//     kept because it is the brand, the same way OCEAN keeps its yellow.
//   IN A CARD — orange fill, white text. A white button on a white card is
//     not a button, it is a suggestion.
// Both are 999px pills, matching the site.
//
// Headings Bebas Neue, body Poppins, both off Google Fonts, both already in use
// on run21.com.au so nothing new is being introduced.
//
// GREEN still means "a file moves" and nothing else — exports, copy buttons,
// hints, the test banner. Admin is still the standard 364 light red, so a
// screenshot of the back office can never be mistaken for the entry form.
//
// FIXED and not part of the look: 14px cards, 12px inputs, 999px pills.
// ═══════════════════════════════════════════════════════════════════════════
const CSS = `
:root{
  --grad:linear-gradient(100deg,#f26522 0%,#e07a33 22%,#8f9a5a 58%,#4fae91 82%,#2fae8f 100%);
  /* NOT WHITE — 86% white, and NO BLUR. The blur was the mistake in the first
     pass: it averages the gradient into one flat tint behind the card, so the
     card just looks a slightly different colour instead of looking like there
     is a gradient underneath it. Take the blur off and the sweep travels across
     the card the way it travels across the page, which is the whole point.
     80%, which is the floor. Under this the orange starts tinting body copy,
     which photographs beautifully and is unreadable on a phone in the sun. If
     it still wants to be more transparent, the answer is a lighter GRADIENT
     behind it, not a thinner card.
     --raised is ANYTHING YOU CLICK — the distance and pass cards, the pills, the
     small buttons. Those are solid bright white on purpose, so they lift off
     the translucent card and it is obvious they are the things to press. The
     card behind them is the paper; these are the buttons on it. */
  --panel:rgba(255,255,255,.80); --raised:#ffffff;
  /* A soft tinted line rather than a flat grey rule. #e2e8ea on a translucent
     panel reads as a cut edge — the card looks stamped out of the page instead
     of sitting on it. Still comfortably visible, which is the rule; just not a
     hard one. --edge is the outermost border, a pale highlight rather than a
     line, because the thing behind it is a gradient and a grey rim against that
     is the harshest join on the page. */
  --line:rgba(22,35,43,.11); --edge:rgba(255,255,255,.62);
  --ink:#16232b; --muted:#5b6a72; --dim:#5b6a72;
  --accent:#f26522; --accent2:#2fae8f;
  --btn:#f26522; --btn-ink:#ffffff; --btn-hover:#d9551a; --btn-dark:#b8480f;
  --pill:#f26522; --pill-ink:#ffffff;
  --on-grad:#ffffff;
  /* The translucent panels on the FAQ page. White at 14% with a light edge —
     enough to hold white text over any point of the sweep. */
  --scrim:rgba(255,255,255,.16);
  --scrim-line:rgba(255,255,255,.30);
  --good:#0d7a4f; --bad:#c0261b; --warn:#8a5a00;
  --msg-good-bg:#e7f6ee; --msg-good-ink:#0b5e40; --msg-good-line:#a5dcc2;
  --msg-bad-bg:#fdecea; --msg-bad-ink:#8f1710; --msg-bad-line:#f3b6b1;
  --warn-bg:#fff6e0; --warn-line:#e8c877;
  --dl-bg:#e7f6ee; --dl-line:#a5dcc2; --dl-title:#0b5e40; --dl-sub:#3f7f65;
  --dl-btn:#0d7a4f; --dl-btn-ink:#ffffff; --dl-btn-hover:#11955f;
  --head:'Bebas Neue',Impact,'Arial Narrow',sans-serif;
  --body:'Poppins',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
}
/* The back office. Standard 364 light red — no gradient, because a dashboard is
   read for an hour at a time and a gradient behind a spreadsheet is a headache. */
body.admin{
  /* The back office keeps solid surfaces. There is no gradient behind it to
     show through, and a dashboard read for an hour at a stretch does not want
     frosted glass. */
  --panel:#ffffff; --raised:#fffafa; --line:#f0cdca; --edge:#f0cdca;
  --ink:#1a1010; --muted:#6b4a47; --dim:#6b4a47;
  --accent:#dc291e; --accent2:#dc291e;
  --btn:#dc291e; --btn-ink:#ffffff; --btn-hover:#b81f16; --btn-dark:#8f1710;
  --pill:#dc291e; --pill-ink:#ffffff;
  --on-grad:#1a1010; --scrim:#ffffff; --scrim-line:#f0cdca;
  background:#fbf2f1!important;
}
*{box-sizing:border-box}
/* background-attachment is deliberately NOT fixed — fixed backgrounds stutter
   badly while scrolling on iOS and most of this form gets filled in on a phone.
   min-height:100vh is what keeps the sweep whole on a short page.
   THERE IS NO BACKGROUND ON html. There was, briefly, and inside an iframe that
   colour IS the page: body.embed goes transparent, html does not, and the
   embedded widget sat in a solid teal box on the Shopify page. If you ever want
   the html fallback back, exclude the embed. */
body{margin:0;min-height:100vh;color:var(--ink);background:var(--grad);
  background-repeat:no-repeat;background-size:cover;font-family:var(--body);
  font-weight:400;line-height:1.6;-webkit-font-smoothing:antialiased}
h1,h2,h3,.display{font-family:var(--head);font-weight:400;letter-spacing:.02em;
  line-height:1.02;margin:0;color:var(--ink);text-transform:uppercase}
h1{font-size:clamp(38px,7.5vw,64px)}
h2{font-size:28px;margin-bottom:14px;color:var(--ink)}
h3{font-size:19px;color:var(--accent)}
a{color:var(--accent);text-underline-offset:3px}
.wrap{max-width:860px;margin:0 auto;padding:0 18px 80px}
.wide{max-width:1180px}
/* THE HEADER IS THE LOGO AND A WAY BACK. There is still NO NAV — the lookup and
   Manage my registration live embedded on the Shopify site, and pointing at them
   from here would only teach people to bookmark the 364 subdomain. The one link
   goes back to run21.com.au, because somebody with a question part-way through
   a form otherwise has only the back button, and that is an abandoned entry. */
header.top{margin:0 0 18px;padding:18px 4px;display:flex;align-items:center;
  justify-content:space-between;gap:14px;flex-wrap:wrap}
.logo{display:block;height:${LOGO_H}px;width:auto;max-width:min(62vw,320px)}
@media(max-width:520px){.logo{height:${Math.round(LOGO_H * 0.8)}px}}
.brand{font-family:var(--head);font-size:38px;letter-spacing:.04em;color:var(--on-grad);line-height:1}
.brand span{color:var(--on-grad);opacity:.85}
body.admin .brand{color:var(--accent)}
/* On the gradient, so white — and underlined on hover rather than coloured,
   because there is no colour that reads as a link across an orange-to-teal
   sweep. */
.backlink{color:var(--on-grad);font-size:13px;font-weight:600;letter-spacing:.04em;
  text-decoration:none;opacity:.92;white-space:nowrap}
.backlink:hover{text-decoration:underline}
body.admin .backlink{color:var(--muted)}
.heroimg{display:block;width:100%;height:auto;border-radius:14px;margin:0 0 18px}
/* The hero sits ON the gradient, the way the site's own does — white Bebas over
   the sweep, with a light scrim so the body line under it stays readable. */
.hero{background:var(--scrim);border:1.5px solid var(--scrim-line);border-radius:14px;
  padding:22px 24px 26px;margin-bottom:22px;color:var(--on-grad)}
.hero h1{color:var(--on-grad)}
.hero .heroimg{margin:-22px -24px 18px;width:calc(100% + 48px);max-width:none;border-radius:14px 14px 0 0}
.hero .date{color:var(--on-grad);font-weight:600;font-size:12.5px;letter-spacing:.16em;text-transform:uppercase;opacity:.92}
.hero p{color:var(--on-grad);margin:12px 0 0;max-width:58ch;opacity:.95}
.hero a{color:var(--on-grad);font-weight:600}
/* NO backdrop-filter. See the note on --panel: blurring is what turned this
   into a colour change instead of a gradient you can see through. */
.card{background:var(--panel);border:1.5px solid var(--edge);border-radius:14px;padding:20px;margin-bottom:16px;
  box-shadow:0 14px 40px rgba(11,26,32,.09)}
.card.tight{padding:15px 17px}
/* Step headings sit on the gradient between cards, so they get the scrim
   treatment and white type rather than a white plate of their own. */
.step{display:flex;align-items:baseline;gap:10px;margin:26px 0 12px;flex-wrap:wrap;
  background:var(--scrim);border:1.5px solid var(--scrim-line);border-radius:999px;padding:10px 22px}
.step b{font-family:var(--head);font-size:26px;font-weight:400;color:var(--on-grad);letter-spacing:.03em;text-transform:uppercase}
.step i{font-style:normal;color:var(--on-grad);font-size:11.5px;font-weight:600;letter-spacing:.15em;text-transform:uppercase;opacity:.85}
label{display:block;font-size:11.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;
  color:var(--muted);margin:0 0 6px}
input,select,textarea{width:100%;padding:12px 13px;background:rgba(255,255,255,.72);
  border:1.5px solid var(--line);border-radius:12px;color:var(--ink);font-size:16px;font-family:inherit}
input::placeholder{color:#9aa8ae;opacity:1}
input:hover,select:hover{border-color:var(--accent)}
input:focus,select:focus,button:focus-visible,.pill:focus-visible,.opt:focus-visible{
  outline:3px solid var(--accent);outline-offset:2px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.grid .full{grid-column:1/-1}
@media(max-width:640px){.grid{grid-template-columns:1fr}}
/* ONE QUESTION PER LINE on the entry form, at every screen size. The back
   office can put two things side by side; the thing somebody fills in on a
   phone in a car park cannot. */
.stack{display:grid;grid-template-columns:1fr;gap:14px}
.draftbox{border-top:1.5px solid var(--line);padding-top:18px;margin-top:18px}
.dhead{display:flex;align-items:baseline;gap:10px;margin:0 0 16px;flex-wrap:wrap}
.dhead b{font-family:var(--head);font-size:27px;font-weight:400;color:var(--accent);
  letter-spacing:.02em;text-transform:uppercase}
.dhead i{font-style:normal;color:var(--ink);font-size:13px;font-weight:600}
.field{margin-bottom:14px}
.pills{display:flex;flex-wrap:wrap;gap:8px}
.pill{padding:10px 16px;border-radius:999px;border:1.5px solid var(--line);background:var(--raised);
  color:var(--ink);font-size:14px;font-weight:500;cursor:pointer;transition:.12s;font-family:inherit}
.pill:hover{border-color:var(--accent);color:var(--accent)}
.pill.on{background:var(--pill);border-color:var(--pill);color:var(--pill-ink);font-weight:600}
.pill.sm{padding:7px 13px;font-size:13px}
.pill .t{display:block;font-size:15px;font-weight:600;line-height:1.2}
.pill .s{display:block;font-size:11px;font-weight:500;opacity:.75;letter-spacing:.04em}
.opts{display:grid;gap:10px}
.opt{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:15px 17px;
  border:1.5px solid rgba(22,35,43,.07);border-radius:14px;background:var(--raised);cursor:pointer;
  transition:.12s;text-align:left;width:100%;color:var(--ink);font-family:inherit}
.opt:hover{border-color:var(--accent)}
.opt.on{border-color:var(--accent);box-shadow:inset 0 0 0 2px var(--accent);background:rgba(242,101,34,.09)}
.opt.locked{cursor:default}
.opt .t{display:block;font-weight:600;font-size:16px;color:var(--ink)}
.opt .s{display:block;color:var(--muted);font-size:13px;margin-top:2px}
/* Same brand orange, one step down in size. At 28px hard against a near-white
   card it was the loudest thing on the page by some distance. */
.opt .p{font-family:var(--head);font-size:25px;color:var(--accent);white-space:nowrap;letter-spacing:.02em;text-align:right}
/* "FROM" sits above the figure in body type, small and quiet, so the number is
   still the thing you see. Without it the distance cards read as a flat price
   and nobody finds out the series passes cost more until they have clicked. */
.opt .p .from{display:block;font-family:var(--body);font-size:10px;font-weight:600;
  letter-spacing:.14em;text-transform:uppercase;color:var(--muted);line-height:1.4}
.tag{display:inline-block;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:600;
  letter-spacing:.08em;text-transform:uppercase;background:var(--accent);color:#fff}
/* Orange fill, white text — this one lives inside a white card. */
button.go{width:100%;padding:16px;border:0;border-radius:999px;background:var(--btn);color:var(--btn-ink);
  font-family:var(--head);font-size:25px;letter-spacing:.05em;cursor:pointer;text-transform:uppercase}
button.go:hover{background:var(--btn-hover)}
button.go:active{transform:translateY(1px)}
button.go:disabled{opacity:.5;cursor:wait;transform:none}
button.go.alt{background:var(--raised);color:var(--accent);box-shadow:inset 0 0 0 2px var(--accent)}
button.go.alt:hover{background:rgba(242,101,34,.09)}
/* The site's own pill: white fill, orange text. On the gradient only. */
button.ongrad{padding:14px 26px;border-radius:999px;border:0;background:#ffffff;color:var(--accent);
  font-family:var(--head);font-size:20px;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}
button.ongrad:hover{background:#fff1e9}
button.ghost{padding:12px 18px;border-radius:999px;border:1.5px solid var(--line);background:var(--raised);
  color:var(--ink);font-weight:500;font-size:14px;cursor:pointer;font-family:inherit}
button.ghost:hover{border-color:var(--accent);color:var(--accent)}
button.sm{padding:8px 13px;font-size:13px;border-radius:999px;border:1.5px solid var(--line);
  background:var(--raised);color:var(--ink);cursor:pointer;font-weight:500;font-family:inherit}
button.sm:hover{border-color:var(--accent);color:var(--accent)}
button.sm.danger:hover{border-color:var(--bad);color:var(--bad)}
.gorow{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}
@media(max-width:560px){.gorow{grid-template-columns:1fr}}
.gorow button.go{font-size:21px;padding:15px 12px}
.cancelrow{text-align:center;margin-top:12px}
.cancelrow button{background:none;border:0;color:var(--muted);font-family:inherit;font-size:13px;
  cursor:pointer;text-decoration:underline;text-underline-offset:3px;padding:6px}
.cancelrow button:hover{color:var(--bad)}
.total{display:flex;justify-content:space-between;gap:12px;padding:8px 0;color:var(--muted);font-size:14px}
.total b{color:var(--ink)}
.total.big{border-top:1.5px solid var(--line);margin-top:8px;padding-top:14px;font-size:16px}
.total.big b{font-family:var(--head);font-size:34px;color:var(--accent);letter-spacing:.02em}
.msg{padding:13px 15px;border-radius:12px;font-size:14px;margin-bottom:14px;display:none;font-weight:500}
.msg.bad{background:var(--msg-bad-bg);color:var(--msg-bad-ink);border:1.5px solid var(--msg-bad-line);display:block}
.msg.good{background:var(--msg-good-bg);color:var(--msg-good-ink);border:1.5px solid var(--msg-good-line);display:block}
/* THE FOOTER ANSWERS TWO QUESTIONS AND STOPS. "Is this the right place?" and
   "who do I ask?". Everything else — the course, the schedule, what to bring —
   belongs on run21.com.au, where it is edited by the people who know it and
   does not drift out of date in a Worker nobody thinks to check. */
.foot{text-align:center;color:var(--on-grad);font-size:12.5px;padding:30px 10px 34px;opacity:.95;line-height:1.7}
.foot b{color:var(--on-grad);font-weight:600}
.foot a{color:var(--on-grad);font-weight:600;text-underline-offset:3px}
.foot .where{font-size:13.5px;font-weight:600}
.foot .links{margin-top:10px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:center}
.foot .sep{opacity:.55}
.foot .fine{margin-top:12px;font-size:11.5px;opacity:.75}
body.admin .foot{color:var(--muted)}
body.admin .foot a,body.admin .foot b{color:var(--muted)}
/* Was a yellow warning panel, which made a helpful note about wave times look
   like something had gone wrong. It is information, so it reads as information:
   the brand teal, quietly. */
.advisory{background:rgba(47,174,143,.10);border:1.5px solid rgba(47,174,143,.34);border-radius:12px;
  padding:13px 15px;color:var(--ink);font-size:13px;line-height:1.6;margin:0 0 14px}
/* The .phone rules that used to sit here styled the mobile field and its inline
   country picker. Both went on 16 September 2026. */
.hint{background:var(--dl-bg);border:1.5px solid var(--dl-line);border-radius:12px;
  padding:13px 15px;margin-bottom:16px;color:var(--dl-title);font-size:13.5px;line-height:1.55}
.mut{color:var(--muted)}
.small{font-size:13px}
/* Deliberately NOT --raised. These are rows you read back, not things you
   press, and making them bright white too would have every box on the card
   looking equally clickable. */
.entry{border:1.5px solid rgba(22,35,43,.07);border-radius:14px;background:rgba(255,255,255,.5);
  padding:14px 16px;margin-bottom:10px}
.entry .hd{display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap}
.entry .hd b{font-size:15.5px}
.entry .who{color:var(--muted);font-size:13px;margin-top:6px;line-height:1.6}
.entry .who i{font-style:normal;color:var(--ink);font-weight:600}
table{width:100%;border-collapse:collapse;font-size:14px}
th{text-align:left;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);
  padding:8px 10px;border-bottom:1.5px solid var(--line);font-weight:600}
td{padding:10px;border-bottom:1px solid var(--line);color:var(--ink);vertical-align:top}
tr:last-child td{border-bottom:0}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:18px}
.kpi{background:var(--panel);border:1.5px solid var(--edge);border-radius:14px;padding:16px}
.kpi .n{font-family:var(--head);font-size:38px;color:var(--accent);line-height:1}
.kpi .l{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:600;margin-top:4px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}
@media(max-width:900px){.two{grid-template-columns:1fr}}
.testbar{background:var(--dl-bg);border:1.5px solid var(--dl-line);border-radius:14px;
  padding:14px 16px;margin-bottom:16px;color:var(--dl-title);font-size:13.5px}
.testbar b{color:var(--dl-sub);text-transform:uppercase;letter-spacing:.08em;font-size:12px;display:block;margin-bottom:3px}
.dl{background:var(--dl-bg);border:1.5px solid var(--dl-line);border-radius:14px;padding:16px 18px;margin-bottom:20px}
.dl .hd{display:flex;align-items:baseline;gap:10px;margin-bottom:12px;flex-wrap:wrap}
.dl .hd b{font-family:var(--head);font-size:23px;font-weight:400;color:var(--dl-title);letter-spacing:.02em;text-transform:uppercase}
.dl .hd i{font-style:normal;color:var(--dl-sub);font-size:12px;font-weight:500;letter-spacing:.1em;text-transform:uppercase}
.dl .btns{display:flex;gap:9px;flex-wrap:wrap}
.dlbtn{padding:11px 16px;border-radius:999px;border:1.5px solid var(--dl-line);background:var(--dl-btn);
  color:var(--dl-btn-ink);font-size:14px;font-weight:500;cursor:pointer;white-space:nowrap;font-family:inherit}
.dlbtn:hover{background:var(--dl-btn-hover)}
.dlbtn.raw{background:transparent;color:var(--dl-title)}
.backdrop{position:fixed;inset:0;background:rgba(11,26,32,.6);display:none;
  align-items:center;justify-content:center;padding:18px;z-index:100}
.backdrop.on{display:flex}
.modal{background:#ffffff;border:1.5px solid var(--line);border-radius:14px;max-width:760px;width:100%;padding:26px}
.modal .lead{color:var(--muted);font-size:14.5px;margin:0 0 16px}
.modal .pre{background:var(--raised);border:1.5px solid var(--line);border-radius:12px;padding:12px;
  font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;color:var(--muted);
  white-space:pre;overflow:auto;max-height:280px;line-height:1.5}
.modal .count{font-size:12px;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin:12px 0 6px}
.modal .row{display:flex;gap:10px}
.modal .row button{flex:1}
.copied{background:var(--dl-btn-hover)!important}
/* ── THE EMBEDDED WIDGETS ───────────────────────────────────────────────────
   The lookup and Manage my registration both get dropped into the Shopify site
   in an iframe, so they are self-contained. Every rule is prefixed .lk or .mg,
   nothing inherits a size from the host theme, and the background is
   transparent so they sit on whatever the Shopify page happens to be. */
.lk,.mg{max-width:560px;margin:0 auto;background:#ffffff;border:1.5px solid rgba(22,35,43,.09);
  border-radius:16px;overflow:hidden;box-shadow:0 14px 40px rgba(11,26,32,.10)}
.lk-cell{background:#ffffff}
.mg{max-width:640px}
.lk-head,.mg-head{background:var(--grad);padding:26px 22px;text-align:center}
.lk-head h2,.mg-head h2{font-family:var(--head);color:#ffffff;font-size:30px;letter-spacing:.03em;
  margin:0;text-transform:uppercase;line-height:1.05}
.lk-head p,.mg-head p{color:rgba(255,255,255,.92);font-size:12.5px;font-weight:500;margin:7px 0 0;
  letter-spacing:.06em;text-transform:uppercase}
.lk-body,.mg-body{padding:22px 20px 24px}
.lk-step{text-align:center;font-size:11.5px;font-weight:600;letter-spacing:.13em;
  text-transform:uppercase;color:var(--muted);margin:0 0 12px}
.lk input{text-align:center;font-weight:500}
.lk-go{width:100%;margin-top:12px;padding:15px;border:0;border-radius:999px;background:var(--btn);
  color:#ffffff;font-family:var(--head);font-size:23px;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}
.lk-go:hover{background:var(--btn-hover)}
.lk-go:disabled{opacity:.55;cursor:wait}
.lk-count{text-align:center;font-size:12.5px;font-weight:500;color:var(--muted);margin:14px 0 0}
.lk-card{border:1.5px solid var(--line);border-radius:14px;padding:16px 14px 18px;margin-top:14px;
  text-align:center;background:var(--raised)}
.lk-bib{display:inline-block;border-radius:12px;overflow:hidden;min-width:96px;margin-bottom:12px}
.lk-bib .l{background:var(--accent);color:#ffffff;font-size:10.5px;font-weight:600;
  letter-spacing:.16em;text-transform:uppercase;padding:4px 0}
.lk-bib .n{background:#16232b;color:#ffffff;font-family:var(--head);font-size:34px;
  letter-spacing:.03em;padding:8px 14px 6px;line-height:1}
.lk-name{font-family:var(--head);font-size:24px;color:var(--ink);text-transform:uppercase;letter-spacing:.02em;line-height:1.1}
.lk-sub{font-size:11.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);margin-top:3px}
.lk-detail{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:13px}
.lk-cell{border:1.5px solid var(--line);border-radius:10px;padding:8px 4px;background:var(--panel)}
.lk-cell .l{font-size:9.5px;font-weight:600;letter-spacing:.13em;text-transform:uppercase;color:var(--accent2);margin-bottom:2px}
.lk-cell .v{font-family:var(--head);font-size:19px;letter-spacing:.02em;color:var(--ink);line-height:1.15}
.lk-cell .v.tbc{color:var(--muted)}
.lk-manage{display:inline-block;margin-top:14px;font-size:13.5px;font-weight:600;color:#ffffff;
  background:var(--accent2);border-radius:999px;padding:10px 18px;text-decoration:none}
.lk-manage:hover{background:#27967b;color:#ffffff}
.lk-none{text-align:center;font-size:13.5px;color:var(--muted);padding:18px 6px 4px;line-height:1.6}
/* EMBEDDED. Transparent, no min-height (an iframe is exactly as tall as we tell
   it to be), and no max-width — the Shopify page's own column decides how wide
   this is, which is the only sane arrangement when we do not own the page.
   A 560px card floating in the middle of a 1200px section is what looked odd. */
body.embed{background:transparent!important;min-height:0}
body.embed .wrap{max-width:none;padding:0}
body.embed .lk,body.embed .mg{max-width:none;margin:0}
/* ONE COLUMN, ALWAYS. Freddo's call, and he is right: a runner is scanning for
   their own name, and a single list read top to bottom is faster to scan than a
   grid you have to zigzag through. Do not put the two and three across
   breakpoints back. */
.lk-results{display:grid;grid-template-columns:1fr;gap:12px}
.lk-results .lk-card{margin-top:0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`;

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">`;

// theme: '' (public Run 21 gradient) · 'admin' (standard light red) · 'embed'
//
// STILL NO PUBLIC NAV. The entrant lookup and Manage my registration live on the
// Shopify site as embedded widgets, and linking to them from here would teach
// people to bookmark the 364 subdomain instead of run21.com.au. What the header
// does carry is the logo and one way back to the main site.
function siteHeader() {
  const mark = LOGO_IMG
    ? '<img class="logo" src="' + esc(LOGO_IMG) + '" alt="' + esc(EVENT.name) + '">'
    : '<div class="brand">RUN<span>21</span></div>';
  // The logo goes to the main site when there is one to go to, because that is
  // what a logo does everywhere else on the internet. With no SITE_URL it goes
  // to the top of the form instead.
  const home = SITE_URL || '/';
  return `<header class="top">
  <a href="${esc(home)}" style="text-decoration:none;display:block">${mark}</a>
  ${SITE_URL ? `<a class="backlink" href="${esc(SITE_URL)}">&larr; Back to run21.com.au</a>` : ''}
</header>`;
}

function siteFooter() {
  const links = [];
  if (FAQ_URL) links.push('<a href="' + esc(FAQ_URL) + '">Questions? Read the FAQ</a>');
  if (SITE_URL) links.push('<a href="' + esc(SITE_URL) + '">run21.com.au</a>');
  if (CONTACT_EMAIL) links.push('<a href="mailto:' + esc(CONTACT_EMAIL) + '">' + esc(CONTACT_EMAIL) + '</a>');
  const joined = links.join('<span class="sep">·</span>');
  return `<div class="foot">
  <div class="where">Newington Armory, Sydney Olympic Park</div>
  <div>${RACES.map((r) => esc(r.date.replace('Sunday ', ''))).join(' &middot; ')}</div>
  ${joined ? '<div class="links">' + joined + '</div>' : ''}
  <div class="fine">Entries are handled for ${esc(EVENT.client)} by 364 Digital. Payment is taken securely by Shopify.</div>
</div>`;
}

function shell(title, nav, body, theme) {
  return `<!doctype html><html lang="en-AU"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" type="image/svg+xml" href="/favicon.svg">
<title>${esc(title)} — ${esc(EVENT.short)}</title>
${FONTS}
<style>${CSS}</style>
</head><body class="${theme === 'admin' ? 'admin' : (theme === 'embed' ? 'embed' : '')}">
<div class="wrap${nav === 'dashboard' ? ' wide' : ''}">
${theme === 'embed' ? '' : (theme === 'admin'
  ? `<header class="top"><div class="brand">RUN<span>21</span></div></header>`
  : siteHeader())}
${body}
${theme === 'embed' ? '' : (theme === 'admin'
  ? `<div class="foot">${esc(EVENT.name)} · ${esc(EVENT.client)}</div>`
  : siteFooter())}
</div>
</body></html>`;
}

function heroImg() {
  if (!HERO_IMG) return '';
  return '<img class="heroimg" src="' + esc(HERO_IMG) + '" alt="' + esc(HERO_ALT) + '">';
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE: ENTER  ( / )
//
// ONE PAGE, NO MODALS. Distance, entry type, which races, who is running,
// protection — then shirts... no. Then pay. That is the whole thing.
//
// THE ORDER IS BUILT UP AND SHOWN BACK. Somebody entering themselves and their
// partner sees both listed before they pay, which is the only way they spot
// that the second one is missing. Every entry in the list can be removed.
//
// THE RACE PICKER FOLLOWS THE PASS. A single shows three cards and takes one; a
// two-series takes two and stops you at two; a three-series shows all three
// already ticked, locked, because there is nothing to decide.
//
// EVERYTHING IS KEPT IN localStorage, so the back button from Shopify is
// survivable.
// ═══════════════════════════════════════════════════════════════════════════
function pageEnter() {
  const testBar = TEST_PAYMENTS ? `
<div class="testbar">
  <b>Test mode</b>
  Payment is not switched on for this event yet. You can build and submit a whole order,
  but nothing is charged, no card details are taken and Shopify is never contacted.
</div>` : '';

  const body = `
<div class="hero">
  ${heroImg()}
  <div class="date">Race Two · Sunday 6 December 2026</div>
  <h1>21, 10 or 5 kilometres.</h1>
  <p>Newington Armory, alongside the Parramatta River at Sydney Olympic Park. Pick your distance
     and we will see you on the start line. It takes about two minutes.</p>
</div>

${testBar}
<div id="err" class="msg"></div>

<div class="step"><b>Your entry</b><i>Step one</i></div>
<div class="card">
  <div id="orderList"></div>
  <div id="draftPanel"></div>
  <div id="addRow" style="display:none">
    <button class="ghost" id="addEntry" type="button">+ Add another entry</button>
  </div>
</div>

<div id="payStep" style="display:none">
  <div class="step"><b>Pay</b><i>Last step</i></div>
  <div class="card">
    <div class="field">
      <label for="promo">Promo code (if you have one)</label>
      <div style="display:flex;gap:8px">
        <input id="promo" placeholder="Optional" autocapitalize="characters">
        <button class="ghost" id="applyPromo" type="button">Apply</button>
      </div>
      <div id="promoMsg" class="mut small" style="margin-top:6px"></div>
    </div>
    <div id="summary"></div>
    <button class="go" id="pay" type="button">Pay now</button>
    <div class="mut small" style="text-align:center;margin-top:10px" id="payNote">
      You will be asked for your email address on the payment page, and your confirmation goes there.
      Your race number and start wave go up on Find my entry as soon as you have paid — look yourself
      up any time by last name.
    </div>
  </div>
</div>
${enterScript()}`;
  return shell('Enter', 'enter', body, '');
}

// The entry form's brain. Deliberately plain: no framework, no build step, and
// no template literals — this whole thing lives inside one on the server and
// nesting them is how you spend an afternoon chasing a stray backtick.
function enterScript() {
  return '<script>' +
"var CART_KEY = 'run21syd2026cart';" +
"var C = null;" +
/* stage: 'build' while a draft entry is being filled in, 'checkout' once there
   is at least one entry saved and the customer has said they are done. The pay
   panel does not exist on the page until stage is 'checkout' — nobody sees a
   total while they are still typing in their partner's name. */
"var state = { stage:'build', entries:[], draft:null, promo:null, requestId:'' };" +
"function el(id){ return document.getElementById(id); }" +
"function fmt(n){ return '$' + (Math.round((Number(n)||0)*100)/100).toFixed(2); }" +
"function esc(s){ var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }" +
"function distFor(id){ var o = null; C.distances.forEach(function(d){ if(d.id === id) o = d; }); return o; }" +
"function passFor(c){ var o = null; C.passes.forEach(function(p){ if(p.code === c) o = p; }); return o; }" +
"function raceFor(c){ var o = null; C.races.forEach(function(r){ if(r.code === c) o = r; }); return o; }" +
"function priceOf(d){ return (C.prices[d.raceId] || {})[d.pass]; }" +
"function priceFrom(id){ var lo = null;" +
"  var row = C.prices[id] || {};" +
"  Object.keys(row).forEach(function(k){ var v = Number(row[k]); if(!isNaN(v) && (lo === null || v < lo)) lo = v; });" +
"  return lo === null ? 0 : lo; }" +
"function protFor(c){ var o = null; C.protection.forEach(function(p){ if(p.code === c) o = p; }); return o; }" +

/* ---- THE CART SURVIVES THE BACK BUTTON ----
   Saved on every change. Somebody who reaches Shopify, remembers they meant to
   enter their partner too and hits back finds their list still there. */
"function save(){ try { localStorage.setItem(CART_KEY, JSON.stringify({ entries:state.entries })); } catch(_){} }" +
"function load(){ try { var raw = localStorage.getItem(CART_KEY); if(!raw) return; var s = JSON.parse(raw);" +
"  if(s && Array.isArray(s.entries)){ var ok = s.entries.filter(function(e){ var p = passFor(e.pass); return p && Array.isArray(e.races) && e.races.length === p.n &&" +
"    e.races.every(function(c){ return !!raceFor(c); }); });" +
"    if(ok.length){ state.entries = ok; state.stage = 'checkout'; } } } catch(_){} }" +
"function clearCart(){ try { localStorage.removeItem(CART_KEY); } catch(_){} }" +

"function showErr(m){ var e = el('err'); e.textContent = m; e.className = m ? 'msg bad' : 'msg'; if(m) window.scrollTo({ top:0, behavior:'smooth' }); }" +

/* Minted once and reused on every retry, so a second attempt after a lost
   response carries the SAME reference and the registration system recognises it
   rather than entering somebody twice. Cleared only once an order succeeds. */
"function newId(){ try { if(window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch(_){}" +
"  var s = '', c = 'abcdef0123456789'; for(var i=0;i<32;i++) s += c.charAt(Math.floor(Math.random()*16)); return s; }" +

"function newDraft(){ return { raceId:'', pass:'', races:[], protection:'standard'," +
"  participant:{ firstName:'', lastName:'', gender:'', ageGroup:'', wave:'' } }; }" +

"function startDraft(){ state.draft = newDraft(); state.stage = 'build'; drawAll();" +
"  el('draftPanel').scrollIntoView({ behavior:'smooth', block:'center' }); }" +
/* Backing out of a half-filled entry. If there is an order behind it you land
   on it; if there is not, a fresh blank draft opens, because a page with
   nothing on it and no way forward is a dead end. */
"function cancelDraft(){ if(state.entries.length){ state.draft = null; state.stage = 'checkout'; }" +
"  else { state.draft = newDraft(); state.stage = 'build'; } drawAll(); }" +

"function pillRow(id, list, current){" +
"  var h = '<div class=\"pills\" id=\"' + id + '\">';" +
"  list.forEach(function(v){ h += '<button type=\"button\" class=\"pill' + (String(current) === String(v) ? ' on' : '') + '\" data-v=\"' + esc(v) + '\">' + esc(v) + '</button>'; });" +
"  return h + '</div>'; }" +

"function bindPills(id, cb){ var box = el(id); if(!box) return;" +
"  var bs = box.querySelectorAll('button');" +
"  for(var i=0;i<bs.length;i++){ (function(b){ b.onclick = function(){ cb(b.getAttribute('data-v')); drawDraft(); }; })(bs[i]); } }" +

/* THE PHONE FIELD AND ITS COUNTRY PICKER USED TO SIT HERE, along with a copy of
   the server's E.164 normaliser so the entrant could see what was about to be
   stored. All three went on 16 September 2026 with the number itself. */

/* ---- THE DRAFT ENTRY ----
   Unfolds as it is answered. No distance yet and the page is three buttons.
   Pick one and the entry types appear with real prices on them; pick one of
   those and the race picker appears; pick the races and the person's details
   appear. Nobody is ever looking at a question that does not apply yet. */
"function drawDraft(){ var box = el('draftPanel'); var d = state.draft;" +
"  if(!d){ box.innerHTML = ''; return; }" +
"  var h = '<div class=\"draftbox\">';" +
"  h += '<div class=\"dhead\"><b>' + (state.entries.length ? 'Another entry' : 'Who is running?') + '</b>' +" +
"    (d.raceId && d.pass ? '<i>' + esc(distFor(d.raceId).label) + ' &middot; ' + esc(passFor(d.pass).label) + '</i>' : '') + '</div>';" +

/* 1. distance */
"  h += '<div class=\"field\"><label>Your distance</label><div class=\"opts\">';" +
"  C.distances.forEach(function(x){ h += '<button type=\"button\" class=\"opt' + (d.raceId === x.id ? ' on' : '') + '\" data-dist=\"' + x.id + '\">' +" +
"    '<span><span class=\"t\">' + esc(x.label) + '</span><span class=\"s\">' + esc(x.sub) + '</span></span>' +" +
"    '<span class=\"p\">' + (C.passes.length > 1 ? '<span class=\"from\">From</span>' : '') + fmt(priceFrom(x.id)) + '</span></button>'; });" +
"  h += '</div><div class=\"mut small\" style=\"margin-top:8px\">' +" +
"    (C.passes.length > 1 ? 'The <b>from</b> price is a single race. Passes cost more and work out cheaper per race. ' : '') +" +
"    (C.band === 'early' ? 'Early bird pricing is running until ' + esc(C.earlyBirdUntil) + '.' : 'Standard pricing.') + '</div></div>';" +

/* 2. pass */
"  if(d.raceId && C.passes.length > 1){" +
"    h += '<div class=\"field\"><label>How many races?</label><div class=\"opts\">';" +
"    C.passes.forEach(function(p){ h += '<button type=\"button\" class=\"opt' + (d.pass === p.code ? ' on' : '') + '\" data-pass=\"' + p.code + '\">' +" +
"      '<span><span class=\"t\">' + esc(p.label) + '</span><span class=\"s\">' + esc(p.sub) + '</span></span>' +" +
"      '<span class=\"p\">' + fmt((C.prices[d.raceId] || {})[p.code]) + '</span></button>'; });" +
"    h += '</div></div>'; }" +

/* 3. which races */
"  if(d.raceId && d.pass){ var pass = passFor(d.pass);" +
"    var need = pass.n;" +
"    var whole = need >= C.races.length;" +
"    h += '<div class=\"field\"><label>' + (C.races.length === 1 ? 'Your race' : whole ? 'Your races' : (need === 1 ? 'Which race?' : 'Which ' + need + ' races?')) + '</label><div class=\"opts\">';" +
"    C.races.forEach(function(r){ var on = d.races.indexOf(r.code) !== -1;" +
"      h += '<button type=\"button\" class=\"opt' + (on ? ' on' : '') + (whole ? ' locked' : '') + '\"' +" +
"        (whole ? '' : ' data-race=\"' + r.code + '\"') + '>' +" +
"        '<span><span class=\"t\">' + esc(r.name) + '</span><span class=\"s\">' + esc(r.date) + '</span></span>' +" +
"        '<span class=\"p\">' + (on ? '&#10003;' : '') + '</span></button>'; });" +
"    h += '</div>';" +
"    if(whole && C.races.length > 1) h += '<div class=\"mut small\" style=\"margin-top:8px\">' + esc(passFor(d.pass).label) + ' covers both races. Nothing to choose.</div>';" +
"    else if(whole) {}" +
"    else h += '<div class=\"mut small\" style=\"margin-top:8px\">Chosen ' + d.races.length + ' of ' + need + '.</div>';" +
"    h += '</div>'; }" +

/* 4. the person */
"  if(d.raceId && d.pass && d.races.length === passFor(d.pass).n){ var p = d.participant;" +
"    var waves = C.waves[d.raceId] || [];" +
"    h += '<div class=\"stack\">';" +
"    h += '<div class=\"field\"><label>First name</label><input data-f=\"firstName\" value=\"' + esc(p.firstName) + '\" autocomplete=\"given-name\"></div>';" +
"    h += '<div class=\"field\"><label>Last name</label><input data-f=\"lastName\" value=\"' + esc(p.lastName) + '\" autocomplete=\"family-name\"></div>';" +
"    h += '<div class=\"field\"><label>Gender</label>' + pillRow('g', C.genders, p.gender) + '</div>';" +
"    h += '<div class=\"field\"><label>Age group on race day</label>' + pillRow('ag', C.ageGroups, p.ageGroup) + '</div>';" +
/* NO EMAIL FIELD. It used to sit here, between the age group and the mobile.
   Shopify's checkout asks for the address and Shopify sends the confirmation,
   so asking here as well was asking the same person the same question twice and
   then arguing with them about the answer. */

/* the wave */
"    h += '<div class=\"field\"><label>Start wave</label>';" +
"    if(d.raceId === '21') h += '<div class=\"advisory\">' + esc(C.waveBlurb) + '</div>';" +
"    h += '<div class=\"pills\" id=\"wv\">';" +
"    waves.forEach(function(w){ h += '<button type=\"button\" class=\"pill' + (p.wave === w.wave ? ' on' : '') + '\" data-v=\"' + esc(w.wave) + '\">' +" +
"      '<span class=\"t\">' + esc(w.wave) + '</span>' + (w.target ? '<span class=\"s\">' + esc(w.target) + '</span>' : '') + '</button>'; });" +
"    h += '</div>';" +
"    if(waves.length === 1) h += '<div class=\"mut small\" style=\"margin-top:8px\">One start time in the ' + esc(distFor(d.raceId).label) + '. Tap it to confirm.</div>';" +
"    h += '</div>';" +
"    if(passFor(d.pass).n > 1) h += '<div class=\"mut small\" style=\"margin-bottom:14px\">Your wave applies to every race on your pass. You can change it any time before race day, free.</div>';" +
"    h += '</div>';" +
/* 5. protection */
"    h += '<div class=\"field\"><label>Entry protection</label><div class=\"opts\">';" +
"    C.protection.forEach(function(pr){ h += '<button type=\"button\" class=\"opt' + (d.protection === pr.code ? ' on' : '') + '\" data-prot=\"' + pr.code + '\">' +" +
"      '<span><span class=\"t\">' + esc(pr.label) + '</span><span class=\"s\">' + esc(pr.blurb) + '</span></span>' +" +
"      '<span class=\"p\">' + (pr.price > 0 ? '+' + fmt(pr.price) : 'Free') + '</span></button>'; });" +
"    h += '</div></div>';" +
/* BOTH BUTTONS SAVE THIS ENTRY. They only differ in where you land. */
"    h += '<div class=\"gorow\">' +" +
"      '<button class=\"go alt\" id=\"draftMore\" type=\"button\">Add another entry</button>' +" +
"      '<button class=\"go\" id=\"draftDone\" type=\"button\">Go to checkout</button></div>'; }" +

"  if(state.entries.length) h += '<div class=\"cancelrow\"><button id=\"draftCancel\" type=\"button\">Back to my order</button></div>';" +
"  h += '</div>';" +
"  box.innerHTML = h;" +
"  wireDraft(); }" +

/* Text inputs write straight into the draft and do NOT redraw — redrawing while
   somebody is typing steals their cursor. Buttons redraw, because the answer
   they give can unfold the next question and focus is on the button anyway. */
"function wireDraft(){ var box = el('draftPanel'), d = state.draft; if(!d) return; var i;" +
"  var ds = box.querySelectorAll('[data-dist]');" +
"  for(i=0;i<ds.length;i++){ (function(b){ b.onclick = function(){ var v = b.getAttribute('data-dist');" +
"    if(d.raceId !== v){ d.raceId = v; d.participant.wave = ''; " +
/* One wave in the 10 and the 5, so it is filled in for them — they still see it
   and can tap it, but nobody is made to choose from a list of one. */
"      var w = C.waves[v] || []; if(w.length === 1) d.participant.wave = w[0].wave;" +
"      if(C.passes.length === 1){ d.pass = C.passes[0].code; d.races = (C.passes[0].n >= C.races.length) ? C.races.map(function(r){ return r.code; }).slice(0, C.passes[0].n) : []; } }" +
"    drawDraft(); }; })(ds[i]); }" +
"  var ps = box.querySelectorAll('[data-pass]');" +
"  for(i=0;i<ps.length;i++){ (function(b){ b.onclick = function(){ var v = b.getAttribute('data-pass');" +
"    d.pass = v; var need = passFor(v).n;" +
/* A pass covering the whole series fills itself in — there is nothing to pick. */
"    if(need >= C.races.length) d.races = C.races.map(function(r){ return r.code; });" +
"    else if(d.races.length > need) d.races = d.races.slice(0, need);" +
"    drawDraft(); }; })(ps[i]); }" +
"  var rs = box.querySelectorAll('[data-race]');" +
"  for(i=0;i<rs.length;i++){ (function(b){ b.onclick = function(){ var v = b.getAttribute('data-race');" +
"    var need = passFor(d.pass).n, at = d.races.indexOf(v);" +
"    if(at !== -1) d.races.splice(at, 1);" +
"    else { if(d.races.length >= need) d.races.shift(); d.races.push(v); }" +
/* Keep them in race-day order however they were tapped, so the summary and the
   confirmation email read top to bottom. */
"    var ordered = []; C.races.forEach(function(r){ if(d.races.indexOf(r.code) !== -1) ordered.push(r.code); }); d.races = ordered;" +
"    drawDraft(); }; })(rs[i]); }" +
/* The only text boxes left are the two names. They write straight into the draft
   and never redraw, because redrawing while somebody is typing steals the
   cursor. */
"  var ins = box.querySelectorAll('input[data-f]');" +
"  for(i=0;i<ins.length;i++){ (function(inp){ inp.addEventListener('input', function(){" +
"    d.participant[inp.getAttribute('data-f')] = inp.value;" +
"  }); })(ins[i]); }" +
"  bindPills('g', function(v){ d.participant.gender = v; });" +
"  bindPills('ag', function(v){ d.participant.ageGroup = v; });" +
"  bindPills('wv', function(v){ d.participant.wave = v; });" +
"  var pr = box.querySelectorAll('[data-prot]');" +
"  for(i=0;i<pr.length;i++){ (function(b){ b.onclick = function(){ d.protection = b.getAttribute('data-prot'); drawDraft(); }; })(pr[i]); }" +
"  if(el('draftMore')) el('draftMore').onclick = function(){ commitDraft('another'); };" +
"  if(el('draftDone')) el('draftDone').onclick = function(){ commitDraft('checkout'); };" +
"  if(el('draftCancel')) el('draftCancel').onclick = cancelDraft; }" +

/* Checked here so the customer is told which box is empty and where, rather
   than a single vague complaint back from the server after they hit pay. The
   server checks every bit of it again anyway and is the one that decides.
   THERE IS NO EMAIL TEST because there is no email box. */
"function draftProblem(){ var d = state.draft, p = d.participant;" +
"  if(!d.raceId) return 'Pick a distance.';" +
"  if(!d.pass) return 'Pick how many races you are entering.';" +
"  var need = passFor(d.pass).n;" +
"  if(d.races.length !== need) return need === 1 ? 'Pick which race you are entering.' : 'Pick ' + need + ' races.';" +
"  if(!String(p.firstName || '').trim() || !String(p.lastName || '').trim()) return 'We need a first and last name.';" +
"  if(!p.gender) return 'Choose a gender.';" +
"  if(!p.ageGroup) return 'Choose an age group.';" +
"  if(!p.wave) return 'Choose a start wave.';" +
"  return ''; }" +

"function commitDraft(next){ var bad = draftProblem(); if(bad){ showErr(bad); return; }" +
"  showErr(''); state.entries.push(state.draft);" +
"  if(next === 'checkout'){ state.draft = null; state.stage = 'checkout'; }" +
"  else { state.draft = newDraft(); state.stage = 'build'; }" +
"  save(); drawAll();" +
"  var to = (next === 'checkout') ? el('payStep') : el('draftPanel');" +
"  if(to) to.scrollIntoView({ behavior:'smooth', block:'start' }); }" +

"function removeEntry(i){ var e = state.entries[i];" +
"  if(!confirm('Take ' + (e.participant.firstName || 'that entry') + ' out of your order?')) return;" +
"  state.entries.splice(i, 1);" +
"  if(!state.entries.length){ state.draft = newDraft(); state.stage = 'build'; }" +
"  save(); drawAll(); }" +

/* The order read back. Every person named, every race listed. This is the bit
   that catches the entry somebody thought they had added and had not. */
"function drawOrder(){ var box = el('orderList');" +
"  if(!state.entries.length){ box.innerHTML = ''; return; }" +
"  var h = '';" +
"  state.entries.forEach(function(e, i){ var d = distFor(e.raceId), pass = passFor(e.pass), prot = protFor(e.protection);" +
"    h += '<div class=\"entry\"><div class=\"hd\"><b>' + esc((e.participant.firstName + ' ' + e.participant.lastName).trim()) + '</b>' +" +
"      '<span><span class=\"mut small\">' + fmt(priceOf(e) + prot.price) + '</span> ' +" +
"      '<button class=\"sm danger\" data-rm=\"' + i + '\" type=\"button\">Remove</button></span></div>';" +
"    h += '<div class=\"who\"><i>' + esc(d.label) + '</i> &middot; ' + esc(pass.label) + '<br>' +" +
"      e.races.map(function(c){ return esc(raceFor(c).name) + ' <span class=\"mut\">' + esc(raceFor(c).short) + '</span>'; }).join(' &middot; ') + '<br>' +" +
"      'Start ' + esc(e.participant.wave) + ' &middot; ' + esc(e.participant.ageGroup) + ' &middot; ' + esc(e.participant.gender);" +
"    if(prot.price > 0) h += '<br><span class=\"mut\">' + esc(prot.label) + ' +' + fmt(prot.price) + '</span>';" +
"    h += '</div></div>'; });" +
"  box.innerHTML = h;" +
"  var rms = box.querySelectorAll('[data-rm]');" +
"  for(var i=0;i<rms.length;i++){ (function(b){ b.onclick = function(){ removeEntry(Number(b.getAttribute('data-rm'))); }; })(rms[i]); } }" +

/* The running total. Mirrors the server's arithmetic exactly so the number on
   screen is the number Shopify asks for — but the SERVER decides. These figures
   are display only and are never sent anywhere. */
"function totals(){ var goods = 0;" +
"  state.entries.forEach(function(e){ goods += priceOf(e) + protFor(e.protection).price; });" +
"  goods = Math.round(goods*100)/100;" +
"  var disc = 0;" +
"  if(state.promo){ disc = state.promo.type === 'fixed' ? state.promo.value : goods * state.promo.value / 100;" +
"    if(disc > goods) disc = goods; disc = Math.round(disc*100)/100; }" +
"  var sub = Math.round((goods - disc)*100)/100;" +
"  var fee = Math.round(sub * C.surchargePct * 100)/100;" +
"  return { goods:goods, disc:disc, sub:sub, fee:fee, total:Math.round((sub + fee)*100)/100 }; }" +

"function drawSummary(){ var box = el('summary'); var m = totals();" +
"  if(!state.entries.length){ box.innerHTML = ''; return; }" +
"  var h = '', starts = 0;" +
"  state.entries.forEach(function(e){ var d = distFor(e.raceId), pass = passFor(e.pass), prot = protFor(e.protection);" +
"    starts += e.races.length;" +
"    h += '<div class=\"total\"><span>' + esc(d.label) + ' ' + esc(pass.label) + ' <span class=\"mut\">' + esc(e.participant.firstName) + '</span></span><b>' + fmt(priceOf(e)) + '</b></div>';" +
"    if(prot.price > 0) h += '<div class=\"total\"><span class=\"mut\">' + esc(prot.label) + '</span><b>' + fmt(prot.price) + '</b></div>'; });" +
"  if(m.disc > 0) h += '<div class=\"total\"><span>Promo ' + esc(state.promo.code) + '</span><b>&minus;' + fmt(m.disc) + '</b></div>';" +
"  if(m.fee > 0) h += '<div class=\"total\"><span>Card processing fee (' + (C.surchargePct*100).toFixed(1) + '%)</span><b>' + fmt(m.fee) + '</b></div>';" +
"  h += '<div class=\"total big\"><span>Total</span><b>' + fmt(m.total) + '</b></div>';" +
"  h += '<div class=\"mut small\" style=\"padding:6px 0 10px\">' + starts + ' ' + (starts === 1 ? 'start' : 'starts') + ' across ' +" +
"    state.entries.length + ' ' + (state.entries.length === 1 ? 'entry' : 'entries') + ' &mdash; a race number for each.</div>';" +
"  box.innerHTML = h;" +
"  el('pay').textContent = m.total <= 0 ? 'Complete my free entry' : (C.testMode ? 'Submit (test mode)' : 'Pay ' + fmt(m.total) + ' with Shopify'); }" +

"async function applyPromo(){ var code = el('promo').value.trim(); var m = el('promoMsg');" +
"  if(!code){ state.promo = null; m.textContent = ''; drawSummary(); return; }" +
"  m.textContent = 'Checking…';" +
"  var r = await fetch('/api/validate-code', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ code:code }) }).then(function(x){ return x.json(); });" +
"  if(r.ok){ state.promo = r; m.style.color = 'var(--good)';" +
"    m.textContent = (r.type === 'fixed' ? fmt(r.value) + ' off' : r.value + '% off') + ' — applied.'; }" +
"  else { state.promo = null; m.style.color = 'var(--bad)'; m.textContent = r.error || 'That code did not work.'; }" +
"  drawSummary(); }" +

/* One function decides what is on screen, driven entirely by stage. Nothing
   else in this file shows or hides a section. */
"function drawAll(){ drawOrder(); drawDraft(); drawSummary();" +
"  var checkout = state.stage === 'checkout' && state.entries.length > 0;" +
"  el('addRow').style.display = checkout ? 'block' : 'none';" +
"  el('payStep').style.display = checkout ? 'block' : 'none'; }" +

"async function pay(){ showErr('');" +
"  if(!state.entries.length){ showErr('Add an entry before you pay.'); return; }" +
"  if(state.stage !== 'checkout'){ showErr('Finish the entry you are part-way through first.'); return; }" +
"  if(!state.requestId) state.requestId = newId();" +
"  var body = { requestId:state.requestId, entries:state.entries, promo:state.promo ? state.promo.code : '' };" +
"  var btn = el('pay'); var was = btn.textContent; btn.disabled = true; btn.textContent = 'Just a moment…';" +
"  try {" +
"    var r = await fetch('/api/checkout', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(body) }).then(function(x){ return x.json(); });" +
"    if(r.ok && r.redirect){ clearCart(); state.requestId = ''; location.href = r.redirect; return; }" +
"    showErr(r.error || 'That did not go through. Have another go — you will not be entered twice.');" +
"  } catch(err){ showErr('Something went wrong. Have another go — you will not be entered twice.'); }" +
"  btn.disabled = false; btn.textContent = was; }" +

"async function boot(){ C = await fetch('/api/config').then(function(r){ return r.json(); });" +
"  load();" +
"  if(!state.entries.length){ state.draft = newDraft(); state.stage = 'build'; }" +
"  drawAll();" +
"  el('addEntry').onclick = startDraft;" +
"  el('applyPromo').onclick = applyPromo;" +
"  el('promo').addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); applyPromo(); } });" +
"  el('pay').onclick = pay; }" +
"boot();" +
'</script>';
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE: LOOKUP  ( /lookup  and  /embed/lookup )
//
// ONE DESIGN, TWO DOORS. /lookup is the full page; /embed/lookup is the same
// widget with the page furniture stripped off, built to sit in an iframe on the
// Run 21 Shopify site. They share every line of code, because the moment there
// are two lookup designs in this file one of them stops getting updated.
//
// THE SMITH RULE, this build's version: name, race, distance, wave and bib.
// No email, no phone, no age group — AND NO ORDER NUMBER. It was on here at
// first because the brief's worked example has Scotty reading his order number
// off the lookup; Freddo pulled it, August 2026. Do not put it back.
//
// That leaves the EMAIL ADDRESS as the way into Manage my registration, which is
// the better door anyway — the entrant already knows it, and the link only ever
// goes to the address on the entry. The direct link in the confirmation email is
// the other way in.
//
// The manage button carries target="_top" so it breaks out of the iframe when
// this is embedded on Shopify, and points at MANAGE_URL rather than at this
// Worker's own /manage.
// ═══════════════════════════════════════════════════════════════════════════
function lookupWidget() {
  return `
<div class="lk">
  <div class="lk-head">
    <h2>Run 21 Sydney — Find my entry</h2>
    <p>Check your race number and start wave</p>
  </div>
  <div class="lk-body">
    <p class="lk-step">Enter your last name or bib number</p>
    <input id="lkQ" placeholder="Smith" autocomplete="off" autocapitalize="words">
    <button class="lk-go" id="lkGo" type="button">Search now</button>
    <div id="lkOut"></div>
  </div>
</div>
<script>
var MANAGE_HREF = ${JSON.stringify(MANAGE_URL)};
function lkEl(id){ return document.getElementById(id); }
function lkEsc(s){ var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }

/* Tell the parent page how tall we are so the iframe can grow instead of
   scrolling inside itself. Harmless when not embedded — a postMessage to
   yourself goes nowhere and nothing listens. */
function lkHeight(){
  try {
    var h = document.documentElement.scrollHeight;
    if(window.parent && window.parent !== window) window.parent.postMessage({ run21sydHeight: h }, '*');
  } catch(_){}
}

function lkSay(msg){ lkEl('lkOut').innerHTML = '<div class="lk-none">' + lkEsc(msg) + '</div>'; lkHeight(); }

function lkCell(label, value){
  var v = String(value == null ? '' : value).trim();
  return '<div class="lk-cell"><div class="l">' + lkEsc(label) + '</div>' +
    '<div class="v' + (v ? '' : ' tbc') + '">' + lkEsc(v || 'TBC') + '</div></div>';
}

async function lkSearch(){
  var q = lkEl('lkQ').value.trim();
  if(!q){ lkSay('Type your last name to search for.'); return; }
  var btn = lkEl('lkGo'); btn.disabled = true; btn.textContent = 'Searching…';
  try {
    var r = await fetch('/api/lookup?q=' + encodeURIComponent(q)).then(function(x){ return x.json(); });
    var hits = (r.ok && r.results) ? r.results : [];
    if(!hits.length){
      lkSay('Nobody by that name yet. Try a different spelling, or the other name on the entry.');
    } else {
      lkEl('lkOut').innerHTML =
        '<p class="lk-count">' + hits.length + ' ' + (hits.length === 1 ? 'entry' : 'entries') + ' found.</p>' +
        '<div class="lk-results">' + hits.map(function(p){
          return '<div class="lk-card">' +
            '<div class="lk-bib"><div class="l">Bib</div><div class="n">' + lkEsc(p.bib || 'TBC') + '</div></div>' +
            '<div class="lk-name">' + lkEsc((p.fname || '') + ' ' + (p.lname || '')) + '</div>' +
            '<div class="lk-sub">' + lkEsc(p.raceDate || '') + '</div>' +
            '<div class="lk-detail">' +
              lkCell('Race', p.raceName) +
              lkCell('Distance', p.distance) +
              lkCell('Start', p.wave) +
            '</div>' +
          
          '</div>';
        }).join('') + '</div>';
      lkHeight();
    }
  } catch(err){
    lkSay('That did not come through. Give it another go in a moment.');
  }
  btn.disabled = false; btn.textContent = 'Search now';
  lkHeight();
}

lkEl('lkGo').onclick = lkSearch;
lkEl('lkQ').addEventListener('keydown', function(e){ if(e.key === 'Enter') lkSearch(); });
if(window.ResizeObserver) new ResizeObserver(lkHeight).observe(document.body);
window.addEventListener('load', lkHeight);
lkHeight();
</script>`;
}

function pageLookup() {
  return shell('Find my entry', 'lookup', `
<div class="hero">
  <div class="date">Find my entry</div>
  <h1>Check you're entered.</h1>
  <p>Search your last name or your bib number. If you hold a series pass you will see a separate
     entry, and a separate race number, for each of the two races.</p>
</div>
${lookupWidget()}`, '');
}

function pageLookupEmbed() {
  return shell('Find my entry', 'lookup', lookupWidget(), 'embed');
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE: MANAGE MY REGISTRATION  ( /manage  and  /manage?t=token )
//
// TWO SCREENS, ONE URL. No token in the address and you get the request form.
// A token and you get the entrant's own entries, with what they may change.
//
// WE NEVER CONFIRM OR DENY that an order number exists. Whatever is typed, the
// same sentence comes back — so this page cannot be used to find out who is
// entered, and a wrong guess tells the guesser nothing.
//
// The link in the email is the only door. It is reusable and it stays live
// until race day.
// ═══════════════════════════════════════════════════════════════════════════
function pageManage(token, embed) {
  const hero = embed ? `
<div class="mg"><div class="mg-head">
  <h2>Manage my registration</h2>
  <p>Change your wave &middot; change down a distance</p>
</div><div class="mg-body">` : `
<div class="hero">
  <div class="date">Manage my registration</div>
  <h1>Change your wave. Change down a distance.</h1>
  <p>Both are free, you keep your race number, and you can do it as often as you like right up
     until race day. Anything that costs money — moving up a distance — needs the race office.</p>
</div>`;
  const body = `
${hero}

<div id="err" class="msg"></div>
<div id="ok" class="msg"></div>

<div id="askPanel" class="${embed ? '' : 'card'}" style="display:none">
  ${embed ? '' : '<h2>Find your entry</h2>'}
  <div class="field">
    <label for="ident">Your email address</label>
    <input id="ident" type="email" placeholder="you@example.com.au" autocomplete="email">
    <div class="mut small" style="margin-top:6px">The address you paid with — the one Shopify sent your
      confirmation to. Your order number works too; it is at the top of that email.</div>
  </div>
  <button class="go" id="send" type="button">Email me my link</button>
  <p class="mut small" style="margin-bottom:0">We send the link to the email address on the entry — not to the
    address you type here. That is what keeps somebody else out of your registration.</p>
</div>

<div id="loadPanel" style="display:none">
  <div class="${embed ? '' : 'card'}"><h2 id="who">Your entries</h2><div id="entries" class="mut">Loading…</div></div>
</div>
${embed ? '</div></div>' : ''}
${manageScript(token)}`;
  return shell('Manage my registration', 'manage', body, embed ? 'embed' : '');
}

function manageScript(token) {
  return '<script>' +
"var TOKEN = " + JSON.stringify(clean(token, 64)) + ";" +
"var DATA = null;" +
"function el(id){ return document.getElementById(id); }" +
"function esc(s){ var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }" +
"function showErr(m){ var e = el('err'); e.textContent = m; e.className = m ? 'msg bad' : 'msg'; if(m) window.scrollTo({ top:0, behavior:'smooth' }); }" +
"function showOk(m){ var e = el('ok'); e.innerHTML = m; e.className = m ? 'msg good' : 'msg'; if(m) window.scrollTo({ top:0, behavior:'smooth' }); }" +

"async function sendLink(){ var v = el('ident').value.trim();" +
"  if(!v){ showErr('Type the email address you entered with, or your order number.'); return; }" +
"  showErr(''); var b = el('send'); b.disabled = true; b.textContent = 'Sending…';" +
"  try {" +
"    var r = await fetch('/api/manage/request', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ identifier:v }) }).then(function(x){ return x.json(); });" +
"    if(r.ok){ showOk(r.message || 'If that order number or email address is registered, we have emailed a link to the address on the entry.'); }" +
"    else showErr(r.error || 'That did not go through.');" +
"  } catch(e){ showErr('That did not go through. Give it another go in a moment.'); }" +
"  b.disabled = false; b.textContent = 'Email me my link'; }" +

"async function loadEntries(){" +
"  var r = await fetch('/api/manage/load', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ token:TOKEN }) }).then(function(x){ return x.json(); });" +
"  if(!r.ok){ el('loadPanel').style.display = 'none'; el('askPanel').style.display = 'block';" +
"    showErr(r.error || 'That link is not valid any more. Ask for a new one below.'); return; }" +
"  DATA = r; el('who').textContent = r.name + ' — order ' + r.order;" +
"  draw(); }" +

"function draw(){ var box = el('entries'); var h = '';" +
"  DATA.entries.forEach(function(e, i){" +
"    h += '<div class=\"entry\"><div class=\"hd\"><b>' + esc(e.raceName) + '</b>' +" +
"      '<span class=\"mut small\">' + esc(e.raceDate) + '</span></div>';" +
"    h += '<div class=\"who\">Bib <i>' + esc(e.bib) + '</i> &middot; <i>' + esc(e.distance) + '</i> &middot; start <i>' + esc(e.wave || 'TBC') + '</i><br>' + esc(e.pass) + '</div>';" +
"    if(e.closed){ h += '<div class=\"mut small\" style=\"margin-top:10px\">This race has been and gone, or it is today — changes are closed.</div>'; }" +
"    else {" +
"      if(e.canChangeWave){ h += '<div class=\"field\" style=\"margin-top:14px\"><label>Change your start wave</label><div class=\"pills\" id=\"w' + i + '\">';" +
"        e.waves.forEach(function(w){ h += '<button type=\"button\" class=\"pill' + (e.wave === w.wave ? ' on' : '') + '\" data-w=\"' + esc(w.wave) + '\">' +" +
"          '<span class=\"t\">' + esc(w.wave) + '</span>' + (w.target ? '<span class=\"s\">' + esc(w.target) + '</span>' : '') + '</button>'; });" +
"        h += '</div></div>'; }" +
"      else h += '<div class=\"mut small\" style=\"margin-top:12px\">There is one start time in the ' + esc(e.distance) + ', so there is no wave to change.</div>';" +
"      if(e.canChangeDistance){ h += '<div class=\"field\"><label>Change down a distance</label><div class=\"pills\" id=\"d' + i + '\">';" +
"        e.downTo.forEach(function(d){ h += '<button type=\"button\" class=\"pill\" data-d=\"' + esc(d.id) + '\">Move to ' + esc(d.label) + '</button>'; });" +
"        h += '</div><div class=\"mut small\" style=\"margin-top:8px\">Free, and you keep bib ' + esc(e.bib) + '. There is no refund of the difference, and you cannot move back up here.</div></div>'; }" +
"    }" +
"    h += '</div>'; });" +
"  box.innerHTML = h;" +
"  DATA.entries.forEach(function(e, i){ var b, j;" +
"    var wb = el('w' + i); if(wb){ b = wb.querySelectorAll('[data-w]');" +
"      for(j=0;j<b.length;j++){ (function(x){ x.onclick = function(){ change(e, { wave: x.getAttribute('data-w') }); }; })(b[j]); } }" +
"    var db = el('d' + i); if(db){ b = db.querySelectorAll('[data-d]');" +
"      for(j=0;j<b.length;j++){ (function(x){ x.onclick = function(){" +
"        var to = x.getAttribute('data-d');" +
"        if(!confirm('Move your ' + e.raceName + ' entry down to the ' + to + ' KM? This is free, you keep bib ' + e.bib + ', and there is no refund of the difference.')) return;" +
"        change(e, { raceId: to }); }; })(b[j]); } } }); }" +

"async function change(entry, what){ showErr(''); showOk('');" +
"  var body = { token:TOKEN, race:entry.race, bib:entry.bib };" +
"  if(what.wave) body.wave = what.wave;" +
"  if(what.raceId) body.raceId = what.raceId;" +
"  el('entries').innerHTML = '<div class=\"mut\">Saving…</div>';" +
"  try {" +
"    var r = await fetch('/api/manage/change', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(body) }).then(function(x){ return x.json(); });" +
"    if(r.ok){ showOk(esc(r.message)); await loadEntries(); }" +
"    else { showErr(r.error || 'That change did not go through.'); await loadEntries(); }" +
"  } catch(e){ showErr('That did not go through. Give it another go in a moment.'); await loadEntries(); } }" +

"if(TOKEN){ el('loadPanel').style.display = 'block'; loadEntries(); }" +
"else { el('askPanel').style.display = 'block'; }" +
"if(el('send')) el('send').onclick = sendLink;" +
"if(el('ident')) el('ident').addEventListener('keydown', function(e){ if(e.key === 'Enter') sendLink(); });" +
'</script>';
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE: THANKS  ( /thanks )
// Only comp and test entries land here. A card payer lands on SHOPIFY'S
// thank-you page — but on this build they still get OUR confirmation email,
// because Shopify's cannot carry the race numbers or the manage link.
// ═══════════════════════════════════════════════════════════════════════════
function pageThanks(ref, mode) {
  const isTest = mode === 'test';
  const testNote = isTest ? `
<div class="testbar"><b>Test entry — no money changed hands</b>
  This order went through in test mode. Shopify was never contacted and nothing was charged.
  It is stamped TEST in the spreadsheet. Delete it whenever you like.
</div>` : '';
  const body = `
<div class="hero">
  <div class="date">${esc(EVENT.name)}</div>
  <h1>You're in.</h1>
  <p>Your race number is issued — one for each race if you hold a series pass. Look it up any time
     under Find my entry, using the last name on the entry.</p>
</div>
${testNote}
<div class="card">
  <div class="total"><span>Reference</span><b>${esc(ref || '\u2014')}</b></div>
  <div class="total"><span>Event</span><b>${esc(EVENT.name)}</b></div>
</div>
<div class="card">
  <p style="margin-top:0" class="mut">Need to change your start wave or drop to a shorter distance? That is
     free and you keep your race number. Comp and test entries carry no email address, so Manage my
     registration cannot find them on their own — the race office can make that change for you, or add
     an address to the entry so <a href="${esc(MANAGE_URL)}">Manage my registration</a> works.</p>
  <a href="/" style="text-decoration:none"><button class="go" type="button">Enter somebody else</button></a>
</div>`;
  return shell("You're in", 'enter', body, '');
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE: DASHBOARD  ( /dashboard )   — light red, staff only.
//
// ONE SHARED PASSWORD, as the brief asks. The RECEIVER holds it, so changing it
// is a one-line edit in the Apps Script — nothing here to redeploy.
//
// Because it is shared, the changes log records "organiser" rather than a name.
// If who-did-what ever matters, the XRACE emailed-code model is the upgrade.
// ═══════════════════════════════════════════════════════════════════════════
function pageDashboard() {
  const body = `
<div id="gate" class="card" style="max-width:420px;margin:40px auto">
  <h2>Staff sign-in</h2>
  <div id="gateMsg" class="msg"></div>
  <div class="field">
    <label for="gPw">Dashboard password</label>
    <input id="gPw" type="password" autocomplete="current-password">
  </div>
  <button class="go" id="gGo" type="button">Sign in</button>
</div>

<div id="dash" style="display:none">
<div class="dl">
  <div class="hd"><b>Downloads</b><i>Copy → paste straight into Excel</i></div>
  <div class="btns">
    <button class="dlbtn" data-dl="startlist" type="button">Start list</button>
    <button class="dlbtn" data-dl="waves" type="button">Wave counts</button>
    <button class="dlbtn" data-dl="mailchimp" type="button">Mailchimp list</button>
    <button class="dlbtn" data-dl="export" type="button">Everything</button>
    <button class="dlbtn raw" id="rawFile" type="button">&#8599; Raw file</button>
  </div>
</div>

<div class="hero">
  <div class="date">Operator dashboard</div>
  <h1>${esc(EVENT.name)}</h1>
  <p>Two races, November and December 2026. <button class="sm" id="signOut" type="button" style="margin-left:8px">Sign out</button></p>
</div>

<div id="msg" class="msg"></div>
<div class="kpis" id="kpis"></div>

<div class="two">
  <div>
    <div class="card"><h2>By race</h2><div id="breakdown" class="mut">Loading…</div></div>

    <div class="card">
      <h2>Waves</h2>
      <p class="mut small" style="margin-top:0">Chosen by the entrant at registration. The half marathon has
        seven; the 10 and the 5 have one each.</p>
      <div class="pills" id="waveScope" style="margin-bottom:14px"></div>
      <div id="waves" class="mut">Loading…</div>
    </div>

    <div class="card"><h2>Latest entries</h2><div id="recent" class="mut">Loading…</div></div>

    <div class="card">
      <h2>Changes log</h2>
      <p class="mut small" style="margin-top:0">Every wave and distance change, whoever made it. Search by name
        or bib number.</p>
      <div style="display:flex;gap:8px;margin-bottom:12px"><input id="cq" placeholder="Name or bib"><button class="ghost" id="cgo" type="button">Search</button></div>
      <div id="changes" class="mut">Loading…</div>
    </div>
  </div>

  <div>
    <div class="card">
      <h2>Find someone</h2>
      <p class="mut small" style="margin-top:0">Searches names, emails, phones, order numbers and bibs. A series
        pass holder is one result per race.</p>
      <div style="display:flex;gap:8px;margin-bottom:12px"><input id="fq" placeholder="Name, email, order or bib"><button class="ghost" id="fgo" type="button">Search</button></div>
      <div id="found"></div>
    </div>

    <div class="card">
      <h2>Bibs</h2>
      <p class="mut small" style="margin-top:0"><b>One bib per person per race</b> — a two series pass takes
        two numbers, one from each tab, the moment it is paid. <b>Renumber</b> closes the gaps left by
        withdrawals and re-sorts by entry order. <b>Second run</b> sends new entries to the offset; existing
        bibs never move. Single numbers are editable from Find someone.</p>
      <div id="bibs" class="mut">Loading…</div>
    </div>

    <div class="card">
      <h2>Promo codes</h2>
      <p class="mut small" style="margin-top:0">Discounts apply to the entry fee and protection — which on this
        build is everything there is.</p>
      <div id="codes" class="mut">Loading…</div>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="sm" id="addCode" type="button">Add a code</button><button class="sm" id="saveCodes" type="button">Save codes</button></div>
    </div>

    <div class="card"><h2>Pricing</h2><div id="pricing" class="mut">Loading…</div></div>
  </div>
</div>

<div class="backdrop" id="dlgate">
  <div class="modal" role="dialog" aria-modal="true" aria-labelledby="dlTitle">
    <h2 id="dlTitle">Start list</h2>
    <p class="lead" id="dlLead">Hit Copy, then paste straight into a spreadsheet.</p>
    <div class="count" id="dlCount">—</div>
    <div class="pre" id="dlPre">Loading…</div>
    <div class="row" style="margin-top:18px">
      <button class="ghost" id="dlClose" type="button">Close</button>
      <button class="dlbtn raw" id="dlSave" type="button">Save .csv</button>
      <button class="go" id="dlCopy" type="button">Copy</button>
    </div>
  </div>
</div>
</div>
${dashScript()}`;
  return shell('Dashboard', 'dashboard', body, 'admin');
}

function dashScript() {
  return '<script>' +
"var RACES = " + JSON.stringify(RACES) + ";" +
"var DISTANCES = " + JSON.stringify(DISTANCES) + ";" +
"var PASSES = " + JSON.stringify(PASSES) + ";" +
"var GENDERS = " + JSON.stringify(GENDERS) + ";" +
"var AGE_GROUPS = " + JSON.stringify(AGE_GROUPS) + ";" +
"var WAVES = " + JSON.stringify(WAVES) + ";" +
"var SESS_KEY = 'run21syd2026sess';" +
"var session = '', codes = [], pricing = null, sheetUrl = '', waveScope = 'all';" +
"var DL = { tsv:'', name:'' };" +
/* Tabs and newlines from char codes. Escape sequences inside a server-rendered
   template literal get eaten before they reach the browser — a lesson already
   learned the hard way on other builds. */
"var TAB = String.fromCharCode(9), NL = String.fromCharCode(10), CR = String.fromCharCode(13), BOM = String.fromCharCode(65279);" +
"function el(id){ return document.getElementById(id); }" +
"function esc(s){ var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }" +
"function fmt(n){ return '$' + (Math.round((Number(n)||0)*100)/100).toFixed(2); }" +
"function say(m, good){ var e = el('msg'); e.textContent = m; e.className = m ? ('msg ' + (good ? 'good' : 'bad')) : 'msg'; if(m) window.scrollTo({ top:0, behavior:'smooth' }); }" +
"function gsay(m){ var e = el('gateMsg'); e.textContent = m; e.className = m ? 'msg bad' : 'msg'; }" +

/* ---- SIGN-IN ---- */
"async function signIn(){ var pw = el('gPw').value;" +
"  if(!pw){ gsay('Type the password.'); return; }" +
"  var r = await fetch('/api/auth/password', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ password:pw }) }).then(function(x){ return x.json(); });" +
"  if(!r.ok){ gsay(r.error || 'That password did not work.'); return; }" +
"  session = r.session; try { localStorage.setItem(SESS_KEY, r.session); } catch(_){}" +
"  openDash(); }" +
"function openDash(){ el('gate').style.display = 'none'; el('dash').style.display = 'block';" +
"  loadSummary(); loadWaves(); loadBibs(); loadCodes(); loadPricing(); loadChanges(); }" +
"function signOut(){ session = ''; try { localStorage.removeItem(SESS_KEY); } catch(_){} location.reload(); }" +

"async function api(action, extra){" +
"  var body = Object.assign({ action:action, session:session }, extra || {});" +
"  var r = await fetch('/api/dash', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(body) });" +
"  var out = await r.json();" +
"  if(r.status === 401){ signOut(); return { ok:false, error:'Signed out.' }; }" +
"  return out; }" +

/* ---- DOWNLOADS ---- */
"function openDl(title, lead){ el('dlTitle').textContent = title;" +
"  el('dlLead').textContent = lead || 'Hit Copy, then paste straight into a spreadsheet.';" +
"  el('dlCount').textContent = 'Loading…'; el('dlPre').textContent = 'Loading…';" +
"  el('dlCopy').disabled = true; el('dlgate').className = 'backdrop on'; }" +
"function fillDl(tsv, name){ DL.tsv = tsv; DL.name = name;" +
"  var lines = tsv.split(NL), rows = Math.max(lines.length - 1, 0);" +
"  el('dlCount').textContent = rows + ' row' + (rows === 1 ? '' : 's') + ' · ' + (lines[0] || '').split(TAB).length + ' columns';" +
"  el('dlPre').textContent = lines.slice(0, 21).join(NL) + (lines.length > 21 ? NL + '… (' + (lines.length - 21) + ' more rows — Copy takes the lot)' : '');" +
"  el('dlCopy').disabled = false; }" +
"function closeDl(){ el('dlgate').className = 'backdrop'; }" +
"function toTsv(header, rows){ return [header.join(TAB)].concat(rows.map(function(r){" +
"  return r.map(function(c){ return String(c == null ? '' : c).split(TAB).join(' ').split(NL).join(' ').split(CR).join(' '); }).join(TAB); })).join(NL); }" +

"async function doDownload(kind){" +
"  if(kind === 'startlist'){ openDl('Start list', 'Bib order, race by race. One line per person per race.');" +
"    var r = await api('dash-startlist', { sheet:'all' }); if(!r.ok){ closeDl(); say(r.error); return; }" +
"    fillDl(toTsv(['RACE','RACE DAY','BIB','NAME','DISTANCE','WAVE','GENDER','AGE GROUP','PASS']," +
"      r.list.map(function(x){ return [x.race, x.date, x.bib, x.name, x.distance, x.wave, x.gender, x.ageGroup, x.pass]; })), 'run21syd-startlist');" +
"  } else if(kind === 'waves'){ openDl('Wave counts', 'How many are starting in each wave.');" +
"    var r2 = await api('dash-waves', { sheet:waveScope }); if(!r2.ok){ closeDl(); say(r2.error); return; }" +
"    var rows = []; r2.distances.forEach(function(d){ d.waves.forEach(function(w){ rows.push([d.distance, w.wave, w.target, w.count]); }); });" +
"    fillDl(toTsv(['DISTANCE','WAVE','TARGET','COUNT'], rows), 'run21syd-waves');" +
"  } else if(kind === 'mailchimp'){ openDl('Mailchimp list', 'One row per unique email address.');" +
"    var r3 = await api('dash-mailchimp'); if(!r3.ok){ closeDl(); say(r3.error); return; }" +
"    fillDl(toTsv(['EMAIL','FIRST NAME','LAST NAME','DISTANCE','PASS']," +
"      r3.list.map(function(x){ return [x.email, x.fname, x.lname, x.distance, x.pass]; })), 'run21syd-mailchimp');" +
"  } else { openDl('Everything', 'Every column, every person, both races.');" +
"    var r4 = await api('dash-export', { sheet:'all' }); if(!r4.ok){ closeDl(); say(r4.error); return; }" +
"    fillDl(r4.tsv, 'run21syd-export'); } }" +

"async function copyDl(){ var btn = el('dlCopy');" +
"  try { await navigator.clipboard.writeText(DL.tsv); btn.textContent = '✓ Copied — now paste into Excel'; btn.className = 'go copied';" +
"    setTimeout(function(){ btn.textContent = 'Copy'; btn.className = 'go'; }, 2600);" +
"  } catch(e){ var r = document.createRange(); r.selectNodeContents(el('dlPre'));" +
"    var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = 'Selected — press Ctrl+C'; } }" +
/* A UTF-8 BOM on the front, or Excel turns every em-dash into mojibake. */
"function saveDl(){ var csv = DL.tsv.split(NL).map(function(line){" +
"    return line.split(TAB).map(function(c){ return '\"' + String(c).split('\"').join('\"\"') + '\"'; }).join(','); }).join(NL);" +
"  var a = document.createElement('a');" +
"  a.href = URL.createObjectURL(new Blob([BOM + csv], { type:'text/csv;charset=utf-8' }));" +
"  a.download = DL.name + '.csv'; a.click(); }" +

/* ---- PANELS ---- */
"function kpi(n, l){ return '<div class=\"kpi\"><div class=\"n\">' + n + '</div><div class=\"l\">' + l + '</div></div>'; }" +
"async function loadSummary(){ var r = await api('dash-summary'); if(!r.ok){ say(r.error || 'Could not load the summary.'); return; }" +
"  sheetUrl = r.sheetUrl; var s = r.stats;" +
/* STARTS is rows — bodies on start lines. PEOPLE is humans. On this build they
   are never equal, and both matter: the pack-out counts starts, the mailing
   list counts people. */
"  el('kpis').innerHTML = kpi(s.starts, 'Starts') + kpi(s.people, 'People') +" +
"    kpi(s.singles, 'Single entries') + kpi(s.twos, 'Two series') +" +
"    kpi(s.today, 'Today') + kpi(s.last7, 'Last 7 days');" +
"  el('breakdown').innerHTML = '<table><tbody>' + r.breakdown.map(function(b){" +
"    return '<tr><td><b>' + esc(b.name) + '</b><br><span class=\"mut small\">' + esc(b.date) + '</span></td>' +" +
"      '<td class=\"mut small\">' + b.items.map(function(i){ return esc(i.label) + ' ' + i.count; }).join('<br>') + '</td>' +" +
"      '<td style=\"text-align:right\"><b>' + b.starts + '</b><br><span class=\"mut small\">starts</span></td></tr>'; }).join('') + '</tbody></table>';" +
"  el('recent').innerHTML = r.recent.length ? ('<table><tbody>' + r.recent.map(function(x){" +
"    return '<tr><td><b>' + esc(x.fname + ' ' + x.lname) + '</b><br><span class=\"mut small\">' + esc(x.distance) + ' · ' + esc(x.pass) + '</span></td>' +" +
"      '<td class=\"mut small\">' + esc(x.race) + '<br>bib ' + esc(x.bib) + '</td>' +" +
"      '<td class=\"mut small\">' + esc(x.when) + '</td>' +" +
"      '<td style=\"text-align:right\" class=\"mut small\">' + (x.amount ? fmt(x.amount) : esc(x.method || '')) + '</td></tr>'; }).join('') + '</tbody></table>')" +
"    : '<span class=\"mut\">Nothing yet.</span>'; }" +

"function drawWaveScope(){ var h = '<button type=\"button\" class=\"pill sm' + (waveScope === 'all' ? ' on' : '') + '\" data-ws=\"all\">Every race</button>';" +
"  RACES.forEach(function(r){ h += '<button type=\"button\" class=\"pill sm' + (waveScope === r.code ? ' on' : '') + '\" data-ws=\"' + r.code + '\">' + esc(r.name) + '</button>'; });" +
"  el('waveScope').innerHTML = h;" +
"  var bs = el('waveScope').querySelectorAll('[data-ws]');" +
"  for(var i=0;i<bs.length;i++){ (function(b){ b.onclick = function(){ waveScope = b.getAttribute('data-ws'); drawWaveScope(); loadWaves(); }; })(bs[i]); } }" +

"async function loadWaves(){ drawWaveScope(); var r = await api('dash-waves', { sheet:waveScope });" +
"  if(!r.ok){ el('waves').textContent = r.error || 'Could not load the waves.'; return; }" +
"  el('waves').innerHTML = r.distances.map(function(d){" +
"    if(!d.total) return '<h3>' + esc(d.distance) + '</h3><span class=\"mut small\">Nobody yet.</span>';" +
"    return '<h3>' + esc(d.distance) + ' <span class=\"mut small\">' + d.total + '</span></h3>' +" +
"      '<table><tbody>' + d.waves.map(function(w){" +
"        return '<tr><td>' + esc(w.wave) + (w.target ? ' <span class=\"mut small\">' + esc(w.target) + '</span>' : '') +" +
"          (w.odd ? ' <span class=\"mut small\">(not on the list)</span>' : '') + '</td>' +" +
"          '<td style=\"text-align:right\"><b>' + w.count + '</b></td></tr>'; }).join('') + '</tbody></table>'; }).join(''); }" +

"async function loadChanges(){ var r = await api('dash-changes', { q: el('cq') ? el('cq').value.trim() : '' });" +
"  if(!r.ok){ el('changes').textContent = r.error || 'Could not load the changes log.'; return; }" +
"  if(!r.count){ el('changes').innerHTML = '<span class=\"mut\">Nothing changed yet.</span>'; return; }" +
"  el('changes').innerHTML = '<table><thead><tr><th>Who</th><th>What</th><th>When</th></tr></thead><tbody>' +" +
"    r.list.map(function(x){ return '<tr><td><b>' + esc(x.fname + ' ' + x.lname) + '</b><br><span class=\"mut small\">bib ' + esc(x.bib) + ' · ' + esc(x.race) + '</span></td>' +" +
"      '<td>' + esc(x.what) + '<br><span class=\"mut small\">' + esc(x.from || '—') + ' → ' + esc(x.to) + '</span></td>' +" +
"      '<td class=\"mut small\">' + esc(x.when) + '<br>' + esc(x.by) + '</td></tr>'; }).join('') + '</tbody></table>'; }" +

/* ---- FIND, EDIT, WITHDRAW ---- */
"var LABELS = { BIB:'Bib', RACE_ID:'Distance', WAVE:'Wave', FNAME:'First name', LNAME:'Last name'," +
"  GENDER:'Gender', AGEGROUP:'Age group', EMAIL:'Email', PHONE:'Phone', NOTES:'Notes' };" +
"var VALS = { BIB:'bib', RACE_ID:'raceId', WAVE:'wave', FNAME:'fname', LNAME:'lname'," +
"  GENDER:'gender', AGEGROUP:'ageGroup', EMAIL:'email', PHONE:'phone', NOTES:'notes' };" +
"function selectFor(id, list, current){ return '<select id=\"' + id + '\"><option value=\"\"' + (current ? '' : ' selected') + '>—</option>' +" +
"  list.map(function(v){ return '<option value=\"' + esc(v) + '\"' + (String(current) === String(v) ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('') + '</select>'; }" +

"async function find(){ var q = el('fq').value.trim(); if(!q) return;" +
"  el('found').innerHTML = '<div class=\"mut\">Searching…</div>';" +
"  var r = await api('dash-find', { q:q });" +
"  if(!r.ok || !r.results.length){ el('found').innerHTML = '<div class=\"mut\">No match.</div>'; return; }" +
"  window._found = r.results;" +
"  el('found').innerHTML = r.results.map(function(p, i){" +
"    return '<div class=\"entry\" style=\"margin-bottom:10px\">' +" +
"      '<div class=\"hd\"><b>' + esc(p.fname + ' ' + p.lname) + '</b>' +" +
"      '<span style=\"display:flex;gap:6px;flex-wrap:wrap\">' +" +
"      '<button class=\"sm\" data-ed=\"' + i + '\" type=\"button\">Edit</button>' +" +
"      '<button class=\"sm danger\" data-wd=\"' + i + '\" type=\"button\">Withdraw</button></span></div>' +" +
"      '<div class=\"who\">' + esc(p.raceName) + ' · bib <i>' + esc(p.bib || '—') + '</i> · ' + esc(p.distance) +" +
"      ' · start ' + esc(p.wave || '—') + '<br>' + esc(p.pass) + ' (' + esc(p.passRaces || '') + ') · order ' + esc(p.order || '—') +" +
"      (p.status ? ' · <b style=\"color:var(--bad)\">' + esc(p.status) + '</b>' : '') + '<br>' +" +
"      '<span class=\"mut\">' + esc(p.email || '') + ' · ' + esc(p.phone || '') + '</span></div>' +" +
"      '<div id=\"ed' + i + '\"></div></div>'; }).join('');" +
"  var box = el('found'), i;" +
"  var eds = box.querySelectorAll('[data-ed]'), wds = box.querySelectorAll('[data-wd]');" +
"  for(i=0;i<eds.length;i++){ (function(b){ b.onclick = function(){ openEdit(Number(b.getAttribute('data-ed'))); }; })(eds[i]); }" +
"  for(i=0;i<wds.length;i++){ (function(b){ b.onclick = function(){ withdraw(Number(b.getAttribute('data-wd'))); }; })(wds[i]); } }" +

/* The organiser can do anything the entrant can and more — including moving
   somebody UP a distance, which self-service will not do. Every field here is
   logged to the CHANGES tab the same as an entrant's change. */
"function openEdit(i){ var p = window._found[i], box = el('ed' + i);" +
"  if(box.innerHTML){ box.innerHTML = ''; return; }" +
"  var fields = ['BIB','RACE_ID','WAVE','FNAME','LNAME','GENDER','AGEGROUP','EMAIL','PHONE','NOTES'];" +
"  box.innerHTML = '<div class=\"grid\" style=\"margin-top:14px\">' + fields.map(function(k){" +
"    var id = 'e' + i + '_' + k, field, full = (k === 'NOTES') ? ' full' : '';" +
"    if(k === 'GENDER') field = selectFor(id, GENDERS, p[VALS[k]]);" +
"    else if(k === 'AGEGROUP') field = selectFor(id, AGE_GROUPS, p[VALS[k]]);" +
"    else if(k === 'RACE_ID') field = selectFor(id, DISTANCES.map(function(d){ return d.id; }), p[VALS[k]]);" +
"    else if(k === 'WAVE') field = selectFor(id, (WAVES[p.raceId] || []).map(function(w){ return w.wave; }), p[VALS[k]]);" +
"    else field = '<input id=\"' + id + '\" value=\"' + esc(p[VALS[k]] == null ? '' : p[VALS[k]]) + '\">';" +
"    return '<div class=\"field' + full + '\"><label>' + LABELS[k] + '</label>' + field + '</div>'; }).join('') + '</div>' +" +
"    '<div class=\"mut small\" style=\"margin-bottom:10px\">Money columns are not editable — a wrong charge is a Shopify refund, not a cell edit. ' +" +
"    'Change the distance and the wave follows it. Every change here lands in the changes log.</div>' +" +
"    '<button class=\"sm\" id=\"sv' + i + '\" type=\"button\">Save changes</button>';" +
"  el('sv' + i).onclick = function(){ saveEdit(i, fields); }; }" +

"async function saveEdit(i, fields){ var p = window._found[i], updates = {};" +
"  fields.forEach(function(k){ var f = el('e' + i + '_' + k); if(f) updates[k] = f.value; });" +
"  var r = await api('dash-edit', { sheet:p.race, ref:p.ref, bib:p.bib, updates:updates });" +
"  if(r.ok){ say('Saved.', true); find(); loadSummary(); loadWaves(); loadChanges(); } else { say(r.error || 'Could not save.'); } }" +

"async function withdraw(i){ var p = window._found[i];" +
"  if(!confirm('Withdraw ' + p.fname + ' ' + p.lname + ' from ' + p.raceName + '?' + NL + NL + 'The row stays in the sheet with the name on it, marked WITHDRAWN. Their other races are untouched.')) return;" +
"  var r = await api('dash-withdraw', { sheet:p.race, ref:p.ref, bib:p.bib });" +
"  if(r.ok){ say(r.message || 'Withdrawn.', true); find(); loadSummary(); loadBibs(); } else { say(r.error || 'Could not withdraw.'); } }" +

/* ---- BIBS ---- */
"async function loadBibs(){ var r = await api('dash-bib-status');" +
"  if(!r.ok){ el('bibs').textContent = r.error || 'Could not load the bibs.'; return; }" +
"  el('bibs').innerHTML = r.sheets.map(function(s){" +
"    var runTag = s.run === 2 ? ' · <b style=\"color:var(--accent)\">second run</b>' : '';" +
"    var dupe = (s.dupes && s.dupes.length) ? '<br><b style=\"color:var(--bad)\">Duplicate bibs: ' + s.dupes.join(', ') + '</b>' : '';" +
"    return '<div class=\"entry\" style=\"margin-bottom:10px\">' +" +
"      '<div class=\"hd\"><b>' + esc(s.name) + '</b><span class=\"mut small\">' + esc(s.date) + '</span></div>' +" +
"      '<div class=\"who\">' + s.bibbed + ' of ' + s.active + ' bibbed · from ' + s.base + ' · highest ' + (s.maxBib || '—') + runTag + dupe + '</div>' +" +
"      '<div style=\"display:flex;gap:6px;flex-wrap:wrap;margin-top:12px\">' +" +
"      '<button class=\"sm\" data-brn=\"' + s.race + '\" type=\"button\">Renumber</button>' +" +
"      '<button class=\"sm\" data-brun=\"' + s.race + '\" data-run=\"' + (s.run === 2 ? 1 : 2) + '\" type=\"button\">' + (s.run === 2 ? 'Back to first run' : 'Start second run') + '</button>' +" +
"      '<button class=\"sm danger\" data-bcl=\"' + s.race + '\" type=\"button\">Clear</button>' +" +
"      '</div></div>'; }).join('');" +
"  var box = el('bibs'), i;" +
"  var a = box.querySelectorAll('[data-brn]'), b = box.querySelectorAll('[data-brun]'), c = box.querySelectorAll('[data-bcl]');" +
"  for(i=0;i<a.length;i++){ (function(x){ x.onclick = function(){ bibRenumber(x.getAttribute('data-brn')); }; })(a[i]); }" +
"  for(i=0;i<b.length;i++){ (function(x){ x.onclick = function(){ bibRun(x.getAttribute('data-brun'), Number(x.getAttribute('data-run'))); }; })(b[i]); }" +
"  for(i=0;i<c.length;i++){ (function(x){ x.onclick = function(){ bibClear(x.getAttribute('data-bcl')); }; })(c[i]); } }" +
"async function bibRenumber(code){ if(!confirm('Renumber every bib in that race from the base, in entry order? Existing numbers will change.')) return;" +
"  var r = await api('dash-bib-renumber', { sheet:code }); if(r.ok){ say(r.message, true); loadBibs(); } else { say(r.error); } }" +
"async function bibRun(code, run){ if(run === 2 && !confirm('Start the second run for that race? New entries jump to the offset. Existing bibs stay put.')) return;" +
"  var r = await api('dash-bib-run', { sheet:code, run:run }); if(r.ok){ say(r.message, true); loadBibs(); } else { say(r.error); } }" +
"async function bibClear(code){ if(!confirm('Clear every bib in that race?')) return;" +
"  var r = await api('dash-bib-clear', { sheet:code }); if(r.ok){ say(r.message, true); loadBibs(); } else { say(r.error); } }" +

/* ---- PROMO CODES ---- */
"async function loadCodes(){ var r = await api('dash-codes-get');" +
"  if(!r.ok){ el('codes').textContent = r.error || 'Could not load the codes.'; return; }" +
"  codes = r.codes; drawCodes(); }" +
"function drawCodes(){ if(!codes.length){ el('codes').innerHTML = '<span class=\"mut\">No codes.</span>'; return; }" +
"  el('codes').innerHTML = '<div style=\"overflow-x:auto\"><table><thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Max</th><th>Used</th><th>On</th><th></th></tr></thead><tbody>' +" +
"    codes.map(function(c, i){ return '<tr>' +" +
"      '<td><input value=\"' + esc(c.code) + '\" data-cf=\"code\" data-ci=\"' + i + '\" style=\"padding:6px 8px;font-size:13px;min-width:110px\"></td>' +" +
"      '<td><select data-cf=\"type\" data-ci=\"' + i + '\" style=\"padding:6px 8px;font-size:13px\"><option value=\"percentage\"' + (c.type === 'fixed' ? '' : ' selected') + '>%</option><option value=\"fixed\"' + (c.type === 'fixed' ? ' selected' : '') + '>$</option></select></td>' +" +
"      '<td><input value=\"' + esc(c.value) + '\" data-cf=\"value\" data-ci=\"' + i + '\" style=\"width:64px;padding:6px 8px;font-size:13px\"></td>' +" +
"      '<td><input value=\"' + esc(c.maxUses) + '\" data-cf=\"maxUses\" data-ci=\"' + i + '\" style=\"width:56px;padding:6px 8px;font-size:13px\"></td>' +" +
"      '<td class=\"mut\">' + c.used + '</td>' +" +
"      '<td><input type=\"checkbox\"' + (c.active ? ' checked' : '') + ' data-cf=\"active\" data-ci=\"' + i + '\" style=\"width:auto\"></td>' +" +
"      '<td><button class=\"sm danger\" data-cx=\"' + i + '\" type=\"button\">×</button></td></tr>'; }).join('') + '</tbody></table></div>';" +
"  var box = el('codes'), fs = box.querySelectorAll('[data-cf]'), xs = box.querySelectorAll('[data-cx]'), i;" +
"  for(i=0;i<fs.length;i++){ (function(f){ var k = f.getAttribute('data-cf'), ix = Number(f.getAttribute('data-ci'));" +
"    var ev = (f.type === 'checkbox' || f.tagName === 'SELECT') ? 'change' : 'input';" +
"    f.addEventListener(ev, function(){ codes[ix][k] = (f.type === 'checkbox') ? f.checked : f.value; }); })(fs[i]); }" +
"  for(i=0;i<xs.length;i++){ (function(b){ b.onclick = function(){ codes.splice(Number(b.getAttribute('data-cx')), 1); drawCodes(); }; })(xs[i]); } }" +
"async function saveCodes(){ var r = await api('dash-codes-set', { codes:codes });" +
"  if(r.ok){ say('Codes saved.', true); loadCodes(); } else { say(r.error || 'Could not save the codes.'); } }" +

/* ---- PRICING ----
   Lives in KV, not the Sheet, and it is live on the entry form the moment it
   saves. Two prices per line: early bird and standard, with the switch date
   deciding which one the form shows. */
"async function loadPricing(){ var r = await api('pricing-get'); if(!r.ok){ el('pricing').textContent = r.error; return; }" +
"  pricing = r.pricing;" +
"  var h = '<div class=\"mut small\" style=\"margin-bottom:10px\">Early bird runs until and including the date below. ' +" +
"    'Right now the form is showing <b>' + (r.band === 'early' ? 'early bird' : 'standard') + '</b> prices.</div>';" +
"  h += '<div style=\"overflow-x:auto\"><table><thead><tr><th>Entry</th><th>Early</th><th>Standard</th></tr></thead><tbody>';" +
"  DISTANCES.forEach(function(d){ PASSES.forEach(function(p){ var cell = pricing.entries[d.id][p.code];" +
"    h += '<tr><td><b>' + esc(d.label) + '</b> <span class=\"mut small\">' + esc(p.label) + '</span></td>' +" +
"      '<td><input id=\"pe_' + d.id + '_' + p.code + '\" value=\"' + cell.early + '\" style=\"width:80px;padding:6px 8px;font-size:13px\"></td>' +" +
"      '<td><input id=\"ps_' + d.id + '_' + p.code + '\" value=\"' + cell.std + '\" style=\"width:80px;padding:6px 8px;font-size:13px\"></td></tr>'; }); });" +
"  h += '</tbody></table></div>';" +
"  h += '<h3 style=\"margin-top:16px\">Entry protection</h3><table><tbody>';" +
"  Object.keys(pricing.protection).forEach(function(k){ var p = pricing.protection[k];" +
"    h += '<tr><td><b>' + esc(p.label) + '</b><br><span class=\"mut small\">' + esc(p.sku || 'no SKU') + '</span></td>' +" +
"      '<td><input id=\"pr_' + k + '\" value=\"' + p.price + '\" style=\"width:90px;padding:7px 10px;font-size:14px\"></td></tr>'; });" +
"  h += '</tbody></table>';" +
"  h += '<div class=\"grid\" style=\"margin-top:14px\">' +" +
"    '<div class=\"field\"><label>Early bird until (yyyy-mm-dd)</label><input id=\"p_eb\" value=\"' + esc(pricing.earlyBirdUntil) + '\"></div></div>';" +
"  h += '<div class=\"mut small\" style=\"margin-bottom:12px\">Saving puts these live on the entry form immediately. ' +" +
"    'The early bird date is read in Sydney time, so a 30 September entry gets the early price wherever the customer is.</div>' +" +
"    '<button class=\"sm\" id=\"savePricing\" type=\"button\">Save pricing</button>';" +
"  el('pricing').innerHTML = h;" +
"  el('savePricing').onclick = savePricing; }" +

"async function savePricing(){ var p = { entries:{}, protection:{}," +
"    earlyBirdUntil: el('p_eb').value.trim()," +
"    surchargePct: 0 };" +
"  DISTANCES.forEach(function(d){ p.entries[d.id] = {};" +
"    PASSES.forEach(function(x){ p.entries[d.id][x.code] = {" +
"      early: Number(el('pe_' + d.id + '_' + x.code).value) || 0," +
"      std: Number(el('ps_' + d.id + '_' + x.code).value) || 0 }; }); });" +
"  Object.keys(pricing.protection).forEach(function(k){ p.protection[k] = { price: Number(el('pr_' + k).value) || 0 }; });" +
"  var r = await api('pricing-set', { pricing:p });" +
"  if(r.ok){ say('Pricing saved. It is live on the entry form right now.', true); loadPricing(); } else { say(r.error || 'Could not save the pricing.'); } }" +

/* ---- wiring ---- */
"var dls = document.querySelectorAll('[data-dl]');" +
"for(var i=0;i<dls.length;i++){ (function(b){ b.onclick = function(){ doDownload(b.getAttribute('data-dl')); }; })(dls[i]); }" +
"el('rawFile').onclick = function(){ if(sheetUrl) window.open(sheetUrl, '_blank'); else say('Still loading — give it a second.'); };" +
"el('dlCopy').onclick = copyDl; el('dlSave').onclick = saveDl; el('dlClose').onclick = closeDl;" +
"el('dlgate').onclick = function(e){ if(e.target === el('dlgate')) closeDl(); };" +
"document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeDl(); });" +
"el('fgo').onclick = find;" +
"el('fq').addEventListener('keydown', function(e){ if(e.key === 'Enter') find(); });" +
"el('cgo').onclick = loadChanges;" +
"el('cq').addEventListener('keydown', function(e){ if(e.key === 'Enter') loadChanges(); });" +
"el('addCode').onclick = function(){ codes.push({ code:'', type:'percentage', value:10, maxUses:'', used:0, active:true, note:'' }); drawCodes(); };" +
"el('saveCodes').onclick = saveCodes;" +
"el('gGo').onclick = signIn;" +
"el('gPw').addEventListener('keydown', function(e){ if(e.key === 'Enter') signIn(); });" +
"el('signOut').onclick = signOut;" +
"(function(){ try { var s = localStorage.getItem(SESS_KEY); if(!s) return; session = s; openDash(); } catch(_){} })();" +
'</script>';
}

// ═══════════════════════════════════════════════════════════════════════════
// ROUTER
// ═══════════════════════════════════════════════════════════════════════════
// Only these actions get forwarded to the receiver. An allow-list, not a
// block-list — a signed-in operator should not be able to name an arbitrary
// action and have the Worker pass it straight through.
const DASH_ACTIONS = [
  'dash-summary', 'dash-startlist', 'dash-waves', 'dash-export', 'dash-mailchimp',
  'dash-codes-get', 'dash-codes-set',
  'dash-find', 'dash-edit', 'dash-withdraw', 'dash-changes',
  'dash-bib-status', 'dash-bib-renumber', 'dash-bib-run', 'dash-bib-clear',
];

// Which sites may put /embed/lookup and /embed/manage in an iframe. LEAVING IT EMPTY LETS ANY SITE
// EMBED IT, which is the shipping default so it works first paste rather than
// showing a blank box while you guess at domain spellings. The data behind it is
// already public, so this is tidiness rather than security.
//
// To lock it down, list the live storefront AND the myshopify address, because
// Shopify serves both:
//   const EMBED_ALLOW = ['https://run21.com.au', 'https://run21-australia.myshopify.com'];
const EMBED_ALLOW = [];


/* ===========================================================================
 * 009 · THE DASHBOARD — Blue Lake 007's dashboard, on Run 21 Sydney's tables
 * ===========================================================================
 * Lifted from the Blue Lake worker of 28 September 2026 (blue lake 007 · 2.6,
 * from series master 5.37): the grouped side menu, the look, the Season,
 * Entries, Numbers, Pricing, Discounts, Campaigns and Settings screens.
 *
 * Rebuilt underneath on THIS build's own tables — orders, entries, starts,
 * race_config, promo_codes, changelog — and on pricing in KV. Nothing in the
 * registration side changes, apart from three quiet additions for Campaigns:
 *   · the entry page notes a visit that arrives on a campaign link (?door=)
 *   · checkout notes each cart started, and which campaign it came from
 *   · a paid order records its campaign on the order row
 * None of the three can stop a page or an order: every one is wrapped so a
 * failure is ignored.
 *
 * LEFT OUT ON PURPOSE (Freddo, 1 October 2026): People, Upgrades, days to the
 * next race, Changes (moving an entry to another event), Emails, FAQ, and the
 * website screens. Blue Lake's Teams, Draw, Merchandise, Photos, Sponsors and
 * Look have nothing to work on here.
 *
 * Sign-in: the same password as before — the DASH_PASSWORD Worker variable,
 * or CZ26 without it. It sets a signed cookie for 14 days.
 *
 * The old dashboard stays at /dashboard/classic for the rest of the season.
 *
 * New tables, made by the Worker itself the first time they are needed:
 *   camp_links   one row per campaign link (door, name, budget)
 *   camp_visits  one row per visitor per day that arrived on a campaign link
 *   camp_carts   one row per cart that reached Pay, and whether it was paid
 * And one new column: orders.door.
 * ======================================================================== */

const ND = { cookie: 'r21_dash', days: 14, visit: 'r21sid', door: 'r21door' };

const ND_GROUPS = [
  ['Entries', [['season', 'Season'], ['entries', 'Entries'], ['numbers', 'Numbers'], ['photos', 'Photos'], ['snap', 'Camera']]],   // 017: Photos, Camera
  ['Events', [['pricing', 'Pricing'], ['discounts', 'Discounts']]],
  ['Money', [['bank', 'Bank account']]],
  ['Talking to people', [['campaigns', 'Campaigns']]],
  ['Settings', [['settings', 'Settings']]],
];
const ndHref = (id) => (id === 'season' ? '/dashboard' : '/dashboard/' + id);

// ── sign-in ────────────────────────────────────────────────────────────────
function ndPassword(env) { return String(env.DASH_PASSWORD || 'CZ26'); }
async function ndHmac(secret, value) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
function ndCookie(request, name) {
  const all = String(request.headers.get('cookie') || '').split(';');
  for (const c of all) {
    const i = c.indexOf('=');
    if (i > 0 && c.slice(0, i).trim() === name) {
      try { return decodeURIComponent(c.slice(i + 1).trim()); } catch (_) { return ''; }
    }
  }
  return '';
}
async function ndCookieValue(env) {
  const exp = String(Date.now() + ND.days * 86400000);
  return exp + '.' + await ndHmac(ndPassword(env), exp);
}
// Changing the password signs everybody out, because the cookie is signed with it.
async function ndAuthed(request, env) {
  const bits = ndCookie(request, ND.cookie).split('.');
  if (bits.length !== 2) return false;
  const exp = Number(bits[0]);
  if (!isFinite(exp) || Date.now() > exp) return false;
  return sameSecret(await ndHmac(ndPassword(env), bits[0]), bits[1]);
}

// ── the campaign tables ────────────────────────────────────────────────────
let ND_SCHEMA = false;
async function ndSchema(env) {
  if (ND_SCHEMA || !env.DB) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS camp_links (door TEXT PRIMARY KEY, name TEXT,
    budget_cents INTEGER DEFAULT 0, budget_kind TEXT DEFAULT 'oneoff', created_at INTEGER)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS camp_visits (session TEXT NOT NULL, day TEXT NOT NULL,
    door TEXT, at INTEGER, PRIMARY KEY (session, day))`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS camp_carts (token TEXT PRIMARY KEY, door TEXT,
    people INTEGER, amount_cents INTEGER, fname TEXT, lname TEXT, created_at INTEGER, paid_ref TEXT)`).run();
  // Already there after the first run, so the error is the expected answer.
  try { await env.DB.prepare('ALTER TABLE orders ADD COLUMN door TEXT').run(); } catch (_) { /* fine */ }
  try { await env.DB.prepare('ALTER TABLE race_config ADD COLUMN bib_high INTEGER').run(); } catch (_) { /* fine */ }
  await bibCodesSafe(env);
  ND_SCHEMA = true;
}

// A campaign code: lower case letters, numbers and hyphens.
function ndDoorCode(v) { return String(v == null ? '' : v).toLowerCase().replace(/[^a-z0-9-]+/g, '').slice(0, 40); }
function ndDoorFrom(url) { return ndDoorCode(url.searchParams.get('door') || url.searchParams.get('utm_content')); }

// One row per visitor per Sydney day, only when they arrived on a campaign link.
async function ndLogVisit(env, session, door) {
  if (!door || !env.DB) return;
  try {
    await ndSchema(env);
    const day = sydneyToday();
    await runSql(env, `INSERT OR IGNORE INTO camp_visits (session, day, door, at) VALUES (?,?,?,?)`,
      [session, day, door, nowTs()]);
  } catch (_) { /* a visit that cannot be noted never breaks the page */ }
}

// The entry page, with the visit noted and the two cookies set. The campaign
// cookie lasts 30 days, so someone who arrives on a link, looks around and pays
// later is still credited to it.
async function ndEnterPage(request, env, url, ctx) {
  const res = html(pageEnter());
  let sid = ndCookie(request, ND.visit);
  if (!/^[a-f0-9]{32}$/.test(sid)) {
    sid = crypto.randomUUID().replace(/-/g, '');
    res.headers.append('set-cookie', ND.visit + '=' + sid + '; Path=/; Max-Age=31536000; SameSite=Lax; Secure');
  }
  const door = ndDoorFrom(url);
  if (door) {
    res.headers.append('set-cookie', ND.door + '=' + door + '; Path=/; Max-Age=2592000; SameSite=Lax; Secure');
    const job = ndLogVisit(env, sid, door);
    if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
  }
  return res;
}

// A cart that reached Pay. paidRef is set straight away for comp and test
// orders, which never leave the Worker.
async function ndCartStart(env, token, door, o, m, paidRef) {
  try {
    await ndSchema(env);
    const first = ((o.entries || [])[0] || {}).participant || {};
    await runSql(env,
      `INSERT OR IGNORE INTO camp_carts (token, door, people, amount_cents, fname, lname, created_at, paid_ref)
       VALUES (?,?,?,?,?,?,?,?)`,
      [token, door || null, (o.entries || []).length, cents(m.total), clean(first.firstName, 60),
       clean(first.lastName, 60), nowTs(), paidRef || null]);
  } catch (_) { /* never stops a checkout */ }
}

// A paid order landed: put its campaign on the order and close its cart.
async function ndOrderLanded(env, ref, p) {
  try {
    await ndSchema(env);
    const door = ndDoorCode(p && p.door);
    if (door) await runSql(env, `UPDATE orders SET door = ? WHERE payment_ref = ?`, [door, ref]);
    const t = clean(p && p.cartToken, 80);
    if (t) await runSql(env, `UPDATE camp_carts SET paid_ref = ? WHERE token = ?`, [ref, t]);
  } catch (_) { /* the order is already written; this is only the label */ }
}

// ── Sydney days ────────────────────────────────────────────────────────────
// Sydney's offset from UTC in minutes on a given instant: 600 or 660.
function ndOffsetMin(d) {
  try {
    const part = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'shortOffset' })
      .formatToParts(d).filter((x) => x.type === 'timeZoneName')[0].value;
    const m = part.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
    return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0)) : 600;
  } catch (_) { return 600; }
}
// Midnight in Sydney at the start of a yyyy-mm-dd date, as unix seconds.
function ndMidnight(iso) {
  const t = String(iso).split('-').map(Number);
  const noon = Date.UTC(t[0], t[1] - 1, t[2], 2);   // 12 or 1pm in Sydney, safely the same day
  const utcMid = Date.UTC(t[0], t[1] - 1, t[2]);
  return Math.floor((utcMid - ndOffsetMin(new Date(noon)) * 60000) / 1000);
}
function ndDayStart(daysAgo) {
  const t = sydneyToday().split('-').map(Number);
  const d = new Date(Date.UTC(t[0], t[1] - 1, t[2] - daysAgo));
  return ndMidnight(d.toISOString().slice(0, 10));
}
function ndIsoOf(ts) {
  if (!ts) return '';
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(new Date(ts * 1000));
}

// ── money on screen ────────────────────────────────────────────────────────
const ndWhole = (c) => '$' + Math.round((Number(c) || 0) / 100).toLocaleString('en-AU');
const ndCents = (c) => '$' + ((Number(c) || 0) / 100).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ── the look (fixed at Red, as the 364 admin standard) ─────────────────────
function ndThemeVars() {
  // 017-2.1: the Traverse's own colours — dark forest green menu, bronze-gold
  // accent (deep enough for white text), stone inside. Side menu and screens unchanged.
  const h = { menu: '#222921', accent: '#8f6c3a', inside: '#f5f3ee', line: '#e2dacb', shadow: 'rgba(34,41,33,.22)' };
  return ':root{--page:' + h.inside + ';--card:#ffffff;--raised:#ffffff;--line:' + h.line + ';--ink:#000000;--dim:#6b6b6b' +
    ';--menu:' + h.menu + ';--accent:' + h.accent + ';--accent-dk:' + h.menu + ';--accent-tn:' + h.inside +
    ';--focus:#12915a;--focus-dk:#0b6b41;--focus-tn:#e6f5ec' +
    ';--shadow:2px 2px 2px ' + h.shadow + ';--shadow-sm:1px 1px 1px ' + h.shadow +
    ';--warn:#8a5a00;--warn-bg:#fff6e0;--warn-line:#e8c877;--bad:#b81f16;--good:#0d7a4f}';
}

const ND_CSS = [
  '*{box-sizing:border-box}',
  '[hidden]{display:none !important}',
  "body{margin:0;background:var(--page);color:var(--ink);font:400 14px/1.5 'Poppins',Helvetica,Arial,sans-serif}",
  'a{color:var(--ink)}',
  /* the grouped side menu: 250px on a laptop, a Menu pill and slide-in on a phone */
  '.dm{position:fixed;top:0;left:0;bottom:0;width:250px;z-index:30;display:flex;flex-direction:column;background:var(--menu);color:#fff;box-shadow:2px 0 5px rgba(0,0,0,.2)}',
  '.dm a{color:#fff;text-decoration:none}',
  '.dm-head{padding:20px 18px 12px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px}',
  ".dm-word{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:28px;line-height:.9;letter-spacing:.03em}",
  '.dm-sub{display:block;margin-top:4px;font:700 10px Poppins,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.7)}',
  '.dm-x{display:none;width:40px;height:40px;border-radius:50%;border:1.5px solid rgba(255,255,255,.35);background:none;color:#fff;font-size:20px;cursor:pointer;align-items:center;justify-content:center;padding:0}',
  '.dm-nav{flex:1;min-height:0;overflow-y:auto;scrollbar-width:thin;padding:2px 10px;display:flex;flex-direction:column}',
  '.dm-group{display:flex;flex-direction:column;gap:0;margin-bottom:3px}',
  '.dm-label{font-size:9.5px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.55);padding:6px 12px 2px}',
  '.dm-item{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:28px;padding:4px 12px;border-radius:8px;color:rgba(255,255,255,.88) !important;font:500 13px Poppins,sans-serif}',
  '.dm-item:hover{background:rgba(255,255,255,.08)}',
  '.dm-item.on{background:rgba(255,255,255,.16);color:#fff !important;font-weight:700;box-shadow:inset 3px 0 0 #fff}',
  '.dm-item span{opacity:.5}',
  '.dm-foot{padding:10px 14px 16px;border-top:1px solid rgba(255,255,255,.14);display:flex;justify-content:space-between;gap:8px;font:600 11.5px Poppins,sans-serif}',
  '.dm-foot a{color:rgba(255,255,255,.85)}',
  '.dm a:focus-visible,.dm button:focus-visible,.dm-open:focus-visible{outline:3px solid #fff;outline-offset:2px}',
  '.dm-scrim{display:none;position:fixed;inset:0;z-index:59;background:rgba(0,0,0,.5);border:0;padding:0;cursor:pointer}',
  '.dm-open{display:none;position:fixed;top:12px;left:12px;z-index:45;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;border:0;background:var(--menu);color:#fff;font:700 13px Poppins,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.3)}',
  '.dm-lines{display:flex;flex-direction:column;gap:3px}.dm-lines i{display:block;width:16px;height:2px;background:#fff}',
  '.dmain{margin-left:250px}',
  '@media (max-width:639.98px){',
  '.dm{width:min(280px,86vw);z-index:60;transform:translateX(-105%);visibility:hidden;transition:transform .2s ease,visibility 0s linear .2s;box-shadow:12px 0 40px rgba(0,0,0,.4)}',
  'html.dmo .dm{transform:none;visibility:visible;transition:transform .2s ease}',
  'html.dmo .dm-scrim{display:block}',
  '.dm-x,.dm-open{display:flex}',
  '.dmain{margin-left:0;padding-top:64px}',
  '}',
  '.main{max-width:1100px;margin:0 auto;padding:28px 24px 80px;display:flex;flex-direction:column;gap:18px}',
  '.dhead2{display:flex;flex-direction:column;gap:2px}',
  '.dgroup{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase}',
  ".dtitle{margin:0;font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:46px;line-height:1;color:var(--accent)}",
  '.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px;box-shadow:var(--shadow)}',
  "h1{margin:0;font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:40px;line-height:1;color:var(--accent)}",
  "h2{margin:0 0 10px;font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:28px;line-height:1;color:var(--accent)}",
  /* Season */
  '.skpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}',
  '.skpi{background:#fff;border-radius:14px;border:1px solid var(--line);box-shadow:var(--shadow);padding:16px 18px;display:flex;flex-direction:column;gap:4px}',
  '.skpi small{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}',
  ".skpi b{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:44px;line-height:1;color:var(--accent)}",
  '.skpi span{font-size:12.5px;font-weight:500}',
  '.srow{display:grid;grid-template-columns:minmax(180px,2fr) minmax(70px,1fr) minmax(160px,2fr) minmax(90px,1fr);gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}',
  '.srow.h{padding:10px 0;font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}',
  '.srow:last-child{border-bottom:0}',
  ".srow .n{font-family:'Bebas Neue',Impact,sans-serif;font-size:26px;color:var(--accent)}",
  '.sbar{height:8px;border-radius:999px;background:var(--page);border:1px solid var(--line);overflow:hidden}',
  '.sbar i{display:block;height:100%;background:var(--accent)}',
  '.stbl{overflow-x:auto}.stbl .in{min-width:560px}',
  /* Entries */
  ".skpi.sm b{font-size:38px}",
  '.esearch{display:flex;gap:10px;flex-wrap:wrap;align-items:center}',
  '.esearch input{flex:1;min-width:220px;padding:11px 16px;border:1.5px solid #ddd4cf;border-radius:999px;font:500 14.5px Poppins,sans-serif;background:#fff}',
  '.b.line{background:#fff;border:1.5px solid var(--accent);color:var(--accent);font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:12.5px;min-height:40px}',
  '.pills{display:flex;flex-wrap:wrap;gap:6px}',
  '.pill{min-height:36px;padding:6px 12px;border-radius:999px;font:600 12.5px Poppins,sans-serif;cursor:pointer;background:#fff;color:#000;border:1.5px solid #ddd4cf;text-decoration:none;display:inline-flex;align-items:center}',
  '.pill.on{background:var(--focus);color:#fff;border-color:var(--focus)}',
  '.pgrid{display:grid;grid-template-columns:minmax(170px,1.3fr) minmax(190px,1.4fr) minmax(240px,2.4fr);gap:12px;padding:12px 18px;align-items:center}',
  '.pgrid.h{font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;border-bottom:1px solid var(--line)}',
  '.person{border-bottom:1px solid var(--line)}.person:last-child{border-bottom:0}',
  '.chip{min-height:36px;padding:6px 12px;border-radius:8px;font:600 12.5px Poppins,sans-serif;cursor:pointer;text-align:left;background:#fff;border:1.5px solid var(--line);color:#000}',
  '.chip.on{background:var(--focus-tn);border:2px solid var(--focus)}',
  '.chip.moved{background:#f4f1ef;border:1.5px dashed #b9aea8;color:#6b625d;text-decoration:line-through}',
  '.epanel{margin:0 18px 16px;padding:18px;border-radius:12px;background:var(--page);border:1px solid var(--line);display:flex;flex-direction:column;gap:16px}',
  '.fgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}',
  '.fgrid label{display:flex;flex-direction:column;gap:5px}',
  '.fgrid label span{font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}',
  '.fgrid input{padding:9px 11px;border:1.5px solid #ddd4cf;border-radius:10px;font:500 14px Poppins,sans-serif;background:#fff}',
  '.fgrid .ro{padding:9px 11px;border:1.5px solid transparent;font:500 14px Poppins,sans-serif}',
  '.stat{padding:5px 12px;border-radius:999px;font:700 12px Poppins,sans-serif;background:var(--focus);color:#fff}',
  '.stat.grey{background:#f4f1ef;color:#6b625d}',
  '.b.save{background:var(--focus);border:0;color:#fff;font-weight:700;box-shadow:0 2px 0 var(--focus-dk);min-height:42px;padding:0 18px}',
  '.b.acc{background:#fff;border:1.5px solid var(--accent);color:var(--accent);font-weight:700;min-height:42px}',
  '.b.plain{background:none;border:0;min-height:42px}',
  '.etbl{overflow-x:auto}.etbl .in{min-width:640px}',
  /* FAQ: answers and unanswered questions folded by event */
  '.grp{border:1px solid var(--line);border-radius:12px;background:#fff;margin-top:10px}',
  '.grp>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;min-height:48px;font-weight:700}',
  '.grp>summary::-webkit-details-marker{display:none}',
  ".grp>summary::after{content:'›';font-size:20px;line-height:1;transform:rotate(90deg);transition:transform .15s}",
  '.grp[open]>summary::after{transform:rotate(-90deg)}',
  '.grp>summary:hover{background:var(--page);border-radius:12px}',
  '.grp .cnt{margin-left:auto;font-size:12.5px;font-weight:600}',
  '.grp .gbody{padding:0 16px 12px;overflow-x:auto}',
  /* Numbers */
  '.nrow{display:grid;grid-template-columns:minmax(220px,2fr) repeat(3,minmax(90px,1fr)) minmax(110px,1fr);gap:10px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}',
  '.nrow.h{border-top:0;font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding-bottom:4px}',
  '.nrow input{padding:8px 10px;border:1.5px solid #ddd4cf;border-radius:8px;font:700 14px Poppins,sans-serif;background:#fff;width:96px}',
  ".nnext{font-family:'Bebas Neue',Impact,sans-serif;font-size:22px;color:var(--accent)}",
  '.nnext.full{color:var(--bad)}',
  '.ntbl{overflow-x:auto}.ntbl .in{min-width:600px}',
  /* Campaigns */
  '.crow{display:grid;grid-template-columns:minmax(220px,2.4fr) repeat(3,minmax(60px,.7fr)) minmax(80px,1fr) auto;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}',
  '.crow.bud{grid-template-columns:minmax(220px,2.4fr) repeat(3,minmax(60px,.7fr)) minmax(80px,1fr) minmax(90px,1fr) auto}',
  '.crow.h{border-top:0;font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}',
  /* Changes and Upgrades */
  '.cstep{display:flex;flex-direction:column;gap:8px}',
  '.csearch{padding:11px 16px;border:1.5px solid #ddd4cf;border-radius:999px;font:500 14.5px Poppins,sans-serif;background:#fff}',
  '.kinds{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px}',
  '.kind{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:60px;padding:10px 12px;border-radius:12px;cursor:pointer;text-align:left;color:#000;background:#fff;border:1.5px solid #ddd4cf}',
  ".kind b{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:21px;line-height:1}",
  '.kind span{font:500 12px Poppins,sans-serif}',
  '.kind.on{background:var(--focus-tn);border:2px solid var(--focus)}',
  '.csum{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:12px;background:var(--page);border:1px solid var(--line)}',
  '.lrow{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line)}',
  /* Homepage */
  '.hcard{display:flex;flex-direction:column;gap:12px}',
  '.hthumb{width:64px;height:64px;border-radius:10px;border:1.5px dashed var(--line);background:var(--page);object-fit:cover}',
  '.hl{display:flex;flex-direction:column;gap:5px}.hl span{font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}',
  '.hl input,.word input,.word textarea,.sprow input{padding:9px 11px;border:1.5px solid #ddd4cf;border-radius:10px;font:500 14px Poppins,sans-serif;background:#fff}',
  '.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}',
  '.slide{display:flex;flex-direction:column;gap:6px}',
  '.slide img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;border:1px solid var(--line)}',
  '.b.sm{min-height:36px;padding:0 12px;font-size:12.5px}',
  '.cropbox{display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:12px;background:var(--page);border:1px solid var(--line)}',
  '.cropbox img{width:100%;max-width:520px;aspect-ratio:4/3;object-fit:cover;border-radius:10px}',
  '.word{display:flex;flex-direction:column;gap:6px;padding-top:8px;border-top:1px solid var(--line)}',
  '.word .wh{font-weight:700}.word textarea{line-height:1.6;resize:vertical;min-height:90px}',
  '.sprow{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding-top:8px;border-top:1px solid var(--line)}',
  '.sprow .imgf{gap:6px}',
  /* Merchandise */
  '.mcard{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}',
  '.mcard .imgf img{border-radius:10px;border:1.5px dashed var(--line);background:var(--page);object-fit:cover}',
  '.mprice{padding:8px 10px;border:1.5px solid #ddd4cf;border-radius:8px;font:700 14px Poppins,sans-serif;background:#fff;width:84px}',
  '.msizes{display:flex;flex-direction:column;gap:6px}',
  '.msize{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:600}',
  '.msize b{min-width:34px;padding:5px 8px;border-radius:8px;border:1px solid var(--line);text-align:center;font-size:12.5px}',
  '.msize input{padding:7px 10px;border:1.5px solid #ddd4cf;border-radius:8px;font:700 14px Poppins,sans-serif;background:#fff;width:84px}',
  /* Promo codes */
  '.pcrow{display:grid;grid-template-columns:minmax(200px,2fr) minmax(120px,1fr) minmax(110px,1fr) auto auto;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}',
  ".pccode{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:22px;letter-spacing:.04em;color:var(--accent)}",
  '.pcform{display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:12px;background:var(--page);border:1px solid var(--line)}',
  '@media (max-width:760px){.pcrow{grid-template-columns:1fr 1fr}}',
  /* Discounts */
  '.rrow{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line);font-size:14px;font-weight:600}',
  '.rrow input{padding:8px 10px;border:1.5px solid #ddd4cf;border-radius:8px;font:700 14px Poppins,sans-serif;background:#fff;width:64px;text-align:center}',
  /* Pricing */
  '.ptype{display:flex;flex-direction:column;gap:6px;padding-top:8px;border-top:1px solid var(--line)}',
  '.plabel{font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}',
  '.prow{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:6px 10px;border-radius:10px}',
  '.prow.now{background:var(--focus-tn)}',
  '.pname{display:flex;align-items:center;gap:8px;min-width:190px}',
  '.pname i{display:block;width:10px;height:10px;border-radius:50%;background:#ddd4cf;flex:0 0 auto}',
  '.prow.now .pname i{background:var(--focus)}',
  '.pname input{border:1.5px solid transparent;background:transparent;font:700 14px Poppins,sans-serif;padding:6px 8px;border-radius:8px;width:170px}',
  '.pname input:hover,.pname input:focus{border-color:#ddd4cf;background:#fff}',
  '.pl{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600}',
  '.pl input{padding:8px 10px;border:1.5px solid #ddd4cf;border-radius:8px;font:700 14px Poppins,sans-serif;background:#fff}',
  '.ptoday{font-size:12px;font-weight:700;color:var(--focus)}',
  /* Events */
  '.evhead{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:14px 18px}',
  '.evtog{display:flex;align-items:center;gap:12px;background:none;border:0;padding:0;cursor:pointer;text-align:left;font-family:Poppins,sans-serif;color:#000;min-height:44px}',
  '.evtog .arr{font-size:18px;font-weight:700;color:var(--accent);width:16px}',
  ".evname{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:23px;line-height:1.05;color:var(--accent)}",
  '.evbody{padding:4px 18px 16px;border-top:1px solid var(--line)}',
  '.erow{display:grid;grid-template-columns:minmax(200px,2.2fr) minmax(110px,1fr) minmax(190px,1.6fr) minmax(120px,1fr);gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}',
  '.erow.h{border-top:0;padding:10px 0;font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}',
  '.erow input{padding:8px 10px;border:1.5px solid #ddd4cf;border-radius:8px;font:700 14px Poppins,sans-serif;background:#fff}',
  '.erow input.w{width:110px;font-weight:500}',
  '.evlink{padding-top:8px}.evlink input{max-width:520px}',
  '.obtns{display:flex;gap:4px}',
  '.obtn{min-height:34px;padding:5px 12px;border-radius:8px;font:700 12px Poppins,sans-serif;cursor:pointer;background:#fff;color:#000;border:1.5px solid #ddd4cf}',
  '.obtn.on{background:var(--c);border-color:var(--c);color:#fff}',
  '.drow{display:grid;grid-template-columns:minmax(200px,2fr) minmax(220px,3fr) minmax(90px,1fr);gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}',
  '.drow.h{border-top:0;padding:0 0 4px;font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}',
  /* Look swatches */
  '.sw{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px}',
  '.sw button{display:flex;flex-direction:column;gap:8px;align-items:stretch;padding:10px;border-radius:12px;cursor:pointer;font:700 13px Poppins,sans-serif;color:#000;background:#fff;border:1.5px solid #ddd4cf}',
  '.sw button.on{border:2px solid var(--focus);box-shadow:0 0 0 3px var(--focus-tn)}',
  '.sw button i{display:block;height:34px;border-radius:8px}',
  '.sub{margin:0 0 12px;font-size:13px}',
  '.kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}',
  '.kpi{background:var(--raised);border:1px solid var(--line);border-radius:12px;padding:12px 14px}',
  '.kpi b{display:block;font-size:26px;color:var(--accent)}',
  'table{width:100%;border-collapse:collapse}',
  'th{text-align:left;font-size:11.5px;text-transform:uppercase;letter-spacing:.06em;padding:8px 6px;border-bottom:1px solid var(--line)}',
  'td{padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:top}',
  'tr.click{cursor:pointer}tr.click:hover{background:var(--accent-tn)}',
  '.tbl{overflow-x:auto}',
  'input,textarea{width:100%;padding:9px 11px;border:1px solid var(--line);border-radius:10px;background:var(--raised);color:var(--ink);font:500 14px Poppins,sans-serif}',
  'textarea{min-height:120px}',
  'label.l{display:block;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;margin:10px 0 4px}',
  '.b{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:8px 14px;border-radius:10px;border:1px solid var(--line);background:var(--raised);color:var(--ink);font:600 13px Poppins,sans-serif;cursor:pointer;text-decoration:none}',
  '.b.go{background:var(--accent);border-color:var(--accent);color:#fff}',
  '.b.file{background:var(--good);border-color:var(--good);color:#fff}',
  '.b.bad{background:var(--bad);border-color:var(--bad);color:#fff}',
  '.b:disabled{opacity:.5}',
  '.choice{display:flex;flex-wrap:wrap;gap:6px}',
  '.choice button{min-height:36px;padding:6px 12px;border-radius:999px;border:1px solid var(--line);background:var(--raised);color:var(--ink);font:600 13px Poppins,sans-serif;cursor:pointer}',
  '.choice button.on{background:var(--focus);border-color:var(--focus);color:#fff}',
  '.row2{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}',
  '.warn{background:var(--warn-bg);border:1px solid var(--warn-line);color:var(--warn);border-radius:12px;padding:12px 14px;font-weight:600}',
  '.tag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:700;border:1px solid var(--line)}',
  '.tag.paid{background:var(--good);border-color:var(--good);color:#fff}',
  '.tag.retired{background:var(--dim);color:#fff}',
  '.muted{color:var(--dim)}',
  '.imgf{display:flex;gap:12px;align-items:center;flex-wrap:wrap}',
  '.xbtn{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;flex:0 0 auto;border-radius:9px;border:1px solid var(--line);background:#fff;color:var(--ink);cursor:pointer}',
  '.xwrap{position:fixed;inset:0;background:rgba(0,0,0,.5);display:none;align-items:center;justify-content:center;padding:20px;z-index:60}',
  '.xwrap.on{display:flex}',
  '.xpanel{width:min(1000px,100%);max-height:86vh;display:flex;flex-direction:column;gap:10px;background:#fff;border-radius:14px;padding:18px}',
  '.xhead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}',
  '.xhead b{font-size:17px}',
  '.xpanel textarea{flex:1;min-height:320px;width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:10px;font:400 12px ui-monospace,Menlo,Consolas,monospace;white-space:pre;overflow:auto}',
  '.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}',
  '.pbox{display:flex;flex-direction:column;gap:6px;padding:10px;border:1px solid var(--line);border-radius:12px}',
  '.pbox .imgf .muted{display:none}',
  '.slides{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:12px}',
  '.slide{display:flex;flex-direction:column;gap:6px;align-items:flex-start}',
  '.slide img{width:160px;height:120px;object-fit:cover;border-radius:10px;border:1px solid var(--line)}',
  '.evphotos{padding-top:14px;display:flex;flex-direction:column;gap:8px}',
  '.evpgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}',
  '.evp{display:flex;flex-direction:column;gap:6px;padding:10px;border:1px solid var(--line);border-radius:12px}',
  '.evp .imgf .muted{display:none}',
  '.imgf img{width:88px;height:88px;object-fit:cover;border-radius:10px;border:1px solid var(--line);background:var(--raised)}',
  '.drawer{position:fixed;top:0;right:0;height:100%;width:min(520px,100vw);background:var(--card);border-left:1px solid var(--line);box-shadow:-10px 0 30px rgba(0,0,0,.3);' +
    'transform:translateX(105%);transition:transform .2s;overflow-y:auto;padding:18px 20px 60px;z-index:30}',
  '.drawer.on{transform:none}',
  '.dm-web{display:block;min-height:46px;line-height:46px;margin-bottom:10px;border-radius:10px;background:#2f7fd4;color:#fff !important;text-align:center;font-weight:700;text-decoration:none;box-shadow:0 2px 0 #24619f}',
  '.toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:10px;font-weight:600;display:none;z-index:40}',
  '.toast.on{display:block}',
  '.flex{display:flex;gap:8px;flex-wrap:wrap;align-items:center}',
  'code,pre{font:12.5px ui-monospace,Menlo,monospace;background:var(--raised);border:1px solid var(--line);border-radius:8px;padding:2px 6px}',
  'pre{padding:10px;white-space:pre-wrap;word-break:break-all}',
  /* 364'S SHAPE (5.32): our own screens carry the diagonal as well — square at
     the top left and bottom right, rounded at the other two. */
  '.b,.btn2,.pill,.sw,.xbtn,.pgnow,.tabs button,.seg button,button.go{border-radius:0 18px 0 18px !important}',
  '.card,.xpanel,.pbox,.evp,.item,.slide img,.dm-web{border-radius:0 24px 0 24px !important}',
  'input,select,textarea,.imgf img,.thumb{border-radius:0 12px 0 12px !important}',
  /* 009 additions: the Sales list on Season, Sydney's Numbers row, the Downloads row */
  '.sales{display:flex;flex-direction:column;padding:6px 20px}',
  '.sline{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:10px 0;border-top:1px solid var(--line)}',
  '.sline:first-child{border-top:0}',
  '.sline>span:first-child{font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}',
  '.sval{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;justify-content:flex-end}',
  ".sval b{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:34px;line-height:1;color:var(--accent)}",
  '.sval i{font-style:normal;font-size:12px;font-weight:600}',
  '.sval small{min-width:96px;text-align:right;font-size:13px;font-weight:600;color:var(--dim)}',
  '.sline.all .sval b{font-size:44px}',
  '.nrow.syd{grid-template-columns:minmax(190px,2fr) repeat(2,minmax(100px,1fr)) minmax(140px,1.2fr) minmax(70px,.8fr) minmax(100px,1fr)}',
  '.ntbl .in.syd{min-width:780px}',
  '.dlbtns{display:flex;flex-wrap:wrap;gap:8px}',
  '.obtn{min-height:34px;padding:5px 12px;font:700 12px Poppins,sans-serif;cursor:pointer;background:#fff;color:#000;border:1.5px solid #ddd4cf}',
].join('\n');

function ndShell(tab, title, inner, script) {
  let group = '';
  ND_GROUPS.forEach((g) => g[1].forEach((x) => { if (x[0] === tab) group = g[0]; }));
  const body = String(inner || '');
  const words = EVENT.name.toUpperCase().split(' ');
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" type="image/svg+xml" href="/favicon.svg">' +
    '<title>' + esc(title) + ' · ' + esc(EVENT.name) + ' dashboard</title>' + FONTS +
    '<style>' + ndThemeVars() + ND_CSS + '</style></head><body>' +
    '<aside class="dm" id="dm" aria-label="Dashboard menu"><div class="dm-head"><span><span class="dm-word">' + words.map(esc).join('<br>') + '</span>' +
    '<span class="dm-sub">Dashboard · 2027</span></span>' +
    '<button type="button" class="dm-x" data-dm="close" aria-label="Close the menu">×</button></div>' +
    '<nav class="dm-nav">' + ND_GROUPS.map((g) => '<div class="dm-group"><div class="dm-label">' + esc(g[0]) + '</div>' +
      g[1].map((x) => '<a class="dm-item' + (x[0] === tab ? ' on' : '') + '" href="' + ndHref(x[0]) + '"' + (x[0] === tab ? ' aria-current="page"' : '') + '>' +
        esc(x[1]) + '<span>›</span></a>').join('') + '</div>').join('') + '</nav>' +
    '<div class="dm-foot"><a href="/" target="_blank" rel="noopener">Entry form ↗</a><a href="/dashboard/logout">Sign out</a></div></aside>' +
    '<button type="button" class="dm-scrim" data-dm="close" aria-label="Close the menu" tabindex="-1"></button>' +
    '<button type="button" class="dm-open" id="dm-open" data-dm="open" aria-expanded="false" aria-controls="dm"><span class="dm-lines"><i></i><i></i><i></i></span>Menu</button>' +
    '<div class="dmain"><div class="main"><div class="dhead2">' + (group ? '<span class="dgroup">' + esc(group) + '</span>' : '') +
    '<h1 class="dtitle">' + esc(title) + '</h1></div>' + body + '</div></div><div class="toast" id="toast"></div>' +
    '<script>(' + ndMenuScript.toString() + ')();(' + ndCommon.toString() + ')();' +
    (script ? '(' + script.toString() + ')(' + (script.data ? JSON.stringify(script.data).replace(/</g, '\\u003c') : '') + ');' : '') +
    '</script></body></html>';
}
function ndWith(fn, data) { const f = fn; f.data = data; return f; }

// Phone menu: open, close with × or the dimmed page, Escape closes.
function ndMenuScript() {
  var root = document.documentElement, pill = document.getElementById('dm-open');
  var shut = function (back) { if (!root.classList.contains('dmo')) return; root.classList.remove('dmo');
    if (pill) pill.setAttribute('aria-expanded', 'false'); if (back && pill) pill.focus(); };
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-dm]') : null; if (!b) return;
    if (b.getAttribute('data-dm') === 'open') { root.classList.add('dmo'); if (pill) pill.setAttribute('aria-expanded', 'true');
      var x = document.querySelector('.dm-x'); if (x) setTimeout(function () { x.focus(); }, 30); }
    else shut(true);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(true); });
}

// Shared browser helpers: $, toast, post, escH, and one-press [data-act] buttons.
function ndCommon() {
  window.$ = function (id) { return document.getElementById(id); };
  window.toast = function (m, stay) { var t = $('toast'); t.textContent = m; t.className = 'toast on';
    clearTimeout(window.__tt); if (!stay) window.__tt = setTimeout(function () { t.className = 'toast'; }, 3500); };
  window.post = function (u, b) {
    return fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b || {}) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'Could not reach the server.' }; });
  };
  window.escH = function (s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; };
  Array.prototype.forEach.call(document.querySelectorAll('[data-act]'), function (b) {
    b.onclick = function () {
      if (b.getAttribute('data-confirm') && !confirm(b.getAttribute('data-confirm'))) return;
      b.disabled = true;
      post(b.getAttribute('data-act'), JSON.parse(b.getAttribute('data-body') || '{}')).then(function (d) {
        b.disabled = false; toast(d.ok ? (d.message || 'Done.') : (d.error || 'That did not work.'), !d.ok);
        if (d.ok && !b.hasAttribute('data-stay')) setTimeout(function () { location.reload(); }, 700);
      });
    };
  });
}

function ndLogin(msg) {
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><title>Sign in</title>' +
    FONTS + '<style>' + ndThemeVars() + ND_CSS + '</style></head><body><div class="main" style="max-width:420px;padding-top:80px">' +
    '<div class="card"><h1>' + esc(EVENT.name) + '</h1><p class="sub">Dashboard sign-in</p><label class="l" for="pw">Password</label>' +
    '<input id="pw" type="password" autocomplete="current-password"><div style="margin-top:12px" class="flex"><button class="b go" id="go">Sign in</button>' +
    '<span id="err" style="color:var(--bad);font-weight:600">' + esc(msg || '') + '</span></div></div></div>' +
    '<script>(' + ndLoginScript.toString() + ')();</script></body></html>';
}
function ndLoginScript() {
  var pw = document.getElementById('pw'), btn = document.getElementById('go'), err = document.getElementById('err');
  function go() {
    btn.disabled = true; err.textContent = '';
    fetch('/dashboard/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: pw.value }) })
      .then(function (r) { return r.json(); }).then(function (d) {
        if (d.ok) location.href = '/dashboard'; else { err.textContent = d.error || 'That did not work.'; btn.disabled = false; } })
      .catch(function () { err.textContent = 'Could not reach the server.'; btn.disabled = false; });
  }
  btn.onclick = go; pw.onkeydown = function (e) { if (e.key === 'Enter') go(); }; pw.focus();
}

// The money each race has taken. A pass covers more than one race, so each
// entry's share of what its order took is split evenly across its races.
// Card orders only; before refunds.
async function ndTakenByRace(env) {
  const rows = await all(env,
    `SELECT s.race_code AS rc, e.price_cents AS pc, e.protection_cents AS prc,
            o.amount_cents AS amt, o.goods_cents AS goods,
            (SELECT COUNT(*) FROM starts s2 WHERE s2.entry_id = e.id) AS n
       FROM starts s JOIN entries e ON e.id = s.entry_id JOIN orders o ON o.payment_ref = e.payment_ref
      WHERE o.method = 'card'`);
  const out = {};
  rows.forEach((r) => {
    const goods = Number(r.goods) || 0, n = Number(r.n) || 1;
    const share = goods > 0 ? (Number(r.amt) || 0) * ((Number(r.pc) || 0) + (Number(r.prc) || 0)) / goods / n : 0;
    out[r.rc] = (out[r.rc] || 0) + share;
  });
  return out;
}

/* ================================================================ SEASON ==== */

async function ndSeason(env) {
  const counts = await all(env,
    `SELECT race_code, distance, COUNT(*) AS n FROM starts WHERE status = 'active' GROUP BY race_code, distance`);
  const count = (rc, d) => counts.filter((x) => (!rc || x.race_code === rc) && (!d || x.distance === d))
    .reduce((s, x) => s + Number(x.n), 0);
  const byRace = await ndTakenByRace(env);

  const s = await one(env,
    `SELECT COALESCE(SUM(CASE WHEN ordered_at >= ? THEN amount_cents END), 0) AS today,
            COALESCE(SUM(CASE WHEN ordered_at >= ? AND ordered_at < ? THEN amount_cents END), 0) AS yday,
            COALESCE(SUM(CASE WHEN ordered_at >= ? THEN amount_cents END), 0) AS d7,
            COALESCE(SUM(CASE WHEN ordered_at >= ? THEN amount_cents END), 0) AS d30,
            COALESCE(SUM(CASE WHEN ordered_at >= ? THEN amount_cents END), 0) AS d90,
            COALESCE(SUM(amount_cents), 0) AS allTime
       FROM orders WHERE method = 'card'`,
    [ndDayStart(0), ndDayStart(1), ndDayStart(0), ndDayStart(6), ndDayStart(29), ndDayStart(89)]);

  // How many people entered in each period: one per entry, comp included,
  // test orders not. Counted by order time, the same clock as the dollars.
  const n = await one(env,
    `SELECT COALESCE(SUM(CASE WHEN o.ordered_at >= ? THEN 1 END), 0) AS today,
            COALESCE(SUM(CASE WHEN o.ordered_at >= ? AND o.ordered_at < ? THEN 1 END), 0) AS yday,
            COALESCE(SUM(CASE WHEN o.ordered_at >= ? THEN 1 END), 0) AS d7,
            COALESCE(SUM(CASE WHEN o.ordered_at >= ? THEN 1 END), 0) AS d30,
            COALESCE(SUM(CASE WHEN o.ordered_at >= ? THEN 1 END), 0) AS d90,
            COUNT(*) AS allTime
       FROM entries e JOIN orders o ON o.payment_ref = e.payment_ref WHERE o.method <> 'test'`,
    [ndDayStart(0), ndDayStart(1), ndDayStart(0), ndDayStart(6), ndDayStart(29), ndDayStart(89)]);

  const kpi = (label, value, note) => '<div class="skpi"><small>' + esc(label) + '</small><b>' + esc(value) + '</b><span>' + esc(note) + '</span></div>';
  const line = (label, k, cls) => {
    const people = Number(n[k]) || 0;
    return '<div class="sline' + (cls ? ' ' + cls : '') + '"><span>' + esc(label) + '</span>' +
      '<span class="sval"><b>' + people.toLocaleString('en-AU') + '</b><i>' + (people === 1 ? 'person' : 'people') + '</i>' +
      '<small>' + esc(ndCents(s[k])) + '</small></span></div>';
  };

  const inner =
    '<div class="skpis">' +
    kpi('Entries', count().toLocaleString('en-AU'), 'across ' + RACES.length + ' races') +
    kpi('Taken', ndWhole(s.allTime), 'paid, before refunds') + '</div>' +
    '<div class="card sales">' +
    line('Sales today', 'today') + line('Sales yesterday', 'yday') + line('Last 7 days', 'd7') +
    line('Last 30 days', 'd30') + line('Last 90 days', 'd90') + line('All time', 'allTime', 'all') + '</div>' +
    '<div class="card stbl" style="padding:8px 18px 14px"><div class="in"><div class="srow h"><span>Race</span><span>Entries</span><span>Distances</span><span style="text-align:right">Taken</span></div>' +
    RACES.map((r) => '<div class="srow"><span style="display:flex;flex-direction:column"><b style="font-size:14px">' + esc(r.name) + '</b>' +
      '<span style="font-size:12px;font-weight:500">' + esc(r.date) + '</span></span>' +
      '<span class="n">' + count(r.code) + '</span>' +
      '<span style="font-size:12.5px;font-weight:600">' + DISTANCES.map((d) => esc(d.label) + ' ' + count(r.code, d.id)).join(' · ') + '</span>' +
      '<span style="display:flex;align-items:center;justify-content:flex-end;gap:10px">' +
      '<span style="font-weight:700;font-size:14px">' + ndWhole(byRace[r.code] || 0) + '</span>' +
      '<button type="button" class="xbtn" data-x="' + esc(r.code) + '" data-name="' + esc(r.name) + '" title="Export ' + esc(r.name) + '" aria-label="Export ' + esc(r.name) + '">' +
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M4 21h16"></path></svg></button></span></div>').join('') +
    '</div></div>' +
    '<div class="xwrap" id="xwrap"><div class="xpanel"><div class="xhead"><div><b id="xname">Export</b>' +
    '<div class="sub" id="xcount">Getting the records\u2026</div></div>' +
    '<div style="display:flex;gap:8px"><button type="button" class="b go" id="xcopy">Copy everything</button>' +
    '<button type="button" class="b" id="xclose">Close</button></div></div>' +
    '<textarea id="xbox" readonly spellcheck="false"></textarea>' +
    '<div class="sub">Every entry in this race, by race number. Tap Copy everything, then paste into a spreadsheet: it lands one entry per row, headings and all.</div>' +
    '</div></div>';
  return ndShell('season', 'Season', inner, ndSeasonScript);
}

function ndSeasonScript() {
  var TAB = String.fromCharCode(9), NL = String.fromCharCode(10);
  var open = function (code, name) {
    $('xname').textContent = name;
    $('xcount').textContent = 'Getting the records\u2026';
    $('xbox').value = '';
    $('xwrap').classList.add('on');
    post('/dashboard/api/export-rows', { race: code }).then(function (d) {
      if (!d.ok) { $('xcount').textContent = d.error || 'That did not work.'; return; }
      var cell = function (v) { return String(v == null ? '' : v).replace(/[\t\r\n]+/g, ' '); };
      $('xbox').value = [d.columns.join(TAB)].concat(d.rows.map(function (r) { return r.map(cell).join(TAB); })).join(NL);
      $('xcount').textContent = d.rows.length + (d.rows.length === 1 ? ' entry' : ' entries') + ' \u00b7 ' + d.columns.length + ' columns';
    });
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-x]'), function (b) {
    b.onclick = function () { open(b.getAttribute('data-x'), b.getAttribute('data-name')); };
  });
  $('xclose').onclick = function () { $('xwrap').classList.remove('on'); };
  $('xwrap').onclick = function (e) { if (e.target === $('xwrap')) $('xwrap').classList.remove('on'); };
  $('xcopy').onclick = function () {
    var box = $('xbox');
    box.focus(); box.select();
    var done = function () { $('xcopy').textContent = 'Copied'; setTimeout(function () { $('xcopy').textContent = 'Copy everything'; }, 2000); };
    if (navigator.clipboard) { navigator.clipboard.writeText(box.value).then(done, function () { document.execCommand('copy'); done(); }); return; }
    document.execCommand('copy'); done();
  };
}

/* =============================================================== ENTRIES ==== */

/*
 * One row per entrant (one entry row), their races as buttons. Tap a race and
 * it opens underneath: their details (shared by every race on the entry), that
 * race's distance, wave and race number, and Withdraw.
 */
async function ndEntries(env) {
  const rows = await all(env,
    `SELECT s.id AS sid, s.race_code, s.bib, s.distance AS sdist, s.wave, s.status,
            e.id AS eid, e.fname, e.lname, e.gender, e.age_group, e.email, e.notes, e.pass, e.protection,
            e.price_cents, e.protection_cents, e.payment_ref, o.order_label, o.method
       FROM starts s JOIN entries e ON e.id = s.entry_id LEFT JOIN orders o ON o.payment_ref = e.payment_ref
      ORDER BY e.id DESC, s.race_code LIMIT 8000`);
  const people = [], byId = {};
  rows.forEach((x) => {
    if (!byId[x.eid]) {
      byId[x.eid] = {
        eid: x.eid, first: x.fname || '', last: x.lname || '', email: x.email || '', gender: x.gender || '',
        age: x.age_group || '', notes: x.notes || '', order: x.order_label || x.payment_ref || '',
        method: x.method || '', pass: passLabel(x.pass),
        prot: ((DEFAULT_PRICING.protection[x.protection] || {}).label) || x.protection || '',
        paid: ndCents((Number(x.price_cents) || 0) + (Number(x.protection_cents) || 0)), s: [],
      };
      people.push(byId[x.eid]);
    }
    const r = raceFor(x.race_code) || {};
    byId[x.eid].s.push({ sid: x.sid, race: x.race_code, raceName: r.name || x.race_code, dist: x.sdist,
      wave: x.wave || '', bib: x.bib == null ? '' : x.bib, status: x.status });
  });
  const active = rows.filter((x) => x.status === 'active').length;
  const taken = await one(env, `SELECT COALESCE(SUM(amount_cents), 0) AS c FROM orders WHERE method = 'card'`);
  const kpi = (label, value) => '<div class="skpi sm"><small>' + esc(label) + '</small><b>' + esc(String(value)) + '</b></div>';
  const distLabel = (id) => (distFor(id) || {}).label || id;
  const personRow = (p, i) => {
    const hay = [p.first, p.last, p.email, p.order, p.age].concat(p.s.map((s) => s.raceName + ' ' + distLabel(s.dist) + ' ' + s.bib)).join(' ').toLowerCase();
    return '<div class="person" data-i="' + i + '" data-hay="' + esc(hay) + '" data-race="' + esc(p.s.map((s) => s.race).join(' ')) + '">' +
      '<div class="pgrid"><span style="display:flex;flex-direction:column"><b style="font-size:14.5px">' + esc(p.first + ' ' + p.last) + '</b>' +
      '<span style="font-size:12px;font-weight:500">' + esc([p.age, p.order].filter(Boolean).join(' · ')) + '</span></span>' +
      '<span style="font-size:13px;font-weight:500;overflow:hidden;text-overflow:ellipsis">' + esc(p.email) + '</span>' +
      '<span class="pills">' + p.s.map((s) => '<button type="button" class="chip' + (s.status === 'active' ? '' : ' moved') + '" data-sid="' + s.sid + '">' +
        esc(s.raceName + ' · ' + distLabel(s.dist) + (s.bib !== '' ? ' · #' + s.bib : '') + (s.status === 'active' ? '' : ' · withdrawn')) + '</button>').join('') +
      '</span></div><div class="slot"></div></div>';
  };
  const dl = (what, label) => '<button type="button" class="b line" data-list="' + what + '" data-name="' + esc(label) + '">' + esc(label) + '</button>';
  const inner =
    '<div class="skpis">' + kpi('Entries', active) + kpi('Taken', ndWhole(taken && taken.c)) + '</div>' +
    '<div class="card" style="padding:16px;display:flex;flex-direction:column;gap:12px">' +
    '<div class="esearch"><input type="search" id="q" aria-label="Search entries" placeholder="Name, email, race number, order">' +
    '<span id="shown" style="font-size:13px;font-weight:700"></span>' +
    '<button type="button" class="b line" id="dl" data-list="startlist" data-name="Start list">Download</button></div>' +
    '<div class="pills" id="rf"><button type="button" class="pill on" data-race="">All races</button>' +
    RACES.map((r) => '<button type="button" class="pill" data-race="' + esc(r.code) + '">' + esc(r.name) + '</button>').join('') + '</div></div>' +
    '<div class="card etbl" style="padding:0;overflow:hidden"><div class="in"><div class="pgrid h"><span>Entrant</span><span>Email</span><span>Races — click one to open it</span></div>' +
    people.map(personRow).join('') +
    '<div id="none" style="padding:30px 18px;font-size:14px;font-weight:600;display:' + (people.length ? 'none' : 'block') + '">' +
    (people.length ? 'Nobody matches that.' : 'No entries yet.') + '</div></div></div>' +
    '<div class="card" style="display:flex;flex-direction:column;gap:10px"><h2 style="margin:0">Downloads</h2>' +
    '<div style="font-size:13px;font-weight:500">Each one opens ready to copy. Tap Copy everything, then paste straight into Excel.</div>' +
    '<div class="dlbtns">' + dl('waves', 'Wave counts') + dl('mailchimp', 'Mailchimp list') + dl('orders', 'Orders') + dl('everything', 'Everything') + '</div></div>' +
    '<div class="xwrap" id="xwrap"><div class="xpanel"><div class="xhead"><div><b id="xname">Download</b>' +
    '<div class="sub" id="xcount">Getting the records\u2026</div></div>' +
    '<div style="display:flex;gap:8px"><button type="button" class="b go" id="xcopy">Copy everything</button>' +
    '<button type="button" class="b" id="xclose">Close</button></div></div>' +
    '<textarea id="xbox" readonly spellcheck="false"></textarea>' +
    '<div class="sub">Tap Copy everything, then paste into Excel: it lands one row per line, headings and all.</div>' +
    '</div></div>';
  return ndShell('entries', 'Entries', inner, ndWith(ndEntriesScript, {
    people,
    dists: DISTANCES.map((d) => ({ id: d.id, label: d.label })),
    waves: (() => { const o = {}; DISTANCES.forEach((d) => { o[d.id] = waveList(d.id); }); return o; })(),
    genders: GENDERS, ages: AGE_GROUPS,
    races: RACES.map((r) => ({ code: r.code, name: r.name, iso: r.iso })), today: sydneyToday(),
  }));
}

function ndEntriesScript(D) {
  (function () {
    var TAB = String.fromCharCode(9), NL = String.fromCharCode(10);
    var cell = function (v) { return String(v == null ? '' : v).replace(/[\t\r\n]+/g, ' '); };
    Array.prototype.forEach.call(document.querySelectorAll('[data-list]'), function (b) {
      b.onclick = function () {
        var race = b.getAttribute('data-race') || '';
        var label = b.getAttribute('data-name') + (race ? ' \u00b7 ' + ((D.races.filter(function (r) { return r.code === race; })[0] || {}).name || race) : '');
        $('xname').textContent = label; $('xcount').textContent = 'Getting the records\u2026'; $('xbox').value = '';
        $('xwrap').classList.add('on');
        post('/dashboard/api/list-rows', { what: b.getAttribute('data-list'), race: race }).then(function (d) {
          if (!d.ok) { $('xcount').textContent = d.error || 'That did not work.'; return; }
          $('xbox').value = [d.columns.map(cell).join(TAB)].concat(d.rows.map(function (r) { return r.map(cell).join(TAB); })).join(NL);
          $('xcount').textContent = d.rows.length + (d.rows.length === 1 ? ' row' : ' rows') + ' \u00b7 ' + d.columns.length + ' columns';
        });
      };
    });
    $('xclose').onclick = function () { $('xwrap').classList.remove('on'); };
    $('xwrap').onclick = function (e) { if (e.target === $('xwrap')) $('xwrap').classList.remove('on'); };
    $('xcopy').onclick = function () {
      var box = $('xbox'); box.focus(); box.select();
      var done = function () { $('xcopy').textContent = 'Copied'; setTimeout(function () { $('xcopy').textContent = 'Copy everything'; }, 2000); };
      if (navigator.clipboard) { navigator.clipboard.writeText(box.value).then(done, function () { document.execCommand('copy'); done(); }); return; }
      document.execCommand('copy'); done();
    };
  })();
  var q = $('q'), shown = $('shown'), racePick = '', openId = null;
  var all = document.querySelectorAll('.person');
  function filter() {
    var t = q.value.trim().toLowerCase(), n = 0;
    Array.prototype.forEach.call(all, function (p) {
      var ok = (!t || p.getAttribute('data-hay').indexOf(t) !== -1) && (!racePick || (' ' + p.getAttribute('data-race') + ' ').indexOf(' ' + racePick + ' ') !== -1);
      p.style.display = ok ? '' : 'none'; if (ok) n++;
    });
    shown.textContent = n + (n === 1 ? ' entrant' : ' entrants');
    if (all.length) $('none').style.display = n ? 'none' : 'block';
    $('dl').setAttribute('data-race', racePick);
  }
  q.oninput = filter;
  Array.prototype.forEach.call(document.querySelectorAll('#rf .pill'), function (b) {
    b.onclick = function () {
      Array.prototype.forEach.call(document.querySelectorAll('#rf .pill'), function (x) { x.classList.toggle('on', x === b); });
      racePick = b.getAttribute('data-race'); filter();
    };
  });
  filter();

  function closeAll() {
    Array.prototype.forEach.call(document.querySelectorAll('.slot'), function (s) { s.innerHTML = ''; });
    Array.prototype.forEach.call(document.querySelectorAll('.chip.on'), function (c) { c.classList.remove('on'); });
    openId = null;
  }
  Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (c) {
    c.onclick = function () {
      var id = Number(c.getAttribute('data-sid'));
      if (openId === id) { closeAll(); return; }
      closeAll(); openId = id; c.classList.add('on');
      var box = c.closest('.person'), p = D.people[Number(box.getAttribute('data-i'))];
      var s = p.s.filter(function (x) { return x.sid === id; })[0];
      draw(box.querySelector('.slot'), p, s);
    };
  });

  function inp(k, label, v) { return '<label><span>' + label + '</span><input name="' + k + '" value="' + escH(v) + '"></label>'; }
  function ro(label, v) { return '<label><span>' + label + '</span><div class="ro">' + escH(v || '—') + '</div></label>'; }
  function pills(id, list, on) {
    return '<div class="pills" id="' + id + '">' + list.map(function (o) {
      return '<button type="button" class="pill' + (String(o[0]) === String(on) ? ' on' : '') + '" data-v="' + escH(o[0]) + '">' + escH(o[1]) + '</button>'; }).join('') + '</div>';
  }
  function draw(slot, p, s) {
    var live = s.status === 'active';
    var dist = s.dist, wave = s.wave, gender = p.gender, age = p.age;
    var distName = function (id) { var d = D.dists.filter(function (x) { return x.id === id; })[0]; return d ? d.label : id; };
    var h = '<div class="epanel">' +
      '<div class="flex" style="justify-content:space-between;align-items:baseline"><span style="font-family:\'Bebas Neue\',Impact,sans-serif;font-size:26px;line-height:1;color:var(--accent)">' +
      escH(s.raceName + ' · ' + distName(s.dist)) + '</span><span class="stat' + (live ? '' : ' grey') + '">' +
      escH(live ? 'Entered' + (p.method === 'card' ? '' : ' · ' + p.method) : 'Withdrawn') + '</span></div>' +
      '<div class="fgrid" data-p>' + inp('fname', 'First name', p.first) + inp('lname', 'Last name', p.last) +
      inp('email', 'Email', p.email) + inp('notes', 'Notes', p.notes) + '</div>' +
      '<div class="fgrid"><label><span>Gender</span>' + pills('gd', D.genders.map(function (g) { return [g, g]; }), gender) + '</label>' +
      '<label><span>Age group</span>' + pills('ag', D.ages.map(function (a) { return [a, a]; }), age) + '</label></div>' +
      '<div class="fgrid" style="padding-top:12px;border-top:1px solid var(--line)">' +
      '<label><span>Distance</span>' + pills('ds', D.dists.map(function (d) { return [d.id, d.label]; }), dist) + '</label>' +
      '<label><span>Wave</span><div id="wvbox"></div></label>' +
      '<label><span>Race number</span><input id="bib" value="' + escH(s.bib) + '"></label>' +
      ro('Entry', p.pass) + ro('Entry protection', p.prot) + ro('Paid', p.paid) + ro('Order', p.order) + '</div>' +
      '<div style="font-size:12.5px;font-weight:500">Name, email, gender, age group and notes are shared by every race on this entry. Distance, wave and race number belong to this race only.</div>' +
      '<div class="flex"><button type="button" class="b save" id="sv">Save changes</button>' +
      (live ? D.races.filter(function (r) {
        return r.code !== s.race && r.iso > D.today && !p.s.some(function (x) { return x.race === r.code; });
      }).map(function (r) {
        return '<button type="button" class="b acc" data-move="' + escH(r.code) + '" data-mname="' + escH(r.name) + '">Move to ' + escH(r.name) + '</button>';
      }).join('') : '') +
      (live ? '<button type="button" class="b acc" id="wd">Withdraw from ' + escH(s.raceName) + '</button>' : '') +
      '<button type="button" class="b plain" id="cl">Close</button></div></div>';
    slot.innerHTML = h;
    // 017: the runner's photos and result, under their details.
    if (s.bib !== '' && s.bib != null) {
      var phBox = document.createElement('div');
      phBox.style.cssText = 'margin-top:14px;padding-top:12px;border-top:1px solid var(--line)';
      phBox.innerHTML = '<div style="font-size:12.5px;font-weight:600;color:var(--dim)">Loading photos…</div>';
      slot.querySelector('.epanel').appendChild(phBox);
      fetch('/api/runner/' + encodeURIComponent(s.bib), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.ok) { phBox.innerHTML = ''; return; }
        var res = j.status === 'FIN' ? (j.time + ' · ' + j.place + ' of ' + j.of + ' overall · ' + j.gender + ' ' + j.gPlace) : (j.status === 'DNF' ? 'Did not finish' : 'No result yet');
        var head = '<div class="flex" style="justify-content:space-between;align-items:baseline"><span style="font-family:\'Bebas Neue\',Impact,sans-serif;font-size:22px;letter-spacing:1px;color:var(--accent)">Photos (' + j.photos.length + ')</span>' +
          '<span style="font-size:13px;font-weight:600">' + escH(res) + ' · <a href="/results/' + j.bib + '" target="_blank" rel="noopener" style="color:var(--accent)">Their page ↗</a></span></div>';
        var grid = j.photos.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;margin-top:8px">' + j.photos.map(function (ph) {
          return '<a href="' + ph.src + '" target="_blank" rel="noopener" style="display:block;aspect-ratio:1;background:#ddd url(' + ph.src + ') center/cover;border-radius:3px"></a>'; }).join('') + '</div>'
          : '<div style="font-size:13px;margin-top:6px">No photos for this runner.</div>';
        phBox.innerHTML = head + grid;
      }).catch(function () { phBox.innerHTML = ''; });
    }
    var pick = function (boxId, set) {
      Array.prototype.forEach.call(slot.querySelectorAll('#' + boxId + ' .pill'), function (b) {
        b.onclick = function () {
          Array.prototype.forEach.call(slot.querySelectorAll('#' + boxId + ' .pill'), function (x) { x.classList.toggle('on', x === b); });
          set(b.getAttribute('data-v'));
        };
      });
    };
    var drawWaves = function () {
      var list = D.waves[dist] || [];
      if (list.indexOf(wave) === -1) wave = list.length === 1 ? list[0] : '';
      slot.querySelector('#wvbox').innerHTML = list.length ? pills('wv', list.map(function (w) { return [w, w]; }), wave) : '<div class="ro">—</div>';
      pick('wv', function (v) { wave = v; });
    };
    drawWaves();
    pick('gd', function (v) { gender = v; });
    pick('ag', function (v) { age = v; });
    pick('ds', function (v) { dist = v; drawWaves(); });
    slot.querySelector('#cl').onclick = closeAll;
    Array.prototype.forEach.call(slot.querySelectorAll('[data-move]'), function (b) {
      b.onclick = function () {
        var to = b.getAttribute('data-move'), name = b.getAttribute('data-mname');
        if (!confirm('Move ' + p.first + ' ' + p.last + ' from ' + s.raceName + ' to ' + name + '? They keep their distance and wave and get a new race number in ' +
          name + '. Race number ' + (s.bib === '' ? '(none)' : s.bib) + ' in ' + s.raceName + ' is not reused. No money changes hands.')) return;
        b.disabled = true;
        post('/dashboard/api/move-race', { sid: s.sid, to: to }).then(function (d) {
          b.disabled = false; toast(d.ok ? d.message : d.error, !d.ok); if (d.ok) setTimeout(function () { location.reload(); }, 1200); });
      };
    });
    if (slot.querySelector('#wd')) slot.querySelector('#wd').onclick = function () {
      if (!confirm('Withdraw ' + p.first + ' ' + p.last + ' from ' + s.raceName + '? Their other races stay as they are. No money is refunded here.')) return;
      post('/dashboard/api/withdraw', { sid: s.sid }).then(function (d) {
        toast(d.ok ? d.message : d.error, !d.ok); if (d.ok) setTimeout(function () { location.reload(); }, 900); });
    };
    slot.querySelector('#sv').onclick = function () {
      var btn = this, body = { sid: s.sid, gender: gender, age_group: age, distance: dist, wave: wave, bib: slot.querySelector('#bib').value };
      Array.prototype.forEach.call(slot.querySelectorAll('[data-p] input'), function (i) { body[i.name] = i.value; });
      if ((D.waves[dist] || []).length && !wave) { toast('Choose a wave.', true); return; }
      btn.disabled = true;
      post('/dashboard/api/entry-save', body).then(function (d) {
        btn.disabled = false; toast(d.ok ? 'Saved.' : (d.error || 'That did not save.'), !d.ok);
        if (d.ok) setTimeout(function () { location.reload(); }, 700);
      });
    };
  }
}

// Move one race start to the other race. Distance and wave stay; the race
// number is the next free one in the new race; the old number is not reused,
// because nextBib only ever counts up from the highest number given.
async function ndMoveRace(env, b) {
  const sid = Number(b.sid) || -1;
  const row = await one(env, `SELECT * FROM v_rows WHERE start_id = ?`, [sid]);
  if (!row) return { ok: false, error: 'Could not find that entry.' };
  if (row.status !== 'active') return { ok: false, error: 'That entry is withdrawn, so it cannot be moved.' };
  const to = clean(b.to, 4).toUpperCase();
  const race = raceFor(to);
  if (!race) return { ok: false, error: 'No such race.' };
  if (to === row.race_code) return { ok: false, error: 'They are already in ' + race.name + '.' };
  if (race.iso <= sydneyToday()) return { ok: false, error: race.name + ' has already been run.' };
  const there = await one(env, `SELECT id FROM starts WHERE entry_id = ? AND race_code = ?`, [row.entry_id, to]);
  if (there) return { ok: false, error: row.fname + ' ' + row.lname + ' is already in ' + race.name + ' on this entry.' };
  let bib = null;
  for (let attempt = 0; attempt < 5 && bib == null; attempt++) {
    const next = await nextBib(env, to);
    try {
      await runSql(env, `UPDATE starts SET race_code = ?, bib = ?, updated_at = ? WHERE id = ?`, [to, next, nowTs(), sid]);
      bib = next;
    } catch (err) {
      if (String(err).indexOf('UNIQUE') === -1) throw err;
    }
  }
  if (bib == null) return { ok: false, error: 'Could not give a race number in ' + race.name + '. Try again.' };
  if (row.bib != null) await runSql(env,
    `UPDATE race_config SET bib_high = MAX(COALESCE(bib_high, 0), ?) WHERE race_code = ?`, [row.bib, row.race_code]);
  const from = raceFor(row.race_code) || { name: row.race_code };
  await logChange(env, OPERATOR_LABEL, row, 'race', from.name + (row.bib != null ? ' #' + row.bib : ''), race.name + ' #' + bib, 'dashboard move');
  return { ok: true, message: row.fname + ' ' + row.lname + ' is now in ' + race.name + ' with race number ' + bib + '.' };
}

async function ndEntrySave(env, b) {
  const sid = Number(b.sid) || -1;
  const row = await one(env, `SELECT * FROM v_rows WHERE start_id = ?`, [sid]);
  if (!row) return { ok: false, error: 'Could not find that entry.' };
  const fname = cleanName(b.fname), lname = cleanName(b.lname);
  if (!fname || !lname) return { ok: false, error: 'A first and last name are needed.' };
  const gender = clean(b.gender, 10);
  if (gender && GENDERS.indexOf(gender) === -1) return { ok: false, error: 'Choose a gender.' };
  const age = clean(b.age_group, 10);
  if (age && AGE_GROUPS.indexOf(age) === -1) return { ok: false, error: 'Choose an age group.' };
  const dist = clean(b.distance, 4);
  if (!distFor(dist)) return { ok: false, error: 'Choose a distance.' };
  const wave = clean(b.wave, 10);
  const waves = waveList(dist);
  if (waves.length && waves.indexOf(wave) === -1) return { ok: false, error: 'Choose a wave in the ' + distFor(dist).label + '.' };
  const bib = clean(b.bib, 12);
  if (bib && !/^[0-9]+$/.test(bib)) return { ok: false, error: 'A race number is a whole number.' };
  return await dashEdit(env, { ref: String(sid), updates: {
    FNAME: fname, LNAME: lname, EMAIL: clean(b.email, 120).toLowerCase(), NOTES: clean(b.notes, 200),
    GENDER: gender, AGEGROUP: age, RACE_ID: dist, WAVE: wave, BIB: bib,
  } });
}

// The spreadsheet downloads: the same lists the old dashboard gave, as files.
// The rows behind each Entries list, for the copy box (and the old file route).
async function ndListData(env, what, race) {
  let header = [], rows = [], name = 'run21syd';
  if (what === 'startlist' || what === 'orders') {
    const u = new URL('https://x/?include_test=1&view=' + (what === 'orders' ? 'orders' : 'startlist') + (race ? '&race=' + race : ''));
    const out = await exportRows(env, u);
    header = out.header; rows = out.rows; name = out.name;
  } else if (what === 'waves') {
    const w = await dashWaves(env, '');
    header = ['DISTANCE', 'WAVE', 'TARGET', 'ENTRIES'];
    w.distances.forEach((d) => d.waves.forEach((x) => rows.push([d.distance, x.wave, x.target || '', x.count])));
    name = 'run21syd-wave-counts';
  } else if (what === 'mailchimp') {
    const m = await dashMailchimp(env);
    header = ['EMAIL', 'FIRST NAME', 'LAST NAME', 'DISTANCE', 'PASS'];
    rows = m.list.map((r) => [r.email, r.fname, r.lname, r.distance, r.pass]);
    name = 'run21syd-mailchimp';
  } else if (what === 'everything') {
    const ex = await dashExport(env);
    const lines = String(ex.tsv || '').split('\n').map((l) => l.split('\t'));
    header = lines.shift() || []; rows = lines;
    name = 'run21syd-everything';
  } else {
    return null;
  }
  return { header, rows, name };
}

async function ndDownload(env, url) {
  const d = await ndListData(env, clean(url.searchParams.get('what'), 20), clean(url.searchParams.get('race'), 4).toUpperCase());
  if (!d) return new Response('Unknown download.', { status: 404 });
  const header = d.header, rows = d.rows, name = d.name, stamp = sydneyToday();
  return new Response(toCsv(header, rows), { headers: {
    'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store',
    'content-disposition': 'attachment; filename="' + name + '-' + stamp + '.csv"' } });
}

/* =============================================================== NUMBERS ==== */

async function ndNumbers(env) {
  const rows = [];
  for (const r of RACES) {
    const cfg = await one(env, `SELECT * FROM race_config WHERE race_code = ?`, [r.code]);
    const s = await one(env,
      `SELECT COUNT(*) AS active, COUNT(bib) AS bibbed, MAX(bib) AS top FROM starts WHERE race_code = ? AND status = 'active'`, [r.code]);
    rows.push({ r, cfg, s, next: cfg ? await nextBib(env, r.code) : null });
  }
  const row = (x) => {
    const c = x.cfg || {}, waiting = Number(x.s.active || 0) - Number(x.s.bibbed || 0);
    return '<div class="nrow syd" data-race="' + esc(x.r.code) + '"><span style="display:flex;flex-direction:column"><b style="font-size:13.5px">' + esc(x.r.name) + '</b>' +
      '<span style="font-size:12px;font-weight:500">' + esc(x.r.date) + '</span></span>' +
      '<input aria-label="First number" name="bib_start" type="number" min="1" value="' + esc(c.bib_start == null ? '' : c.bib_start) + '">' +
      '<input aria-label="Second run from" name="bib_offset" type="number" min="1" value="' + esc(c.bib_offset == null ? '' : c.bib_offset) + '">' +
      '<span class="obtns"><button type="button" class="obtn' + (Number(c.bib_run) === 2 ? '' : ' on') + '" style="--c:var(--focus)" data-act="/dashboard/api/bib-run" data-body=\'' +
        esc(JSON.stringify({ race: x.r.code, run: 1 })) + '\'>Run 1</button>' +
      '<button type="button" class="obtn' + (Number(c.bib_run) === 2 ? ' on' : '') + '" style="--c:var(--focus)" data-act="/dashboard/api/bib-run" data-body=\'' +
        esc(JSON.stringify({ race: x.r.code, run: 2 })) + '\' data-confirm="Switch ' + esc(x.r.name) + ' to its second run? New entries start from the second-run number. Numbers already given do not move.">Run 2</button></span>' +
      '<span class="nnext">' + (x.next == null ? '—' : x.next) + '</span>' +
      '<span style="font-size:13px;font-weight:600">' + Number(x.s.bibbed || 0) + ' given' +
      (waiting > 0 ? '<br><span style="color:var(--bad)">' + waiting + ' waiting</span>' : '') + '</span></div>';
  };
  const tools = (x) => '<div class="lrow"><b>' + esc(x.r.name) + '</b><span class="flex">' +
    '<button type="button" class="b" data-act="/dashboard/api/bib-renumber" data-body=\'' + esc(JSON.stringify({ race: x.r.code })) + '\' data-confirm="Renumber every entry in ' +
      esc(x.r.name) + ' in the order they entered, from the current starting number? Every race number in this race can change.">Renumber in entry order</button>' +
    '<button type="button" class="b bad" data-act="/dashboard/api/bib-clear" data-body=\'' + esc(JSON.stringify({ race: x.r.code })) + '\' data-confirm="Clear EVERY race number in ' +
      esc(x.r.name) + '? Nobody in this race will have a number until you renumber.">Clear all numbers</button></span></div>';
  const inner = '<div class="card" style="display:flex;flex-direction:column;gap:12px"><span style="display:flex;flex-direction:column;gap:4px">' +
    '<h2 style="margin:0">Race numbers</h2><span style="font-size:13px;font-weight:500">Each race has its own numbers, given the moment an entry is paid, in order, ' +
    'whatever the distance. A Two Series Pass gets a number in each race. Switching a race to its second run sends new entries to the second-run number; numbers already given never move.</span></span>' +
    '<div class="ntbl"><div class="in syd"><div class="nrow syd h"><span>Race</span><span>First number</span><span>Second run from</span><span>Run</span><span>Next</span><span>Given</span></div>' +
    rows.map(row).join('') + '</div></div></div>' +
    '<div class="card" style="display:flex;flex-direction:column;gap:4px"><h2 style="margin:0">Renumbering</h2>' +
    '<span style="font-size:13px;font-weight:500">For the race office only, and not once numbers are printed.</span>' + rows.map(tools).join('') + '</div>';
  return ndShell('numbers', 'Numbers', inner, ndNumbersScript);
}

function ndNumbersScript() {
  Array.prototype.forEach.call(document.querySelectorAll('.nrow[data-race] input'), function (inp) {
    var was = inp.value;
    inp.onchange = function () {
      var row = inp.closest('.nrow');
      post('/dashboard/api/bib-config', { race: row.getAttribute('data-race'), bib_start: row.querySelector('[name=bib_start]').value,
        bib_offset: row.querySelector('[name=bib_offset]').value }).then(function (d) {
        toast(d.ok ? (d.message || 'Saved.') : (d.error || 'That did not save.'), !d.ok);
        if (d.ok) setTimeout(function () { location.reload(); }, 700); else inp.value = was;
      });
    };
  });
}

async function ndBibConfig(env, b) {
  const code = clean(b.race, 4).toUpperCase();
  if (!raceFor(code)) return { ok: false, error: 'No such race.' };
  const start = Math.floor(Number(b.bib_start)), offset = Math.floor(Number(b.bib_offset));
  if (!(start >= 1) || !(offset >= 1)) return { ok: false, error: 'Numbers are whole numbers, 1 or more.' };
  if (offset <= start) return { ok: false, error: 'The second run has to start above the first number.' };
  await runSql(env, `UPDATE race_config SET bib_start = ?, bib_offset = ? WHERE race_code = ?`, [start, offset, code]);
  await logChange(env, OPERATOR_LABEL, null, 'bib', '', code + ' first ' + start + ', second run ' + offset, 'dashboard');
  return { ok: true, message: 'Saved.' };
}

/* =============================================================== PRICING ==== */

async function ndPricing(env) {
  const p = await getPricing(env);
  const band = bandNow(p);
  const cell = (d, k, which) => '<label class="pl"><b>$</b><input aria-label="Price" name="p_' + d + '_' + k + '_' + which +
    '" type="number" min="0" step="0.01" value="' + esc(String(p.entries[d][k][which])) + '" style="width:90px;text-align:right"></label>';
  const prow = (d, k, which, label, until) => '<div class="prow' + (band === which ? ' now' : '') + '"><span class="pname"><i></i><b style="padding:6px 8px">' +
    esc(label) + '</b></span>' + cell(d, k, which) + '<span class="pl">' + esc(until) + '</span><span class="ptoday">' + (band === which ? 'Today' : '') + '</span></div>';
  const ebDate = new Date(p.earlyBirdUntil + 'T12:00:00Z');
  const ebText = isNaN(ebDate) ? '' : 'until ' + ebDate.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const inner =
    '<div class="card" style="display:flex;flex-direction:column;gap:12px" id="pricing">' +
    '<div style="font-size:13px;font-weight:500">The early bird price holds until the end of the date below, Sydney time, then the standard price runs to race day. ' +
    'The price someone sees today is marked green. Every change saves as you make it.</div>' +
    '<div class="fgrid"><label><span>Early bird until</span><input name="earlyBirdUntil" type="date" value="' + esc(p.earlyBirdUntil) + '"></label></div></div>' +
    DISTANCES.map((d) => '<div class="card" style="display:flex;flex-direction:column;gap:10px"><span class="evname" style="font-size:24px">' + esc(d.label) + '</span>' +
      PASSES.map((k) => '<div class="ptype"><div class="plabel">' + esc(k.label) + '</div>' +
        prow(d.id, k.code, 'early', 'Early bird', ebText) + prow(d.id, k.code, 'std', 'Standard', 'to race day') + '</div>').join('') + '</div>').join('') +
    '<div class="card" style="display:flex;flex-direction:column;gap:10px"><span class="evname" style="font-size:24px">Entry protection</span>' +
    '<div style="font-size:13px;font-weight:500">Added to each entry that chooses it. The standard entry is always $0.</div>' +
    ['flexible', 'refundable'].map((k) => '<div class="prow"><span class="pname"><i></i><b style="padding:6px 8px">' + esc(p.protection[k].label) + '</b></span>' +
      '<label class="pl"><b>$</b><input aria-label="Price" name="prot_' + k + '" type="number" min="0" step="0.01" value="' + esc(String(p.protection[k].price)) +
      '" style="width:90px;text-align:right"></label></div>').join('') + '</div>';
  return ndShell('pricing', 'Pricing', inner, ndPricingScript);
}

function ndPricingScript() {
  var inputs = document.querySelectorAll('.main input');
  var before = {};
  Array.prototype.forEach.call(inputs, function (i) { before[i.name] = i.value; });
  Array.prototype.forEach.call(inputs, function (inp) {
    inp.onchange = function () {
      var body = {};
      Array.prototype.forEach.call(inputs, function (i) { body[i.name] = i.value; });
      post('/dashboard/api/pricing', body).then(function (d) {
        toast(d.ok ? (d.message || 'Saved.') : (d.error || 'That did not save.'), !d.ok);
        if (d.ok) setTimeout(function () { location.reload(); }, 700);
        else Array.prototype.forEach.call(inputs, function (i) { i.value = before[i.name]; });
      });
    };
  });
}

async function ndPricingSave(env, b) {
  if (!env.KV) return { ok: false, error: 'The KV binding is missing on the Worker.' };
  const p = await getPricing(env);
  const date = clean(b.earlyBirdUntil, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: 'The early bird date must be a date.' };
  for (const d of DISTANCE_IDS) {
    for (const k of PASS_CODES) {
      for (const which of ['early', 'std']) {
        const v = Number(b['p_' + d + '_' + k + '_' + which]);
        if (!isFinite(v) || v <= 0) return { ok: false, error: 'Every entry price must be more than $0.' };
        p.entries[d][k][which] = money(v);
      }
    }
  }
  for (const k of ['flexible', 'refundable']) {
    const v = Number(b['prot_' + k]);
    if (!isFinite(v) || v < 0) return { ok: false, error: 'Entry protection prices are $0 or more.' };
    p.protection[k].price = money(v);
  }
  p.earlyBirdUntil = date;
  p.surchargePct = 0;   // no card fee
  await env.KV.put('pricing', JSON.stringify(p));
  await logChange(env, OPERATOR_LABEL, null, 'pricing-set', '', '', JSON.stringify(p));
  return { ok: true, message: 'Saved. The entry form uses it straight away.' };
}

/* ============================================================= DISCOUNTS ==== */

async function ndDiscounts(env) {
  const codes = await all(env, `SELECT * FROM promo_codes ORDER BY active DESC, code`);
  const usesRows = await all(env,
    `SELECT UPPER(promo_code) AS c, COUNT(*) AS n FROM orders WHERE promo_code IS NOT NULL AND promo_code <> '' AND method <> 'test' GROUP BY UPPER(promo_code)`);
  const uses = {}; usesRows.forEach((u) => { uses[u.c] = Number(u.n); });
  const now = nowTs();
  const list = codes.map((c) => {
    const used = uses[String(c.code).toUpperCase()] || 0;
    const off = c.type === 'fixed' ? ndCents(c.value) + ' off' : Number(c.value) + '% off';
    const expired = c.expires_at && c.expires_at < now;
    const full = c.max_uses != null && used >= Number(c.max_uses);
    const data = { code: c.code, type: c.type === 'fixed' ? 'fixed' : 'percentage',
      value: c.type === 'fixed' ? dollars(c.value) : c.value, ends: ndIsoOf(c.expires_at),
      max: c.max_uses == null ? '' : c.max_uses, note: c.note || '' };
    return '<div class="pcrow" data-row="' + esc(JSON.stringify(data)) + '">' +
      '<span style="display:flex;flex-direction:column"><b class="pccode">' + esc(c.code) + '</b><span style="font-size:12.5px;font-weight:500">' +
      esc(off + (c.note ? ' · ' + c.note : '')) + '</span></span>' +
      '<span style="font-size:12.5px;font-weight:600">' + (c.expires_at ? 'Until ' + esc(sydney(c.expires_at)) : 'No end date') +
      (expired ? '<br><span style="color:var(--bad)">Expired</span>' : '') + '</span>' +
      '<span style="font-size:12.5px;font-weight:600">' + used + (c.max_uses == null ? ' used' : ' of ' + c.max_uses + ' used') +
      (full ? '<br><span style="color:var(--bad)">Used up</span>' : '') + '</span>' +
      '<span class="obtns"><button type="button" class="obtn' + (Number(c.active) === 1 ? ' on' : '') + '" style="--c:var(--focus)" data-act="/dashboard/api/promo-on" data-body=\'' +
        esc(JSON.stringify({ code: c.code, on: 1 })) + '\'>On</button>' +
      '<button type="button" class="obtn' + (Number(c.active) === 1 ? '' : ' on') + '" style="--c:var(--bad)" data-act="/dashboard/api/promo-on" data-body=\'' +
        esc(JSON.stringify({ code: c.code, on: 0 })) + '\'>Off</button></span>' +
      '<span class="flex"><button type="button" class="b" data-edit>Edit</button><button type="button" class="b" data-act="/dashboard/api/promo-del" data-body=\'' +
        esc(JSON.stringify({ code: c.code })) + '\' data-confirm="Delete ' + esc(c.code) + '? Orders that used it keep their discount.">Delete</button></span></div>';
  }).join('');
  const inner = '<div class="card" style="display:flex;flex-direction:column;gap:12px" id="promos"><span style="display:flex;flex-direction:column;gap:4px">' +
    '<h2 style="margin:0">Promo codes</h2><span style="font-size:13px;font-weight:500">One code per order, typed on the order screen. It comes off the entries and ' +
    'entry protection. An order that comes to $0 is entered straight away with no payment.</span></span>' +
    (list || '<div style="font-size:13.5px;font-weight:600">No promo codes yet.</div>') +
    '<div class="pcform" id="pcform"><div class="plabel" id="pctitle">Add a promo code</div>' +
    '<div class="fgrid"><label><span>Code</span><input id="pc-code" autocomplete="off" placeholder="TRAVERSE10"></label>' +
    '<label><span>Off</span><span class="pills" id="pc-kind"><button type="button" class="pill on" data-k="percentage">% off</button><button type="button" class="pill" data-k="fixed">$ off</button></span></label>' +
    '<label><span id="pc-amt-l">Percent off</span><input id="pc-amount" type="number" min="0" step="0.01"></label>' +
    '<label><span>Last day (optional)</span><input id="pc-ends" type="date"></label>' +
    '<label><span>Number of uses (blank = no limit)</span><input id="pc-max" type="number" min="1"></label>' +
    '<label><span>Note (for you)</span><input id="pc-note"></label></div>' +
    '<div class="flex" style="margin-top:6px"><button type="button" class="b save" id="pc-save">Save code</button><button type="button" class="b plain" id="pc-clear" hidden>Cancel</button></div></div></div>';
  return ndShell('discounts', 'Discounts', inner, ndDiscountsScript);
}

function ndDiscountsScript() {
  var kind = 'percentage', editing = '';
  var setKind = function (k) {
    kind = k;
    Array.prototype.forEach.call(document.querySelectorAll('#pc-kind .pill'), function (x) { x.classList.toggle('on', x.getAttribute('data-k') === k); });
    $('pc-amt-l').textContent = k === 'fixed' ? 'Dollars off' : 'Percent off';
  };
  Array.prototype.forEach.call(document.querySelectorAll('#pc-kind .pill'), function (b) { b.onclick = function () { setKind(b.getAttribute('data-k')); }; });
  var reset = function () {
    editing = ''; $('pctitle').textContent = 'Add a promo code'; $('pc-clear').hidden = true;
    ['pc-code', 'pc-amount', 'pc-ends', 'pc-max', 'pc-note'].forEach(function (id) { $(id).value = ''; });
    setKind('percentage');
  };
  $('pc-clear').onclick = reset;
  Array.prototype.forEach.call(document.querySelectorAll('[data-edit]'), function (b) {
    b.onclick = function () {
      var d = JSON.parse(b.closest('[data-row]').getAttribute('data-row'));
      editing = d.code; $('pctitle').textContent = 'Edit ' + d.code; $('pc-clear').hidden = false;
      $('pc-code').value = d.code; $('pc-amount').value = d.value; $('pc-ends').value = d.ends || '';
      $('pc-max').value = d.max; $('pc-note').value = d.note || ''; setKind(d.type);
      $('pcform').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
  });
  $('pc-save').onclick = function () {
    var btn = this; btn.disabled = true;
    post('/dashboard/api/promo-save', { original: editing, code: $('pc-code').value, type: kind, value: $('pc-amount').value,
      ends: $('pc-ends').value, max: $('pc-max').value, note: $('pc-note').value }).then(function (d) {
      btn.disabled = false; toast(d.ok ? d.message : d.error, !d.ok); if (d.ok) setTimeout(function () { location.reload(); }, 700);
    });
  };
}

async function ndPromoSave(env, b) {
  const code = clean(b.code, 40).toUpperCase().replace(/\s+/g, '');
  if (!/^[A-Z0-9_-]{2,40}$/.test(code)) return { ok: false, error: 'A code is letters and numbers, at least two.' };
  const type = b.type === 'fixed' ? 'fixed' : 'percentage';
  const v = Number(b.value);
  if (!isFinite(v) || v <= 0) return { ok: false, error: 'Say how much comes off.' };
  if (type === 'percentage' && v > 100) return { ok: false, error: 'A percentage cannot be more than 100.' };
  const value = type === 'fixed' ? cents(v) : v;
  const maxS = String(b.max == null ? '' : b.max).trim();
  const max = maxS === '' ? null : Math.floor(Number(maxS));
  if (max != null && !(max >= 1)) return { ok: false, error: 'Number of uses is 1 or more, or blank for no limit.' };
  const ends = clean(b.ends, 10);
  if (ends && !/^\d{4}-\d{2}-\d{2}$/.test(ends)) return { ok: false, error: 'The last day must be a date.' };
  const expires = ends ? ndMidnight(ends) + 86399 : null;
  const original = clean(b.original, 40).toUpperCase();
  if (code !== original) {
    const clash = await one(env, `SELECT code FROM promo_codes WHERE code = ?`, [code]);
    if (clash) return { ok: false, error: code + ' already exists.' };
  }
  await runSql(env,
    `INSERT INTO promo_codes (code, type, value, max_uses, active, note, created_at, expires_at)
     VALUES (?,?,?,?,1,?,?,?)
     ON CONFLICT(code) DO UPDATE SET type = excluded.type, value = excluded.value, max_uses = excluded.max_uses,
       note = excluded.note, expires_at = excluded.expires_at`,
    [code, type, value, max, clean(b.note, 200), nowTs(), expires]);
  if (original && original !== code) await runSql(env, `DELETE FROM promo_codes WHERE code = ?`, [original]);
  await logChange(env, OPERATOR_LABEL, null, 'promo', original || '', code, 'dashboard');
  return { ok: true, message: 'Saved ' + code + '.' };
}

/* ============================================================= CAMPAIGNS ==== */

async function ndCampaigns(env, origin) {
  const out = {};
  const add = (k) => (out[k] = out[k] || { code: k, name: '', budget: 0, budgetKind: 'oneoff', arrived: 0, carts: 0, paid: 0, value: 0 });
  (await all(env, `SELECT * FROM camp_links ORDER BY created_at DESC`)).forEach((c) => {
    const r = add(c.door); r.name = c.name || ''; r.saved = true;
    r.budget = Number(c.budget_cents) || 0; r.budgetKind = c.budget_kind === 'daily' ? 'daily' : 'oneoff';
  });
  (await all(env, `SELECT door AS d, COUNT(*) AS n FROM camp_visits WHERE door IS NOT NULL AND door <> '' GROUP BY door`))
    .forEach((x) => { add(x.d).arrived = Number(x.n); });
  (await all(env, `SELECT door AS d, COUNT(*) AS n FROM camp_carts WHERE door IS NOT NULL AND door <> '' GROUP BY door`))
    .forEach((x) => { add(x.d).carts = Number(x.n); });
  (await all(env, `SELECT door AS d, COUNT(*) AS n, COALESCE(SUM(CASE WHEN method = 'card' THEN amount_cents ELSE 0 END), 0) AS v
                     FROM orders WHERE door IS NOT NULL AND door <> '' AND method <> 'test' GROUP BY door`))
    .forEach((x) => { const r = add(x.d); r.paid = Number(x.n); r.value = Number(x.v); });
  const rows = Object.values(out).sort((a, b) => (b.saved ? 1 : 0) - (a.saved ? 1 : 0) || b.value - a.value || b.arrived - a.arrived);
  const drop = await all(env,
    `SELECT * FROM camp_carts WHERE paid_ref IS NULL AND created_at < ? ORDER BY created_at DESC LIMIT 100`, [nowTs() - 1800]);
  const linkOf = (r) => origin + '/?door=' + encodeURIComponent(r.code);
  const inner =
    '<div class="card hcard"><span style="display:flex;flex-direction:column;gap:4px"><h2 style="margin:0">Campaign links</h2>' +
    '<span style="font-size:13px;font-weight:500">One link per ad, post, flyer or email. Each shows who came, who reached Pay, and who paid. ' +
    'Anyone who arrives by the link is credited to it for 30 days, even if they look around first.</span></span>' +
    '<div class="ntbl"><div class="in" style="min-width:820px"><div class="crow bud h"><span>Campaign</span><span>Visits</span><span>Started</span><span>Paid</span><span>Taken</span><span>Budget</span><span></span></div>' +
    (rows.length ? rows.map((r) => '<div class="crow bud" data-link="' + esc(linkOf(r)) + '" data-code="' + esc(r.code) + '" data-edit="' +
      esc(JSON.stringify({ code: r.code, name: r.name || r.code, budget: r.budget ? dollars(r.budget) : '', kind: r.budgetKind })) + '"><span style="display:flex;flex-direction:column;min-width:0">' +
      '<b style="font-size:14px">' + esc(r.name || r.code) + '</b><span style="font-size:12px;font-weight:500;overflow-wrap:anywhere">' + esc(linkOf(r)) + '</span></span>' +
      '<b>' + r.arrived + '</b><b>' + r.carts + '</b><b>' + r.paid + '</b><span class="nnext">' + esc(ndCents(r.value)) + '</span>' +
      '<span style="font-size:13px;font-weight:600">' + (r.budget ? esc(ndCents(r.budget)) + (r.budgetKind === 'daily' ? ' a day' : ' one-off') : '\u2014') + '</span>' +
      '<span class="flex" style="gap:4px"><button type="button" class="b sm" data-copy>Copy link</button><button type="button" class="b sm" data-qr>QR code</button><button type="button" class="b sm" data-budget>Budget</button></span></div>').join('')
      : '<div style="font-size:13px;font-weight:600;padding:8px 0">No campaign links yet.</div>') + '</div></div>' +
    '<div class="pcform" id="newc" hidden><div class="plabel">New campaign link</div><div class="fgrid">' +
    '<label><span>Name (for you)</span><input id="nc-name" placeholder="Parramatta Park flyer"></label>' +
    '<label><span>Code in the link</span><input id="nc-code" placeholder="parramatta-flyer"></label>' +
    '<label><span>Budget ($)</span><input id="nc-budget" inputmode="decimal" placeholder="0"></label></div>' +
    '<div class="plabel" style="margin-top:4px">The budget is</div><div class="pills" id="nc-kind">' +
    '<button type="button" class="pill on" data-k="oneoff">One-off</button><button type="button" class="pill" data-k="daily">A day</button></div>' +
    '<div class="flex" style="margin-top:6px"><button type="button" class="b save" id="nc-save">Save link</button><button type="button" class="b plain" id="nc-cancel">Cancel</button></div></div>' +
    '<div><button type="button" class="b acc" id="nc-open">+ New campaign link</button></div></div>' +
    '<div class="card tbl"><h2>Drop-offs</h2><p class="sub">Orders that reached Pay and were not paid within half an hour. The name is the first entrant on the order.</p>' +
    '<table><tr><th>When</th><th>Name</th><th>People</th><th>Order</th><th>Campaign</th></tr>' +
    (drop.length ? drop.map((x) => '<tr><td style="white-space:nowrap">' + esc(sydney(x.created_at, true)) + '</td><td>' + esc((x.fname || '') + ' ' + (x.lname || '')) +
      '</td><td>' + esc(x.people) + '</td><td>' + esc(ndCents(x.amount_cents)) + '</td><td>' + esc(x.door || 'direct') + '</td></tr>').join('') :
      '<tr><td colspan="5" class="muted">None.</td></tr>') + '</table></div>';
  return ndShell('campaigns', 'Campaigns', inner, ndCampaignsScript);
}

function ndCampaignsScript() {
  var kind = 'oneoff';
  var setKind = function (k) { kind = k;
    Array.prototype.forEach.call(document.querySelectorAll('#nc-kind .pill'), function (x) { x.classList.toggle('on', x.getAttribute('data-k') === k); }); };
  Array.prototype.forEach.call(document.querySelectorAll('#nc-kind .pill'), function (b) { b.onclick = function () { setKind(b.getAttribute('data-k')); }; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-budget]'), function (b) {
    b.onclick = function () {
      var d = {}; try { d = JSON.parse(b.closest('[data-edit]').getAttribute('data-edit')); } catch (_) { d = {}; }
      $('nc-name').value = d.name || ''; $('nc-code').value = d.code || ''; $('nc-code').setAttribute('data-typed', '1');
      $('nc-budget').value = d.budget || ''; setKind(d.kind === 'daily' ? 'daily' : 'oneoff');
      $('newc').hidden = false; $('nc-open').hidden = true; $('nc-budget').focus();
    };
  });
  $('nc-open').onclick = function () { $('newc').hidden = false; this.hidden = true; $('nc-name').focus(); };
  $('nc-cancel').onclick = function () { $('newc').hidden = true; $('nc-open').hidden = false; };
  $('nc-name').oninput = function () {
    if ($('nc-code').getAttribute('data-typed')) return;
    $('nc-code').value = this.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  };
  $('nc-code').oninput = function () { this.setAttribute('data-typed', '1'); };
  $('nc-save').onclick = function () {
    post('/dashboard/api/campaign-add', { name: $('nc-name').value, code: $('nc-code').value, budget: $('nc-budget').value, budget_kind: kind }).then(function (d) {
      toast(d.ok ? d.message : d.error, !d.ok); if (d.ok) setTimeout(function () { location.reload(); }, 700); });
  };
  // QR codes are drawn in the browser, then saved as a PNG.
  var lib = null;
  var withLib = function (fn) {
    if (window.qrcode) return fn();
    if (lib) { lib.addEventListener('load', fn); return; }
    lib = document.createElement('script');
    lib.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
    lib.onload = fn; lib.onerror = function () { toast('Could not load the QR maker. Try again in a moment.', true); lib = null; };
    document.head.appendChild(lib);
  };
  Array.prototype.forEach.call(document.querySelectorAll('.crow[data-link]'), function (row) {
    var link = row.getAttribute('data-link'), code = row.getAttribute('data-code');
    row.querySelector('[data-copy]').onclick = function () {
      (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(function () { toast('Link copied.'); }, function () { prompt('Copy this link:', link); });
    };
    row.querySelector('[data-qr]').onclick = function () {
      withLib(function () {
        var q = window.qrcode(0, 'Q'); q.addData(link); q.make();
        var n = q.getModuleCount(), cell = 20, pad = 2 * cell, size = n * cell + pad * 2;
        var cv = document.createElement('canvas'); cv.width = size; cv.height = size;
        var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, size, size); g.fillStyle = '#000';
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(pad + c * cell, pad + r * cell, cell, cell);
        var a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'qr-' + code + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        toast('QR code saved as qr-' + code + '.png');
      });
    };
  });
}

async function ndCampaignAdd(env, b) {
  const code = ndDoorCode(b.code);
  if (code.length < 2) return { ok: false, error: 'The code needs at least two letters or numbers.' };
  const name = clean(b.name, 80) || code;
  const budget = String(b.budget == null ? '' : b.budget).trim() === '' ? 0 : Number(b.budget);
  if (!isFinite(budget) || budget < 0) return { ok: false, error: 'The budget is a dollar amount, or blank.' };
  await runSql(env,
    `INSERT INTO camp_links (door, name, budget_cents, budget_kind, created_at) VALUES (?,?,?,?,?)
     ON CONFLICT(door) DO UPDATE SET name = excluded.name, budget_cents = excluded.budget_cents, budget_kind = excluded.budget_kind`,
    [code, name, cents(budget), b.budget_kind === 'daily' ? 'daily' : 'oneoff', nowTs()]);
  await logChange(env, OPERATOR_LABEL, null, 'campaign', '', code, 'dashboard');
  return { ok: true, message: 'Saved. The link ends ?door=' + code + '.' };
}

/* ========================================================== BANK ACCOUNT ==== */
/*
 * 2026-12-01-a: the bank account screen, rebuilt on the tables an earlier
 * build left in D1 (its code was lost when the Worker was replaced on 27 Oct):
 *   ledger       one row per bank statement line. id is
 *                "yyyy-mm-dd|cents|balance cents|description", so pasting the
 *                same statement twice never doubles a line.
 *   ledger_rules match_text -> grp. A new line whose description contains the
 *                text (any case) gets that group. The longest match wins.
 *   ledger_cats  group names kept even when no line uses them yet.
 * Money in is positive, money out negative, as the bank shows it.
 */

async function bankSchema(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS ledger (id TEXT PRIMARY KEY, paid_on TEXT NOT NULL,
    amount_cents INTEGER NOT NULL, description TEXT NOT NULL, balance_cents INTEGER, grp TEXT,
    added_at INTEGER, note TEXT)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS ledger_cats (name TEXT PRIMARY KEY, created_at INTEGER)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS ledger_rules (match_text TEXT PRIMARY KEY, grp TEXT NOT NULL, created_at INTEGER)`).run();
}

// A dollar amount as the bank writes it: "+176.92", "-2,002.00", "(15.00)", "$1,583.00 DR".
function bankCents(v) {
  let s = String(v == null ? '' : v).trim();
  if (!s) return null;
  let neg = /^\(.*\)$/.test(s) || /\bDR\b/i.test(s) || /^-/.test(s.replace(/^\$/, '')) || /^\$?-/.test(s) || /-$/.test(s);
  s = s.replace(/[()$,\s+]|DR|CR/gi, '').replace(/-/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const c = Math.round(Number(s) * 100);
  return neg ? -c : c;
}
function bankDate(v) {
  const s = String(v || '').trim();
  let m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
  if (m) {
    const y = m[3].length === 2 ? '20' + m[3] : m[3];
    return y + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? m[1] + '-' + m[2] + '-' + m[3] : null;
}
// One line of a CSV (quotes allowed) or of a tab-separated paste from Excel.
function bankSplit(line) {
  if (line.indexOf('\t') !== -1) return line.split('\t').map((x) => x.trim());
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { out.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  out.push(cur.trim());
  return out;
}
// CommBank's statement is date, amount, description, balance. Anything else
// with a date, an amount and a description in it is read the same way.
function bankParse(text) {
  const rows = [], bad = [];
  String(text || '').split(/\r?\n/).forEach((raw) => {
    const line = raw.trim();
    if (!line) return;
    const f = bankSplit(line);
    const di = f.findIndex((x) => bankDate(x));
    if (di === -1) { if (/\d/.test(line)) bad.push(line); return; }   // a heading line has no numbers: skipped quietly
    const rest = f.filter((_, i) => i !== di);
    const nums = rest.map((x, i) => ({ i, c: bankCents(x) })).filter((x) => x.c !== null);
    const words = rest.filter((x) => bankCents(x) === null && x !== '');
    if (!nums.length || !words.length) { bad.push(line); return; }
    rows.push({
      paid_on: bankDate(f[di]),
      amount: nums[0].c,
      balance: nums.length > 1 ? nums[nums.length - 1].c : null,
      description: words.join(' ').replace(/\s+/g, ' ').slice(0, 300),
    });
  });
  return { rows, bad };
}

async function bankAdd(env, b) {
  await bankSchema(env);
  const p = bankParse(b.text);
  if (!p.rows.length) return { ok: false, error: 'No bank lines found. Paste the statement with a date, amount and description on each line.' };
  const rules = await all(env, `SELECT match_text, grp FROM ledger_rules ORDER BY LENGTH(match_text) DESC`);
  let added = 0, skipped = 0;
  for (const r of p.rows) {
    const id = r.paid_on + '|' + r.amount + '|' + (r.balance == null ? '' : r.balance) + '|' + r.description;
    const up = r.description.toUpperCase();
    const rule = rules.filter((x) => up.indexOf(String(x.match_text).toUpperCase()) !== -1)[0];
    // The same line can come back worded differently (CommBank's CSV writes
    // "Shopify" where its PDF wrote "SHOPIFY"), so a line is already there when
    // its date, amount and balance match. Without a balance, the wording decides.
    const dup = r.balance == null
      ? await one(env, `SELECT id FROM ledger WHERE paid_on = ? AND amount_cents = ? AND balance_cents IS NULL AND UPPER(description) = ?`, [r.paid_on, r.amount, up])
      : await one(env, `SELECT id FROM ledger WHERE paid_on = ? AND amount_cents = ? AND balance_cents = ?`, [r.paid_on, r.amount, r.balance]);
    if (dup) { skipped++; continue; }
    const res = await runSql(env,
      `INSERT OR IGNORE INTO ledger (id, paid_on, amount_cents, description, balance_cents, grp, added_at, note) VALUES (?,?,?,?,?,?,?,NULL)`,
      [id, r.paid_on, r.amount, r.description, r.balance, rule ? rule.grp : null, nowTs()]);
    if (res && res.meta && res.meta.changes) added++; else skipped++;
  }
  return { ok: true, message: added + ' added' + (skipped ? ', ' + skipped + ' already there' : '') + (p.bad.length ? ', ' + p.bad.length + ' lines not read' : '') + '.' };
}

async function bankSet(env, b) {
  await bankSchema(env);
  const id = String(b.id || '');
  const row = await one(env, `SELECT id FROM ledger WHERE id = ?`, [id]);
  if (!row) return { ok: false, error: 'Could not find that line.' };
  if (b.grp !== undefined) {
    const g = clean(b.grp, 60);
    await runSql(env, `UPDATE ledger SET grp = ? WHERE id = ?`, [g || null, id]);
    if (g) await runSql(env, `INSERT OR IGNORE INTO ledger_cats (name, created_at) VALUES (?,?)`, [g, nowTs()]);
  }
  if (b.note !== undefined) await runSql(env, `UPDATE ledger SET note = ? WHERE id = ?`, [clean(b.note, 300) || null, id]);
  return { ok: true, message: 'Saved.' };
}

async function bankRule(env, b) {
  await bankSchema(env);
  const text = clean(b.match_text, 80).trim();
  if (b.remove) { await runSql(env, `DELETE FROM ledger_rules WHERE match_text = ?`, [text]); return { ok: true, message: 'Rule removed.' }; }
  const g = clean(b.grp, 60).trim();
  if (text.length < 2 || !g) return { ok: false, error: 'A rule needs some words to look for and a group.' };
  await runSql(env, `INSERT INTO ledger_rules (match_text, grp, created_at) VALUES (?,?,?)
    ON CONFLICT(match_text) DO UPDATE SET grp = excluded.grp`, [text, g, nowTs()]);
  await runSql(env, `INSERT OR IGNORE INTO ledger_cats (name, created_at) VALUES (?,?)`, [g, nowTs()]);
  let n = 0;
  if (b.apply) {
    const res = await runSql(env, `UPDATE ledger SET grp = ? WHERE (grp IS NULL OR grp = '') AND UPPER(description) LIKE '%' || UPPER(?) || '%'`, [g, text]);
    n = (res && res.meta && res.meta.changes) || 0;
  }
  return { ok: true, message: 'Rule saved.' + (b.apply ? ' ' + n + ' ungrouped line' + (n === 1 ? '' : 's') + ' put in ' + g + '.' : '') };
}

async function bankDelete(env, b) {
  await bankSchema(env);
  await runSql(env, `DELETE FROM ledger WHERE id = ?`, [String(b.id || '')]);
  return { ok: true, message: 'Line deleted.' };
}

// ── RECONCILIATION ──────────────────────────────────────────────────────────
// Two checks. (1) The statement against itself: every line's balance must be
// the line before's balance plus its amount. A jump means a line is missing.
// Opening + money in − money out must land on the bank's closing balance.
// (2) Card sales in `orders` against the Shopify payouts that reached the
// bank. These never match to the cent: Shopify keeps its fees and pays a few
// days after the sale, so the gap is shown, not hidden.
function bankChain(lines) {
  const withBal = lines.filter((l) => l.balance_cents != null)
    .map((l) => ({ id: l.id, d: l.paid_on, a: Number(l.amount_cents) || 0, b: Number(l.balance_cents), desc: l.description }));
  const days = {};
  withBal.forEach((l) => { (days[l.d] = days[l.d] || []).push(l); });
  const order = []; let prev = null;
  Object.keys(days).sort().forEach((d) => {
    const left = days[d].slice();
    while (left.length) {
      let i = prev == null ? -1 : left.findIndex((l) => prev + l.a === l.b);
      if (i === -1 && prev == null) {   // first day: start from the line no other line on that day leads to
        i = left.findIndex((l) => !left.some((m) => m !== l && m.b + l.a === l.b));
      }
      if (i === -1) i = 0;
      const l = left.splice(i, 1)[0];
      order.push(l); prev = l.b;
    }
  });
  const breaks = [];
  for (let i = 1; i < order.length; i++) {
    const want = order[i - 1].b + order[i].a;
    if (want !== order[i].b) breaks.push({ after: order[i - 1], at: order[i], gap: order[i].b - want });
  }
  const first = order[0], last = order[order.length - 1];
  return { order, breaks, opening: first ? first.b - first.a : null, closing: last ? last.b : null,
    from: first ? first.d : null, to: last ? last.d : null };
}

async function bankRecon(env, lines, money, fmtDay) {
  if (!lines.length) return '';
  const ch = bankChain(lines);
  const inBal = ch.order.filter((l) => l.a > 0).reduce((s, l) => s + l.a, 0);
  const outBal = ch.order.filter((l) => l.a < 0).reduce((s, l) => s + l.a, 0);
  const sums = ch.opening == null ? null : ch.opening + inBal + outBal;
  const ok = sums != null && sums === ch.closing && !ch.breaks.length;
  const r = (label, v, strong) => '<tr><td>' + (strong ? '<b>' + esc(label) + '</b>' : esc(label)) + '</td><td style="text-align:right;white-space:nowrap">' +
    (strong ? '<b>' + esc(v) + '</b>' : esc(v)) + '</td></tr>';
  let html = '<div class="card tbl"><h2>Reconciliation</h2>';
  if (ch.opening == null) {
    html += '<p class="muted">The lines have no balances, so the statement can\'t be checked against itself.</p>';
  } else {
    html += '<div style="font-weight:800;margin:4px 0 10px;color:' + (ok ? 'var(--good)' : 'var(--bad)') + '">' +
      (ok ? '✓ The account reconciles. Every line follows from the one before, and nothing is missing.'
          : '✗ The account does not reconcile. See below.') + '</div>' +
      '<table>' +
      r('Opening balance, ' + fmtDay(ch.from), money(ch.opening)) +
      r('Money in', '+' + money(inBal)) +
      r('Money out', money(outBal)) +
      r('Works out to', money(sums), true) +
      r('Bank says, ' + fmtDay(ch.to), money(ch.closing), true) +
      (sums !== ch.closing ? r('Difference', money(ch.closing - sums), true) : '') +
      '</table>';
    if (ch.breaks.length) {
      html += '<h3 style="margin:14px 0 6px">Missing lines</h3><table><tr><th>Between</th><th>And</th><th style="text-align:right">Missing amount</th></tr>' +
        ch.breaks.map((x) => '<tr><td>' + esc(fmtDay(x.after.d)) + ' · ' + esc(x.after.desc) + '</td><td>' + esc(fmtDay(x.at.d)) + ' · ' + esc(x.at.desc) +
          '</td><td style="text-align:right;font-weight:700">' + esc(money(x.gap)) + '</td></tr>').join('') + '</table>';
    }
  }
  // Card sales against Shopify payouts, by month.
  const tzMonth = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit' });
  const orders = await all(env, `SELECT ordered_at, amount_cents FROM orders WHERE method = 'card'`);
  const mon = {};
  const add = (m, k, c) => { mon[m] = mon[m] || { sales: 0, paid: 0, n: 0 }; mon[m][k] += c; };
  orders.forEach((o) => { const m = tzMonth.format(new Date(Number(o.ordered_at) * 1000)).slice(0, 7); add(m, 'sales', Number(o.amount_cents) || 0); mon[m].n++; });
  const payouts = lines.filter((l) => /SHOPIFY/i.test(l.description) && Number(l.amount_cents) > 0);
  payouts.forEach((l) => add(String(l.paid_on).slice(0, 7), 'paid', Number(l.amount_cents)));
  const months = Object.keys(mon).sort();
  if (months.length) {
    const mName = (m) => new Date(m + '-15T00:00:00Z').toLocaleDateString('en-AU', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    let tS = 0, tP = 0;
    const lastPay = payouts.map((l) => l.paid_on).sort().pop();
    html += '<h3 style="margin:18px 0 6px">Shopify sales against payouts</h3>' +
      '<table><tr><th>Month</th><th style="text-align:right">Card sales</th><th style="text-align:right">Paid into the bank</th><th style="text-align:right">Difference</th></tr>' +
      months.map((m) => {
        tS += mon[m].sales; tP += mon[m].paid;
        const d = mon[m].paid - mon[m].sales;
        return '<tr><td>' + esc(mName(m)) + '</td><td style="text-align:right">' + esc(money(mon[m].sales)) + '</td><td style="text-align:right">' + esc(money(mon[m].paid)) +
          '</td><td style="text-align:right;' + (d < 0 ? 'color:var(--bad)' : '') + '">' + esc(money(d)) + '</td></tr>';
      }).join('') +
      '<tr><td><b>Total</b></td><td style="text-align:right"><b>' + esc(money(tS)) + '</b></td><td style="text-align:right"><b>' + esc(money(tP)) +
      '</b></td><td style="text-align:right;font-weight:800;' + (tP - tS < 0 ? 'color:var(--bad)' : '') + '"><b>' + esc(money(tP - tS)) + '</b></td></tr></table>' +
      '<p style="font-size:13px;font-weight:500;margin:8px 0 0">Card sales are the paid orders in the system, before refunds. Shopify keeps its fees and pays a few days after the sale, ' +
      'so payouts always run a little behind' + (lastPay ? ': the last payout here is ' + esc(fmtDay(lastPay)) + ', and sales after that haven\'t been paid yet' : '') +
      '. Free entries are not counted.</p>';
  }
  return html + '</div>';
}

async function ndBank(env) {
  await bankSchema(env);
  const lines = await all(env, `SELECT * FROM ledger ORDER BY paid_on DESC, added_at DESC, id DESC`);
  const rules = await all(env, `SELECT match_text, grp FROM ledger_rules ORDER BY match_text`);
  const cats = await all(env, `SELECT name FROM ledger_cats UNION SELECT grp FROM ledger WHERE grp IS NOT NULL AND grp <> '' ORDER BY 1`);
  const groups = cats.map((c) => c.name);
  let inC = 0, outC = 0; const byG = {};
  lines.forEach((l) => {
    const a = Number(l.amount_cents) || 0;
    if (a >= 0) inC += a; else outC += a;
    const g = l.grp || 'Not grouped';
    byG[g] = byG[g] || { inC: 0, outC: 0, n: 0 };
    if (a >= 0) byG[g].inC += a; else byG[g].outC += a;
    byG[g].n++;
  });
  const latest = lines.filter((l) => l.balance_cents != null)[0];
  const money = (c) => (c < 0 ? '−' : '') + ndCents(Math.abs(c));
  const kpi = (label, value, note) => '<div class="skpi"><small>' + esc(label) + '</small><b>' + esc(value) + '</b><span>' + esc(note) + '</span></div>';
  const fmtDay = (iso) => { const d = new Date(iso + 'T12:00:00Z'); return isNaN(d) ? iso : d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); };
  const recon = await bankRecon(env, lines, money, fmtDay);
  const inner =
    '<div class="skpis">' +
    kpi('Money out', money(outC), 'payments from the account') +
    kpi('Money in', money(inC), 'credits to the account') +
    kpi('Balance', latest ? money(Number(latest.balance_cents)) : '—', latest ? 'at ' + fmtDay(latest.paid_on) : 'no balance on the statement') + '</div>' +
    recon +
    '<div class="card tbl"><h2>By group</h2><table><tr><th>Group</th><th>Lines</th><th style="text-align:right">Out</th><th style="text-align:right">In</th></tr>' +
    Object.keys(byG).sort().map((g) => '<tr><td>' + esc(g) + '</td><td>' + byG[g].n + '</td><td style="text-align:right;color:var(--bad)">' +
      (byG[g].outC ? esc(money(byG[g].outC)) : '') + '</td><td style="text-align:right">' + (byG[g].inC ? esc(money(byG[g].inC)) : '') + '</td></tr>').join('') +
    (lines.length ? '' : '<tr><td colspan="4" class="muted">No bank lines yet.</td></tr>') + '</table></div>' +
    '<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="flex" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Bank lines</h2>' +
    '<span class="pills" id="bf"><button type="button" class="pill on" data-f="all">All</button><button type="button" class="pill" data-f="out">Money out</button>' +
    '<button type="button" class="pill" data-f="in">Money in</button></span></div>' +
    '<div class="tbl"><table id="bl"><tr><th>Date</th><th>Description</th><th style="text-align:right">Amount</th><th style="text-align:right">Balance</th><th>Group</th><th>Note</th><th></th></tr>' +
    lines.map((l) => {
      const a = Number(l.amount_cents) || 0;
      return '<tr data-id="' + esc(l.id) + '" data-dir="' + (a < 0 ? 'out' : 'in') + '"><td style="white-space:nowrap">' + esc(fmtDay(l.paid_on)) + '</td>' +
        '<td style="min-width:200px">' + esc(l.description) + '</td>' +
        '<td style="text-align:right;white-space:nowrap;font-weight:700;' + (a < 0 ? 'color:var(--bad)' : '') + '">' + esc(money(a)) + '</td>' +
        '<td style="text-align:right;white-space:nowrap">' + (l.balance_cents == null ? '' : esc(money(Number(l.balance_cents)))) + '</td>' +
        '<td><button type="button" class="pill" data-grp>' + esc(l.grp || 'Choose') + '</button></td>' +
        '<td style="min-width:180px"><input data-note value="' + esc(l.note || '') + '" placeholder="Add a note"></td>' +
        '<td><button type="button" class="b sm" data-del title="Delete this line">×</button></td></tr>';
    }).join('') + '</table></div>' +
    '<div class="pcform" id="gp" hidden><div class="plabel">Group for <span id="gp-what"></span></div><div class="pills" id="gp-list">' +
    groups.map((g) => '<button type="button" class="pill" data-g="' + esc(g) + '">' + esc(g) + '</button>').join('') + '</div>' +
    '<div class="fgrid"><label><span>Or a new group</span><input id="gp-new" placeholder="e.g. Medals"></label></div>' +
    '<div class="flex"><button type="button" class="b go" id="gp-save">Save group</button><button type="button" class="b" id="gp-clear">No group</button>' +
    '<button type="button" class="b plain" id="gp-cancel">Cancel</button></div></div></div>' +
    '<div class="card" style="display:flex;flex-direction:column;gap:10px"><h2 style="margin:0">Add bank lines</h2>' +
    '<span style="font-size:13px;font-weight:500">Paste the bank statement straight in: a CommBank CSV, or rows copied from Excel. Each line needs a date, the amount ' +
    '(minus for money out) and the description; the balance is read if it is there. Lines already added are skipped, so pasting the same statement twice is safe.</span>' +
    '<textarea id="bk-text" placeholder="27/08/2026,&quot;+176.92&quot;,&quot;Direct Credit 158824 SHOPIFY&quot;,&quot;+513.34&quot;"></textarea>' +
    '<div><button type="button" class="b go" id="bk-add">Add lines</button></div></div>' +
    '<div class="card" style="display:flex;flex-direction:column;gap:6px"><h2 style="margin:0">Rules</h2>' +
    '<span style="font-size:13px;font-weight:500">A new line whose description contains the words goes straight into the group.</span>' +
    rules.map((r) => '<div class="lrow"><span><b>' + esc(r.match_text) + '</b> → ' + esc(r.grp) + '</span>' +
      '<button type="button" class="b sm" data-act="/dashboard/api/bank-rule" data-body=\'' + esc(JSON.stringify({ match_text: r.match_text, remove: 1 })) + '\' data-confirm="Remove this rule? Lines already grouped stay as they are.">Remove</button></div>').join('') +
    '<div class="fgrid" style="margin-top:6px"><label><span>Words to look for</span><input id="ru-text" placeholder="TAXIBOX"></label>' +
    '<label><span>Group</span><input id="ru-grp" placeholder="Storage"></label></div>' +
    '<div><button type="button" class="b go" id="ru-add">Save rule</button></div></div>';
  return ndShell('bank', 'Bank account', inner, ndBankScript);
}

function ndBankScript() {
  Array.prototype.forEach.call(document.querySelectorAll('#bf .pill'), function (b) {
    b.onclick = function () {
      Array.prototype.forEach.call(document.querySelectorAll('#bf .pill'), function (x) { x.classList.toggle('on', x === b); });
      var f = b.getAttribute('data-f');
      Array.prototype.forEach.call(document.querySelectorAll('#bl tr[data-id]'), function (r) {
        r.style.display = (f === 'all' || r.getAttribute('data-dir') === f) ? '' : 'none';
      });
    };
  });
  var rowOf = function (el) { return el.closest('tr[data-id]'); };
  Array.prototype.forEach.call(document.querySelectorAll('[data-note]'), function (inp) {
    var was = inp.value;
    inp.onchange = function () {
      post('/dashboard/api/bank-set', { id: rowOf(inp).getAttribute('data-id'), note: inp.value }).then(function (d) {
        toast(d.ok ? 'Note saved.' : (d.error || 'That did not save.'), !d.ok); if (d.ok) was = inp.value; else inp.value = was;
      });
    };
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-del]'), function (b) {
    b.onclick = function () {
      var r = rowOf(b);
      if (!confirm('Delete this bank line? It comes back if you paste the same statement again.')) return;
      post('/dashboard/api/bank-del', { id: r.getAttribute('data-id') }).then(function (d) {
        toast(d.ok ? d.message : d.error, !d.ok); if (d.ok) r.remove();
      });
    };
  });
  var cur = null, pick = '';
  var close = function () { $('gp').hidden = true; cur = null; };
  Array.prototype.forEach.call(document.querySelectorAll('[data-grp]'), function (b) {
    b.onclick = function () {
      cur = rowOf(b); pick = '';
      $('gp-what').textContent = cur.children[1].textContent.slice(0, 60);
      $('gp-new').value = '';
      Array.prototype.forEach.call(document.querySelectorAll('#gp-list .pill'), function (x) { x.classList.toggle('on', x.getAttribute('data-g') === b.textContent); });
      $('gp').hidden = false; $('gp').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
  });
  Array.prototype.forEach.call(document.querySelectorAll('#gp-list .pill'), function (b) {
    b.onclick = function () {
      pick = b.getAttribute('data-g'); $('gp-new').value = '';
      Array.prototype.forEach.call(document.querySelectorAll('#gp-list .pill'), function (x) { x.classList.toggle('on', x === b); });
    };
  });
  var save = function (g) {
    if (!cur) return;
    post('/dashboard/api/bank-set', { id: cur.getAttribute('data-id'), grp: g }).then(function (d) {
      toast(d.ok ? 'Group saved.' : (d.error || 'That did not save.'), !d.ok); if (d.ok) setTimeout(function () { location.reload(); }, 600);
    });
  };
  $('gp-save').onclick = function () { var g = $('gp-new').value.trim() || pick; if (!g) { toast('Pick a group or type a new one.', true); return; } save(g); };
  $('gp-clear').onclick = function () { save(''); };
  $('gp-cancel').onclick = close;
  $('bk-add').onclick = function () {
    var btn = this; btn.disabled = true;
    post('/dashboard/api/bank-add', { text: $('bk-text').value }).then(function (d) {
      btn.disabled = false; toast(d.ok ? d.message : d.error, !d.ok); if (d.ok) setTimeout(function () { location.reload(); }, 1200);
    });
  };
  $('ru-add').onclick = function () {
    var t = $('ru-text').value.trim(), g = $('ru-grp').value.trim();
    var apply = confirm('Also put lines already in the list that have no group and contain "' + t + '" into ' + g + '?');
    post('/dashboard/api/bank-rule', { match_text: t, grp: g, apply: apply ? 1 : 0 }).then(function (d) {
      toast(d.ok ? d.message : d.error, !d.ok); if (d.ok) setTimeout(function () { location.reload(); }, 900);
    });
  };
}

/* ============================================================== SETTINGS ==== */

async function ndSettings(env, origin) {
  const token = env.EXPORT_TOKEN || 'gina-bobina-ginabina';
  const base = origin + '/api/export?token=' + encodeURIComponent(token);
  const link = (label, url, note) => '<div class="lrow" style="flex-direction:column;align-items:stretch"><b>' + esc(label) + '</b>' +
    '<span style="font-size:12.5px;font-weight:500">' + esc(note) + '</span><input readonly value="' + esc(url) + '" onclick="this.select()"></div>';
  const inner =
    '<div class="card" style="display:flex;flex-direction:column;gap:4px"><h2 style="margin:0">Spreadsheet links</h2>' +
    '<span style="font-size:13px;font-weight:500">For Excel (Data › From Web) or Google Sheets. Anyone holding one of these links can read the entries, so keep them inside the race office.</span>' +
    link('Start list', base, 'Every entry in every race, by race number, with email and mobile.') +
    link('Start list without contact details', base + '&pii=0', 'For volunteers and the timer.') +
    link('Orders', base + '&view=orders', 'One row per order, with the money.') + '</div>' +
    '';
  return ndShell('settings', 'Settings', inner);
}

/* ================================================================ ROUTER ==== */

async function ndRoute(request, env, url, path, origin) {
  if (path === '/dashboard/classic') return html(pageDashboard());

  if (path === '/dashboard/login' && request.method === 'POST') {
    let b = {};
    try { b = await request.json(); } catch (_) { b = {}; }
    if (!sameSecret(clean(b.password, 80), ndPassword(env))) return json({ ok: false, error: 'That password did not work.' });
    const r = json({ ok: true });
    r.headers.append('set-cookie', ND.cookie + '=' + await ndCookieValue(env) + '; Path=/dashboard; Max-Age=' + (ND.days * 86400) + '; HttpOnly; Secure; SameSite=Lax');
    return r;
  }
  if (path === '/dashboard/logout') {
    const r = new Response('', { status: 302, headers: { location: '/dashboard' } });
    r.headers.append('set-cookie', ND.cookie + '=; Path=/dashboard; Max-Age=0; HttpOnly; Secure; SameSite=Lax');
    return r;
  }
  if (!(await ndAuthed(request, env))) {
    if (path.startsWith('/dashboard/api/')) return json({ ok: false, error: 'Your sign-in has expired. Reload the page and sign in again.' }, 401);
    return html(ndLogin(''));
  }
  if (!env.DB) return html(ndLogin('The D1 binding DB is missing on the Worker.'));
  await ndSchema(env);

  if (path.startsWith('/dashboard/api/')) {
    const op = path.slice('/dashboard/api/'.length);
    try {
      if (op === 'download') return await ndDownload(env, url);
      if (request.method !== 'POST') return json({ ok: false, error: 'Unknown request.' }, 404);
      let b = {};
      try { b = await request.json(); } catch (_) { b = {}; }
      switch (op) {
        case 'export-rows': {
          const race = clean(b.race, 4).toUpperCase();
          if (!raceFor(race)) return json({ ok: false, error: 'No such race.' });
          const out = await exportRows(env, new URL('https://x/?include_test=1&view=startlist&race=' + race));
          return json({ ok: true, columns: out.header, rows: out.rows });
        }
        case 'entry-save': return json(await ndEntrySave(env, b));
        case 'list-rows': {
          const race = clean(b.race, 4).toUpperCase();
          const d = await ndListData(env, clean(b.what, 20), raceFor(race) ? race : '');
          if (!d) return json({ ok: false, error: 'Unknown list.' });
          return json({ ok: true, columns: d.header, rows: d.rows });
        }
        case 'withdraw': return json(await dashWithdraw(env, { ref: String(Number(b.sid) || -1) }));
        case 'move-race': return json(await ndMoveRace(env, b));
        case 'bib-config': return json(await ndBibConfig(env, b));
        case 'bib-run': return json(await dashBibRun(env, b.race, b.run));
        case 'bib-renumber': return json(await dashBibRenumber(env, b.race));
        case 'bib-clear': return json(await dashBibClear(env, b.race));
        case 'pricing': return json(await ndPricingSave(env, b));
        case 'promo-save': return json(await ndPromoSave(env, b));
        case 'promo-on': {
          await runSql(env, `UPDATE promo_codes SET active = ? WHERE code = ?`, [Number(b.on) === 1 ? 1 : 0, clean(b.code, 40).toUpperCase()]);
          return json({ ok: true, message: Number(b.on) === 1 ? 'Switched on.' : 'Switched off.' });
        }
        case 'promo-del': {
          const code = clean(b.code, 40).toUpperCase();
          await runSql(env, `DELETE FROM promo_codes WHERE code = ?`, [code]);
          await logChange(env, OPERATOR_LABEL, null, 'promo', code, '', 'deleted');
          return json({ ok: true, message: 'Deleted ' + code + '.' });
        }
        case 'campaign-add': return json(await ndCampaignAdd(env, b));
        case 'bank-add': return json(await bankAdd(env, b));
        case 'bank-set': return json(await bankSet(env, b));
        case 'bank-rule': return json(await bankRule(env, b));
        case 'bank-del': return json(await bankDelete(env, b));
        default: return json({ ok: false, error: 'Unknown request.' }, 404);
      }
    } catch (err) {
      return json({ ok: false, error: String((err && err.message) || err) }, 500);
    }
  }

  const tab = path === '/dashboard' ? 'season' : path.slice('/dashboard/'.length);
  switch (tab) {
    case 'season': return html(await ndSeason(env));
    case 'entries': return html(await ndEntries(env));
    case 'numbers': return html(await ndNumbers(env));
    case 'pricing': return html(await ndPricing(env));
    case 'discounts': return html(await ndDiscounts(env));
    case 'campaigns': return html(await ndCampaigns(env, origin));
    case 'settings': return html(await ndSettings(env, origin));
    case 'bank': return html(await ndBank(env));
    case 'photos': return html(await ilDashPhotos(env));   // 017
    default: return new Response('', { status: 302, headers: { location: '/dashboard' } });
  }
}


const RUN21_BASE = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const origin = url.origin;

    // ---- API ----
    if (path.startsWith('/api/')) {
      try {
        if (path === '/api/health') {
          const wurl = String(env.WEBHOOK_URL || '');
          return json({
            ok: true, event: EVENT.code, worker: 'run21syd',
            // If this does not say the build you just pasted, the paste did not
            // go live and nothing else on this page is worth reading.
            build: BASE_BUILD,
            races: RACE_CODES.length,
            testPayments: TEST_PAYMENTS,
            pricingBand: bandNow(await getPricing(env)),
            sydneyToday: sydneyToday(),
            webhookUrl: !!wurl,
            webhookUrlTail: wurl ? wurl.slice(-10) : '',
            webhookUrlEndsInExec: wurl.slice(-5) === '/exec',
            webhookToken: !!env.WEBHOOK_TOKEN,
            webhookTokenShape: tokenShape(env.WEBHOOK_TOKEN),
            // The one that matters: does the receiver actually accept us?
            receiverHandshake: await handshake(env),
            kv: !!env.KV,
            // D1 is the one binding that takes the whole build down and it was
            // not reported here until now. receiverHandshake covers it by
            // accident; this says it outright.
            db: !!env.DB,
            // No email is collected on this build. Stated here so nobody spends
            // an afternoon looking for the field.
            collectsEmail: false,
            collectsPhone: false,
            shopifyStore: !!env.SHOPIFY_STORE,
            shopifyClientId: !!env.SHOPIFY_CLIENT_ID,
            shopifyClientSecret: !!env.SHOPIFY_CLIENT_SECRET,
          });
        }

        if (path === '/api/export') {
          const tokenOk = sameSecret(url.searchParams.get('token'), env.EXPORT_TOKEN || 'gina-bobina-ginabina');
          const sessOk = await sessionOk(env, url.searchParams.get('s'));
          if (!tokenOk && !sessOk) return new Response('unauthorised', { status: 401 });
          // 2026-11-09-b: the My Lappy timer's pull, one race at a time
          if (clean(url.searchParams.get('view'), 20) === 'timer') return json(await timerRows(env, url));
          const out = await exportRows(env, url);
          if (clean(url.searchParams.get('format'), 10) === 'json') {
            return json({ ok: true, columns: out.header,
              rows: out.rows.map((r) => { const o = {}; out.header.forEach((h, i) => { o[h] = r[i]; }); return o; }) });
          }
          return new Response(toCsv(out.header, out.rows), {
            headers: {
              'content-type': 'text/csv; charset=utf-8',
              'content-disposition': 'attachment; filename="' + out.name + '.csv"',
              'cache-control': 'no-store',
            },
          });
        }

        if (path === '/api/config') return json(publicConfig(await getPricing(env)));
        if (path === '/api/lookup') {
          const q = clean(url.searchParams.get('q'));
          if (!q) return json({ ok: false, error: 'Type a name.' });
          return json(await receiverGet(env, 'q=' + encodeURIComponent(q)));
        }

        if (path === '/api/validate-code' && request.method === 'POST') {
          const b = await request.json();
          const code = clean(b.code, 40);
          if (!code) return json({ ok: false, error: 'Type a code.' });
          const v = await receiver(env, { action: 'validate-code', code });
          if (v && v.ok) return json(v);
          const why = {
            not_found: 'That promo code is not one of ours.',
            inactive: 'That promo code is switched off.',
            expired: 'That promo code has expired.',
            exhausted: 'That promo code has been used up.',
          };
          return json({ ok: false, error: why[(v && v.reason) || ''] || 'That code did not work.' });
        }

        if (path === '/api/checkout' && request.method === 'POST') {
          const b = await request.json();
          return json(await checkout(env, b, origin, ndDoorCode(ndCookie(request, ND.door))));
        }

        // ---- Manage my registration ----
        // No session, no password. The emailed token is the whole credential
        // and the receiver is what checks it.
        if (path === '/api/manage/request' && request.method === 'POST') {
          const b = await request.json();
          return json(await receiver(env, { action: 'manage-request', identifier: clean(b.identifier, 120) }));
        }
        // THE MANAGE LINK TRAVELS AS 'link', NEVER AS 'token'. 'token' is the
        // Worker's credential with the receiver and anything else using that
        // name overwrites it — see the note on receiver().
        if (path === '/api/manage/load' && request.method === 'POST') {
          const b = await request.json();
          return json(await receiver(env, { action: 'manage-load', link: clean(b.token, 64) }));
        }
        if (path === '/api/manage/change' && request.method === 'POST') {
          const b = await request.json();
          return json(await receiver(env, {
            action: 'manage-change', link: clean(b.token, 64),
            race: clean(b.race, 4), bib: clean(b.bib, 12),
            wave: clean(b.wave, 10), raceId: clean(b.raceId, 4),
          }));
        }

        // ---- Shopify ----
        // The webhook is the only route Shopify itself calls and it must NEVER
        // be behind anything. It authenticates itself with the HMAC.
        if (path === '/api/shopify/webhook' && request.method === 'POST')
          return shopifyWebhook(env, request);

        // DELETE THESE FIVE BEFORE GO-LIVE.
        if (path === '/api/shopify/diag') return json(await shopifyDiag(env));
        if (path === '/api/shopify/setup') return json(await shopifySetup(env, origin));

        // The last ten times Shopify called the webhook, and what happened.
        // Empty means Shopify has not called at all.
        if (path === '/api/shopify/lastwebhook') {
          let list = [];
          try {
            const raw = env.KV ? await env.KV.get('webhook_trace') : null;
            if (raw) list = JSON.parse(raw);
          } catch (_) { /* an empty trace is an answer too */ }
          return json({ ok: true, count: list.length, hits: list,
            note: list.length ? 'Newest first.'
                              : 'Shopify has not called this webhook since the trace was added. ' +
                                'If an order has been paid since then, check its financial_status on ' +
                                '/api/shopify/orders — a payment sitting at pending never fires orders/paid.' });
        }

        // The last twenty orders Shopify has, with their payment status.
        if (path === '/api/shopify/orders') return json(await shopifyOrders(env));

        // Put a paid order through by hand: /api/shopify/replay?order=1002
        if (path === '/api/shopify/replay') return json(await shopifyReplay(env, url.searchParams.get('order')));

        // ---- Dashboard sign-in ----
        if (path === '/api/auth/password' && request.method === 'POST') {
          const b = await request.json();
          return json(await authPassword(env, b.password));
        }

        // ---- Dashboard ----
        if (path === '/api/dash' && request.method === 'POST') {
          const b = await request.json();
          if (!(await sessionOk(env, b.session)))
            return json({ ok: false, error: 'Your sign-in has expired. Sign in again.' }, 401);

          // Pricing lives in KV, not the Sheet, so it is answered here.
          if (b.action === 'pricing-get') {
            const p = await getPricing(env);
            return json({ ok: true, pricing: p, band: bandNow(p) });
          }
          if (b.action === 'pricing-set') {
            if (!env.KV) return json({ ok: false, error: 'The KV binding is missing on the Worker.' });
            await env.KV.put('pricing', JSON.stringify(b.pricing || {}));
            await receiver(env, { action: 'dash-log', logAction: 'pricing-set',
                                  detail: JSON.stringify(b.pricing || {}) });
            return json({ ok: true });
          }

          if (DASH_ACTIONS.indexOf(b.action) === -1)
            return json({ ok: false, error: 'Unknown action: ' + b.action });
          return json(await receiver(env, b));
        }

        return json({ ok: false, error: 'Unknown endpoint.' }, 404);
      } catch (err) {
        return json({ ok: false, error: String((err && err.message) || err) }, 500);
      }
    }

    // ---- Pages ----
    if (path === '/') return ndEnterPage(request, env, url, ctx);   // 009: notes campaign visits
    if (path === '/lookup') return html(pageLookup());

    if (path === '/embed/lookup') {
      const r = html(pageLookupEmbed());
      if (EMBED_ALLOW.length)
        r.headers.set('content-security-policy', 'frame-ancestors ' + EMBED_ALLOW.join(' '));
      return r;
    }

    if (path === '/manage') return html(pageManage(url.searchParams.get('t') || '', false));

    // The embeddable manage widget. Same code, page furniture off. The link in
    // the confirmation email still points at the Worker's own /manage — change
    // CONFIG.SITE in the RECEIVER if you would rather it landed on Shopify.
    if (path === '/embed/manage') {
      const r = html(pageManage(url.searchParams.get('t') || '', true));
      if (EMBED_ALLOW.length)
        r.headers.set('content-security-policy', 'frame-ancestors ' + EMBED_ALLOW.join(' '));
      return r;
    }

    if (path === '/thanks') return html(pageThanks(
      url.searchParams.get('ref') || '',
      url.searchParams.get('mode') || ''
    ));
    // 009: the new dashboard. The old one is at /dashboard/classic.
    if (path === '/dashboard' || path.startsWith('/dashboard/')) return ndRoute(request, env, url, path, origin);

    return new Response('Not found', { status: 404 });
  },
};


/* ===========================================================================
 * 017 · ILLAWARRA ESCARPMENT TRAVERSE — the demo layer on top of RUN21SYD
 * ===========================================================================
 * Everything above this line is the RUN21SYD (009) Worker with this event's
 * settings: one race (R1, Saturday 30 October 2027), two distances (19 and 6),
 * one wave each, no Shopify (TEST_PAYMENTS true). Its dashboard — Season,
 * Entries, Numbers, Pricing, Discounts, Bank account, Campaigns, Settings — is
 * used exactly as it is, on the same tables (orders, entries, starts,
 * race_config, promo_codes, changelog, ...) in the illawarra-demo D1.
 *
 * Below: the public pages in the Traverse's own look (Sign up, Lookup,
 * Results, a runner's page), the confirmation email, the Race 1 copy, and the
 * front door that sends everything else to the RUN21SYD router.
 *
 * Switched off: Shopify (checkout, webhook, diagnostics), Manage my
 * registration, the embeds, /thanks and the classic dashboard.
 * ======================================================================== */

const IL = {
  name: 'Illawarra Escarpment Traverse', year: '2027',
  dateLong: 'Saturday 30 October 2027', dateShort: 'Saturday 30 October',
  place: 'Illawarra, NSW', sender: 'Shane at 364.digital <shane@364.digital>',
};
const IL_ASSET = 'https://illawarraescarpmenttraverse.au/wp-content/uploads/';
const IL_IMG = {
  logo: '/logo.png',
  logoWebp: IL_ASSET + '2026/05/logo-1.webp',
  hero: IL_ASSET + '2026/06/TrailCrew-02.png',
  c6: IL_ASSET + '2026/06/5-1024x768.webp',
  c19: IL_ASSET + '2026/06/6-1024x768.webp',
};
// Keyed by the RUN21SYD distance id ('19', '6'), which is what entries and starts hold.
const IL_DIST = {
  '6': {
    label: '6KM', start: '10:00am', wave: '10:00', startPlace: 'Hopetoun Park, Bulli Tops',
    cutoff: '2 hours', gain: '~100m', level: 'Moderate', tag: 'Perfect for all levels',
    blurb: 'A stunning shorter course with rolling trails, coastal lookouts, and a rewarding finish.',
    gear: ['1 litre of water', 'Snake bandage (7.5cm × 2.3m)', 'Space blanket'], img: IL_IMG.c6,
  },
  '19': {
    label: '19KM', start: '7:00am', wave: '07:00', startPlace: 'Stanwell Park Beach Reserve',
    cutoff: '5 hours', gain: '~700m', level: 'Hard', tag: 'Built for adventure',
    blurb: 'A challenging climb through escarpment trails, forests, and ridgelines with unbeatable views.',
    gear: ['1 litre of water', 'Mobile phone', 'Two portions of food', 'Snake bandage (7.5cm × 2.3m)', 'Space blanket'], img: IL_IMG.c19,
  },
};
const IL_ORDER = ['19', '6'];
const IL_FROM_R1 = { '21': '19', '10': '6', '5': '6' };
const IL_COUNTRIES = [
  ['AU', '61'], ['NZ', '64'], ['UK', '44'], ['US', '1'], ['CA', '1'], ['IE', '353'], ['ZA', '27'],
  ['SG', '65'], ['HK', '852'], ['IN', '91'], ['CN', '86'], ['JP', '81'], ['KR', '82'], ['PH', '63'],
  ['ID', '62'], ['MY', '60'], ['TH', '66'], ['VN', '84'], ['FR', '33'], ['DE', '49'], ['IT', '39'],
  ['ES', '34'], ['NL', '31'], ['BR', '55'], ['MX', '52'], ['FJ', '679'], ['WS', '685'], ['TO', '676'],
];
const IL_SURNAMES = [
  'Harper', 'Whitlock', 'Delaney', 'Moreton', 'Calloway', 'Ashby', 'Brennan', 'Carrington', 'Dalton', 'Ellery',
  'Fairbairn', 'Garnett', 'Hollis', 'Iredale', 'Jarvis', 'Kendrick', 'Langford', 'Mercer', 'Norland', 'Oakes',
  'Pemberton', 'Quinlan', 'Radford', 'Sherwood', 'Tolland', 'Upton', 'Vance', 'Wakefield', 'Yardley', 'Ainslie',
  'Bellamy', 'Corbett', 'Drummond', 'Everett', 'Fenwick', 'Galloway', 'Hastings', 'Ingram', 'Keating', 'Lockhart',
  'Marlowe', 'Nesbitt', 'Ogilvie', 'Prescott', 'Rowntree', 'Stanton', 'Thornton', 'Varley', 'Whitfield', 'Ashworth',
  'Blackwood', 'Chandler', 'Dempsey', 'Elliston', 'Forsyth', 'Gresham', 'Holloway', 'Kingsley', 'Lennox', 'Maddox',
  'Northcott', 'Pryce', 'Rutherford', 'Sinclair', 'Talbot', 'Underwood', 'Westbrook', 'Bramley', 'Colville', 'Darby',
];

function ilEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function ilHtml(s, status) { return new Response(s, { status: status || 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } }); }
function ilTidy(s) {
  s = String(s || '').trim().replace(/\s+/g, ' ');
  if (s && (s === s.toUpperCase() || s === s.toLowerCase())) s = s.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
  return s;
}
function ilTime(ms) {
  if (!ms && ms !== 0) return '';
  const s = Math.round(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h + ':' + String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0');
}
async function ilPrices(env) {
  const p = await getPricing(env), band = bandNow(p);
  const out = {};
  IL_ORDER.forEach((d) => { out[d] = priceFor(p, d, '1', band); });
  return out;
}

// ------------------------------------------------------------------ SETUP
// Tables come from the D1 schema (same as RUN21SYD's, distances 19 and 6),
// plus results and meta for this demo. Race 1 is copied in once.
let IL_READY = false;
async function ilReady(env) {
  if (IL_READY) return;
  if (!env.DB) throw new Error('The D1 binding DB (illawarra-demo) is missing.');
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS results (bib INTEGER PRIMARY KEY, time_ms INTEGER, status TEXT NOT NULL, from_race TEXT, thumb TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS snaps (key TEXT PRIMARY KEY, bib INTEGER, read TEXT, at INTEGER NOT NULL)'),
  ]);
  const seeded = await env.DB.prepare("SELECT v FROM meta WHERE k = 'seeded_r1'").first();
  if (!seeded) await ilSeed(env);
  IL_READY = true;
}

// RUN21SYD Race 1 → this event. Orders keep their real order dates and labels;
// distances 21 → 19, 10 and 5 → 6; surnames scrambled; no email, no mobile;
// bibs kept so the photos still match. Both RUN21SYD databases are only read.
async function ilSeed(env) {
  if (!env.REG_DB || !env.TIMING_DB) throw new Error('REG_DB and TIMING_DB bindings are needed to copy Race 1 in.');
  const ts = nowTs();
  const reg = (await env.REG_DB.prepare(
    "SELECT bib, distance, fname, gender, age_group, payment_ref, order_label, method, ordered_at FROM v_rows WHERE race_code = 'R1' AND status = 'active' AND bib IS NOT NULL ORDER BY bib"
  ).all()).results || [];
  const pr = await ilPrices(env);
  const orders = {};
  for (const r of reg) {
    const d = IL_FROM_R1[r.distance]; if (!d) continue;
    const o = orders[r.payment_ref] || (orders[r.payment_ref] = { label: r.order_label, method: r.method === 'card' || r.method === 'comp' ? r.method : 'test', at: r.ordered_at, cents: 0 });
    o.cents += cents(pr[d]);
  }
  const st = [];
  for (const ref in orders) {
    const o = orders[ref];
    st.push(env.DB.prepare('INSERT OR IGNORE INTO orders (payment_ref, order_label, method, buyer_email, currency, goods_cents, amount_cents, ordered_at, created_at, notes) VALUES (?,?,?,NULL,?,?,?,?,?,?)')
      .bind(ref, o.label, o.method, 'AUD', o.cents, o.method === 'comp' ? 0 : o.cents, o.at, o.at, 'RUN21SYD Race 1 example data'));
  }
  for (const r of reg) {
    const d = IL_FROM_R1[r.distance]; if (!d) continue;
    st.push(env.DB.prepare('INSERT OR IGNORE INTO entries (id, payment_ref, distance, pass, fname, lname, gender, age_group, email, phone_e164, protection, price_cents, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,NULL,?,?,?,?)')
      .bind(r.bib, r.payment_ref, d, '1', ilTidy(r.fname), IL_SURNAMES[r.bib % IL_SURNAMES.length], r.gender || null, r.age_group || null, '', 'standard', cents(pr[d]), r.ordered_at, r.ordered_at));
    st.push(env.DB.prepare("INSERT OR IGNORE INTO starts (entry_id, race_code, bib, distance, wave, status, created_at, updated_at) VALUES (?, 'R1', ?, ?, ?, 'active', ?, ?)")
      .bind(r.bib, r.bib, d, IL_DIST[d].wave, r.ordered_at, r.ordered_at));
  }
  // Results and a photo for each runner from the My Lappy Race 1 timing.
  const tm = (await env.TIMING_DB.prepare(
    `SELECT e.bib, e.race_id, e.dq, COALESCE(e.net_ms, e.gun_time_ms) AS t, (e.finish_ms IS NOT NULL) AS fin,
       (e.start_ms IS NOT NULL OR e.finish_ms IS NOT NULL) AS seen, COALESCE(e.hero_frame, x.frame_id) AS frame
     FROM tm_entries e LEFT JOIN (
       SELECT bib, frame_id FROM (
         SELECT r.bib, r.frame_id, ROW_NUMBER() OVER (PARTITION BY r.bib ORDER BY r.taken_ms DESC) AS rn
         FROM tm_reads r JOIN tm_frames f ON f.id = r.frame_id
         WHERE f.r2_key IS NOT NULL AND COALESCE(r.ignored, 0) = 0 AND r.orphan IS NULL) WHERE rn = 1
     ) x ON x.bib = e.bib`
  ).all()).results || [];
  for (const r of tm) {
    let status = 'DNS';
    if (r.dq) status = 'DQ'; else if (r.fin && r.t) status = 'FIN'; else if (r.seen) status = 'DNF';
    st.push(env.DB.prepare('INSERT OR IGNORE INTO results (bib, time_ms, status, from_race, thumb) VALUES (?,?,?,?,?)')
      .bind(parseInt(r.bib, 10), status === 'FIN' ? r.t : null, status, r.race_id, r.dq ? null : (r.frame || null)));
  }
  for (let i = 0; i < st.length; i += 80) await env.DB.batch(st.slice(i, i + 80));
  await env.DB.prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('seeded_r1', ?)").bind(String(ts)).run();
}

// ------------------------------------------------------------------ SIGN UP
function ilPhone(dial, raw) {
  dial = String(dial || '').replace(/\D/g, '');
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.charAt(0) === '+') { const d0 = s.replace(/\D/g, ''); return d0.length >= 7 ? '+' + d0 : ''; }
  let d = s.replace(/\D/g, '');
  if (d.indexOf('00') === 0) { d = d.slice(2); return d.length >= 7 ? '+' + d : ''; }
  if (d.charAt(0) === '0') d = d.slice(1);
  else if (dial && d.indexOf(dial) === 0 && d.length - dial.length >= 7) d = d.slice(dial.length);
  if (d.length < 6) return '';
  return '+' + dial + d;
}

// The entry goes through RUN21SYD's own writeOrder as a test order: same
// tables, same bib allocation (next number after the highest in R1), so it
// shows up on every dashboard screen at once.
async function ilEnter(env, request, b) {
  const dist = IL_DIST[b.distance] ? b.distance : null;
  const fname = cleanName(b.fname), lname = cleanName(b.lname);
  const gender = GENDERS.indexOf(b.gender) >= 0 ? b.gender : null;
  const age = AGE_GROUPS.indexOf(b.age) >= 0 ? b.age : null;
  const email = clean(b.email, 120).toLowerCase();
  const phone = ilPhone(b.dial, b.phone);
  if (!dist) return { ok: false, error: 'Choose a distance.' };
  if (!fname || !lname) return { ok: false, error: 'Type a first name and a last name.' };
  if (!gender) return { ok: false, error: 'Choose a gender.' };
  if (!age) return { ok: false, error: 'Choose an age group.' };
  if (!phone) return { ok: false, error: 'Type a mobile number.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, error: 'Type an email address we can send your confirmation to.' };
  const price = (await ilPrices(env))[dist];
  // Saved as a normal order (method card, labelled DEMO-) so it counts on the
  // dashboard's sales screens, which leave test orders out. Nothing is charged.
  const ref = 'DEMO-' + crypto.randomUUID().replace(/-/g, '').slice(0, 16).toUpperCase();
  const label = 'DEMO-' + ref.slice(5, 11);
  const door = ndDoorCode(ndCookie(request, ND.door));
  const w = await writeOrder(env, {
    paymentRef: ref, order: label, method: 'card', notes: 'Demo sign-up on illawarra.364.digital. Nothing charged.', buyerEmail: email, buyerPhone: phone, currency: 'AUD',
    amount: price, door: door || '',
    entries: [{ raceId: dist, pass: '1', races: ['R1'], price, protection: 'standard', protectAmt: 0,
      participant: { firstName: fname, lastName: lname, gender, ageGroup: age, wave: IL_DIST[dist].wave } }],
  });
  if (!w || !w.ok) return { ok: false, error: (w && w.error) || 'The entry did not save.' };
  if (door) { try { await ndCartStart(env, ref, door, { entries: [{ participant: { firstName: fname, lastName: lname } }] }, { total: price }, ref); } catch (_) { /* campaigns never stop an entry */ } }
  const row = await one(env, 'SELECT s.bib FROM starts s JOIN entries e ON e.id = s.entry_id WHERE e.payment_ref = ?', [ref]);
  const bib = row ? row.bib : null;
  const mail = await ilMail(env, { bib, dist, fname, lname, email, age });
  return { ok: true, bib, distance: dist, fname, email, emailed: mail.ok, emailNote: mail.note };
}

// The race number as Unbounded digit images. Each digit is h px tall on a 600-wide
// screen and shrinks with the email on a phone (max-width as a share of the row).
// Alt text keeps the number readable with images off.
function ilBibDigits(bib, h) {
  const ds = String(bib).split('').filter((c) => IL_DIGITS[c]);
  const total = ds.reduce((a, c) => a + IL_DIGITS[c].w, 0) || 1;
  return ds.map((c) => {
    const w = Math.round(IL_DIGITS[c].w * h / 200);
    const share = Math.floor(IL_DIGITS[c].w / total * 70);   // the whole number never wider than ~70% of the bib
    return '<img src="https://illawarra.364.digital/bibdigit/' + c + '.png" width="' + w + '" alt="' + c + '" style="display:inline-block;width:' + w + 'px;max-width:' + share + '%;height:auto;border:0;margin:0 1%;font-size:40px;color:#0A0804;vertical-align:bottom">';
  }).join('');
}

async function ilMail(env, e) {
  if (!env.RESEND_API_KEY) return { ok: false, note: 'Email is not switched on for this demo yet (RESEND_API_KEY not set).' };
  const d = IL_DIST[e.dist];
  const gear = d.gear.map((g) => '<li style="margin:0 0 4px">' + ilEsc(g) + '</li>').join('');
  const row = (k, v, first) => `<tr><td style="padding:11px 14px;${first ? '' : 'border-top:1px solid #e4e1da;'}font-size:14px;white-space:nowrap">${k}</td><td style="padding:11px 14px;${first ? '' : 'border-top:1px solid #e4e1da;'}font-size:14px;text-align:right"><strong>${v}</strong></td></tr>`;
  // 2.8: heavy type only (no narrow Bebas) and sizes that read on a 600-wide email and a phone.
  const H = "font-family:'Arial Black','Arial Bold',Arial,Helvetica,sans-serif;font-weight:900";
  const L = 'font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.5px;color:#6b6f69;text-transform:uppercase';
  const hole = '<span style="display:inline-block;width:12px;height:12px;border-radius:6px;background:#ECE9E4;border:1px solid #c9c2b4"></span>';
  const bib = `<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:4px solid #222921;border-collapse:separate">
<tr><td style="background:#222921;padding:10px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td style="${H};color:#CCA976;font-size:13px;letter-spacing:1px;line-height:1.3">${ilEsc(IL.name.toUpperCase())} ${IL.year}</td>
<td align="right" style="${H};color:#ECE9E4;font-size:13px;letter-spacing:1px;line-height:1.3;padding-left:10px">${ilEsc(IL.dateShort.replace('Saturday ', 'Sat ').toUpperCase())}</td>
</tr></table></td></tr>
<tr><td style="padding:8px 10px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="left">${hole}</td><td align="right">${hole}</td></tr></table></td></tr>
<tr><td align="center" style="padding:0 10px 4px;font-size:0;line-height:0">${ilBibDigits(e.bib, 96)}</td></tr>
<tr><td align="center" style="${H};color:#222921;font-size:24px;line-height:1.2;padding:8px 14px 12px">${ilEsc((e.fname + ' ' + e.lname).toUpperCase())}</td></tr>
<tr><td style="padding:0 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:3px solid #CCA976"><tr>
<td width="50%" align="center" style="padding:12px 4px 4px;border-right:1px solid #e4e1da"><div style="${L}">Distance</div>
<div style="${H};color:#0A0804;font-size:26px;line-height:1.2">${d.label}</div></td>
<td width="50%" align="center" style="padding:12px 4px 4px"><div style="${L}">Age group</div>
<div style="${H};color:#0A0804;font-size:26px;line-height:1.2">${ilEsc(e.age || '—')}</div></td>
</tr></table></td></tr>
<tr><td style="padding:4px 10px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="left">${hole}</td><td align="right">${hole}</td></tr></table></td></tr>
<tr><td style="background:#CCA976;height:8px;line-height:8px;font-size:0">&nbsp;</td></tr>
</table>`;
  const body = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#ECE9E4;font-family:Arial,Helvetica,sans-serif;color:#222921">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ECE9E4;padding:16px 0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff">
<tr><td style="background:#222921;padding:18px 22px"><img src="https://illawarra.364.digital/logo.png" alt="${ilEsc(IL.name)}" width="92" height="60" style="display:block;width:92px;height:60px;border:0"></td></tr>
<tr><td style="padding:22px 22px 18px">
<div style="${H};font-size:22px;color:#0A0804;line-height:1.2">YOU'RE IN, ${ilEsc(e.fname.toUpperCase())}</div>
<div style="width:48px;height:3px;background:#CCA976;margin:12px 0 2px"></div>
<p style="font-size:15px;line-height:1.55;margin:10px 0 0">Thanks for entering the ${ilEsc(IL.name)} ${IL.year}. Here is your race number.</p>
</td></tr>
<tr><td style="padding:0">${bib}</td></tr>
<tr><td style="padding:22px 22px 6px">
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border:1px solid #e4e1da;margin:0 0 18px">
${row('Date', IL.dateLong, true)}${row('Start', d.start + ', ' + ilEsc(d.startPlace))}${row('Cut-off', d.cutoff)}
</table>
<div style="${H};font-size:15px;color:#0A0804;margin:0 0 8px">MANDATORY GEAR FOR THE ${d.label}</div>
<ul style="font-size:14px;line-height:1.5;margin:0 0 18px;padding-left:20px">${gear}</ul>
<p style="font-size:14px;line-height:1.55;margin:0 0 8px">Bib pickup opens one hour before your start at the start area. Both courses finish at Hopetoun Park, Bulli Tops.</p>
</td></tr>
<tr><td style="padding:16px 22px 22px;font-size:12px;line-height:1.5;color:#6b6f69;border-top:1px solid #eee">This is a 364 Digital demonstration entry. Nothing has been charged.</td></tr>
</table></td></tr></table></body></html>`;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + env.RESEND_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ from: IL.sender, to: [e.email], subject: "You're in — " + IL.name + ' ' + IL.year + ' · Race number ' + e.bib, html: body }),
    });
    return res.ok ? { ok: true, note: '' } : { ok: false, note: 'The email did not send (Resend said ' + res.status + ').' };
  } catch (_) { return { ok: false, note: 'The email did not send.' }; }
}

// ------------------------------------------------------------------ LOOKUP + RESULTS
const IL_ROWS = `SELECT s.bib, e.fname, e.lname, s.distance, e.gender, e.age_group, r.status, r.time_ms, r.thumb,
  (SELECT n.key FROM snaps n WHERE n.bib = s.bib ORDER BY n.at DESC LIMIT 1) AS snap
  FROM starts s JOIN entries e ON e.id = s.entry_id LEFT JOIN results r ON r.bib = s.bib
  WHERE s.race_code = 'R1' AND s.status = 'active'`;

async function ilLookupApi(env, q) {
  q = String(q || '').trim().toLowerCase();
  if (!q) return { rows: [] };
  const rows = await all(env, IL_ROWS + " AND (LOWER(e.fname || ' ' || e.lname) LIKE ? OR LOWER(e.lname) LIKE ? OR CAST(s.bib AS TEXT) = ?) ORDER BY e.lname, e.fname LIMIT 40",
    ['%' + q + '%', '%' + q + '%', q]);
  return { rows: rows.map((r) => ({
    bib: r.bib, name: r.fname + ' ' + r.lname, distance: (IL_DIST[r.distance] || {}).label || r.distance,
    gender: r.gender || '', age: r.age_group || '', status: r.status || 'ENTERED',
    time: r.status === 'FIN' ? ilTime(r.time_ms) : '', photo: r.snap ? '/snap/' + r.snap : (r.thumb ? '/photo/' + r.bib + '/' + r.thumb : ''),
  })) };
}

async function ilRanked(env) {
  const rows = await all(env, IL_ROWS);
  const out = {};
  for (const d of IL_ORDER) {
    const fin = rows.filter((r) => r.distance === d && r.status === 'FIN').sort((a, b) => a.time_ms - b.time_ms);
    const g = {}, ag = {};
    fin.forEach((r, i) => {
      r.place = i + 1; g[r.gender] = (g[r.gender] || 0) + 1; r.gPlace = g[r.gender];
      const k = r.gender + '|' + r.age_group; ag[k] = (ag[k] || 0) + 1; r.agPlace = ag[k];
    });
    out[d] = { finishers: fin, dnf: rows.filter((r) => r.distance === d && r.status === 'DNF').sort((a, b) => a.lname.localeCompare(b.lname)), genderCount: g,
      entered: rows.filter((r) => r.distance === d && !r.status).sort((a, b) => a.bib - b.bib) };   // 2.9: signed up, race not started
  }
  return out;
}

async function ilResultsApi(env) {
  const r = await ilRanked(env), out = {};
  for (const d of IL_ORDER) out[d] = {
    finishers: r[d].finishers.map((x) => ({ bib: x.bib, name: x.fname + ' ' + x.lname, gender: x.gender || '', age: x.age_group, time: ilTime(x.time_ms), place: x.place, gPlace: x.gPlace })),
    dnf: r[d].dnf.map((x) => ({ bib: x.bib, name: x.fname + ' ' + x.lname })),
    entered: r[d].entered.map((x) => ({ bib: x.bib, name: x.fname + ' ' + x.lname, age: x.age_group || '', photo: x.snap ? '/snap/' + x.snap : '' })),
  };
  return { distances: out };
}

async function ilRunnerApi(env, bib) {
  bib = parseInt(bib, 10);
  const e = await one(env, IL_ROWS + ' AND s.bib = ?', [bib]);
  if (!e) return { ok: false, error: 'No runner with that race number.' };
  const d = (await ilRanked(env))[e.distance] || { finishers: [], genderCount: {} };
  const me = d.finishers.find((x) => x.bib === bib);
  let photos = [], hero = null;
  if (env.TIMING && e.status && e.status !== 'DQ') {
    try {
      const res = await env.TIMING.fetch('https://timing/api/public/photos/' + bib);
      if (res.ok) {
        const j = await res.json();
        photos = (j.photos || []).map((p) => ({ src: '/photo/' + bib + '/' + p.id, point: p.point || '', at: p.at }));
        if (j.hero) hero = '/photo/' + bib + '/' + j.hero;
      }
    } catch (_) { /* photos are a bonus */ }
  }
  if (!hero && photos.length) hero = photos[photos.length - 1].src;
  // 2.4: a photo taken with the Camera page is their hero, and first in the list.
  if (e.snap) { hero = '/snap/' + e.snap; photos.unshift({ src: hero, point: '', at: 0 }); }
  return {
    ok: true, bib, name: e.fname + ' ' + e.lname, fname: e.fname, distance: (IL_DIST[e.distance] || {}).label || e.distance,
    gender: e.gender || '', age: e.age_group || '', status: e.status || 'ENTERED', time: me ? ilTime(me.time_ms) : '',
    place: me ? me.place : null, of: d.finishers.length, gPlace: me ? me.gPlace : null, gOf: me ? d.genderCount[e.gender] : null,
    agPlace: me ? me.agPlace : null, photos, hero,
  };
}

async function ilPhoto(env, bib, frame) {
  if (!env.TIMING) return new Response('Photos are not connected', { status: 404 });
  const res = await env.TIMING.fetch('https://timing/api/public/photo/' + bib + '/' + encodeURIComponent(frame));
  if (!res.ok) return new Response('Not found', { status: 404 });
  return new Response(res.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=86400' } });
}

// The logo as a cropped PNG (Gmail mangles their .webp). Stored once in meta.
const IL_CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' };
async function ilLogoUpload(env, request) {
  const have = await env.DB.prepare("SELECT 1 AS ok FROM meta WHERE k = 'logo_png'").first();
  if (have) return new Response(JSON.stringify({ ok: false, error: 'Logo already stored' }), { status: 409, headers: IL_CORS });
  const buf = new Uint8Array(await request.arrayBuffer());
  if (buf.length < 100 || buf.length > 400000 || [0x89, 0x50, 0x4e, 0x47].some((x, i) => buf[i] !== x)) return new Response(JSON.stringify({ ok: false, error: 'Not a PNG' }), { status: 400, headers: IL_CORS });
  let bin = '';
  for (let i = 0; i < buf.length; i += 8192) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
  await env.DB.prepare("INSERT INTO meta (k, v) VALUES ('logo_png', ?)").bind(btoa(bin)).run();
  IL_LOGO = null;
  return new Response(JSON.stringify({ ok: true, bytes: buf.length }), { headers: { ...IL_CORS, 'content-type': 'application/json' } });
}
let IL_LOGO = null;
async function ilLogo(env) {
  if (!IL_LOGO) {
    const r = await env.DB.prepare("SELECT v FROM meta WHERE k = 'logo_png'").first();
    if (!r) return Response.redirect(IL_IMG.logoWebp, 302);
    IL_LOGO = Uint8Array.from(atob(r.v), (c) => c.charCodeAt(0));
  }
  return new Response(IL_LOGO, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=3600' } });
}

async function ilHealth(env) {
  const n = await one(env, "SELECT COUNT(*) AS n, SUM(o.payment_ref LIKE 'DEMO-%') AS demo, MAX(s.bib) AS last FROM starts s JOIN entries e ON e.id = s.entry_id JOIN orders o ON o.payment_ref = e.payment_ref WHERE s.race_code = 'R1'");
  return { build: BUILD, base: 'RUN21SYD 009 ' + BASE_BUILD, db: !!env.DB, kv: !!env.KV, timingDb: !!env.TIMING_DB, regDb: !!env.REG_DB,
    photos: !!env.TIMING, email: !!env.RESEND_API_KEY, dashPassword: !!env.DASH_PASSWORD, camera: !!env.SNAPS, reader: !!env.ANTHROPIC_API_KEY,
    entries: n ? n.n : 0, demo: n ? (n.demo || 0) : 0, lastBib: n ? n.last : null };
}

// Campaign visits, the same way RUN21SYD's entry page notes them (?door=).
async function ilSignUpResponse(request, env, url, ctx) {
  const res = ilHtml(ilSignUp(await ilPrices(env)));
  let sid = ndCookie(request, ND.visit);
  if (!/^[a-f0-9]{32}$/.test(sid)) {
    sid = crypto.randomUUID().replace(/-/g, '');
    res.headers.append('set-cookie', ND.visit + '=' + sid + '; Path=/; Max-Age=31536000; SameSite=Lax; Secure');
  }
  const door = ndDoorFrom(url);
  if (door) {
    res.headers.append('set-cookie', ND.door + '=' + door + '; Path=/; Max-Age=2592000; SameSite=Lax; Secure');
    const job = ndLogVisit(env, sid, door);
    if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
  }
  return res;
}

const IL_CSS = `
:root{--green:#222921;--gold:#CCA976;--stone:#ECE9E4;--ink:#0A0804;--text:#222921;--muted:#5d625b;--line:#e4e1da;--white:#fff}
*{box-sizing:border-box}html,body{margin:0}
body{font-family:Poppins,system-ui,sans-serif;color:var(--text);background:#fff;font-size:15px;line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:inherit}img{max-width:100%;display:block}
.wrap{max-width:1180px;margin:0 auto;padding:0 28px}
.bebas,h1,h2,h3,.btn,.nav a{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;text-transform:uppercase}
h1,h2,h3{margin:0;line-height:1.05}
.rule{width:66px;height:3px;background:var(--gold);margin:18px 0 22px}
header.top{background:var(--green);position:sticky;top:0;z-index:20}
header.top .wrap{display:flex;align-items:center;justify-content:space-between;height:74px}
header.top .logo img{height:58px;margin-top:0;position:relative;z-index:2}
.nav{display:flex;gap:30px}
.nav a{color:var(--gold);text-decoration:none;font-size:18px;letter-spacing:1px;padding:6px 0;border-bottom:2px solid transparent}
.nav a.on,.nav a:hover{border-bottom-color:var(--gold)}
.btn{display:inline-flex;align-items:center;gap:10px;font-size:20px;letter-spacing:1px;border-radius:3px;padding:12px 22px;text-decoration:none;cursor:pointer;border:2px solid var(--gold);line-height:1}
.btn-gold{background:var(--gold);color:var(--green)}
.btn-outline{background:transparent;color:var(--gold)}
.btn-line{background:#fff;color:#000;border-width:1px}
.btn:disabled{opacity:.55;cursor:default}
.hero{position:relative;min-height:560px;display:flex;align-items:center;background:var(--green) center/cover no-repeat;border-bottom:3px solid var(--gold)}
.hero:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,24,19,.78) 0%,rgba(20,24,19,.35) 55%,rgba(20,24,19,.1) 100%)}
.hero .wrap{position:relative;width:100%}
.hero h1{color:var(--stone);font-size:clamp(48px,7.4vw,85px);letter-spacing:2px;max-width:640px}
.hero p{color:var(--stone);font-size:19px;font-weight:500;margin:0 0 26px;line-height:1.55}
.hero .btns{display:flex;gap:16px;flex-wrap:wrap}
.strip{background:var(--green)}
.strip .wrap{display:grid;grid-template-columns:repeat(3,1fr)}
.strip .it{display:flex;align-items:center;gap:18px;justify-content:center;padding:30px 12px;border-left:1px solid var(--gold)}
.strip .it:first-child{border-left:0}
.strip svg{width:40px;height:40px;fill:var(--gold);flex:none}
.strip b{display:block;font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;color:var(--stone);font-size:26px;letter-spacing:3px;line-height:1.1}
.strip span{color:var(--stone);font-size:13px;text-transform:uppercase}
.band{padding:70px 0}
.band.alt{background:#f7f6f3}
.h-dark{color:var(--ink);font-size:32px;letter-spacing:4px}
.lead{max-width:760px;font-size:15px}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:10px}
.card{border:1px solid var(--line);background:#fff}
.card .pic{position:relative;aspect-ratio:4/3;background:#ddd center/cover}
.card .pic span{position:absolute;left:0;bottom:0;background:var(--green);color:#fff;padding:8px 14px;font-size:17px}
.card .in{padding:24px 26px}
.card .tag{color:var(--gold);font-family:'Bebas Neue',Impact,sans-serif;letter-spacing:3px;font-size:20px}
.card .loc{font-weight:600;font-size:14px;margin:2px 0 10px}
.facts{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line);margin-top:16px}
.facts div{padding:12px 4px 0;font-size:12px;color:var(--muted);text-transform:uppercase}
.facts b{display:block;font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;color:var(--ink);font-size:22px;letter-spacing:1px}
.sched{list-style:none;margin:0;padding:0;max-width:760px}
.sched li{display:flex;gap:22px;padding:14px 0;border-bottom:1px solid var(--line)}
.sched li b{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:22px;letter-spacing:1px;min-width:120px;color:var(--ink)}
.form{max-width:760px}
.step{margin:0 0 30px}
.step h3{font-size:22px;letter-spacing:3px;color:var(--ink);margin-bottom:12px}
.choices{display:flex;flex-wrap:wrap;gap:10px}
.choice{font-family:'Bebas Neue',Impact,sans-serif;font-size:20px;letter-spacing:1px;background:#fff;border:1px solid #cfcac0;border-radius:3px;padding:12px 20px;cursor:pointer;color:var(--ink)}
.choice.on{background:var(--green);border-color:var(--green);color:var(--gold)}
.dist{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.dist .choice{text-align:left;padding:18px 20px;display:block}
.dist .choice small{display:block;font-family:Poppins,sans-serif;font-size:13px;letter-spacing:0;text-transform:none;color:var(--muted);margin-top:4px}
.dist .choice.on small{color:var(--stone)}
.dist .price{float:right;font-size:28px}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
label.f{display:block;font-size:13px;font-weight:600;margin:0 0 6px}
input.t{width:100%;font:inherit;font-size:16px;padding:13px 14px;border:1px solid #cfcac0;border-radius:3px;background:#fff;color:var(--ink)}
input.t:focus,.phone:focus-within{outline:2px solid var(--gold);outline-offset:0;border-color:var(--gold)}
.phone{display:flex;border:1px solid #cfcac0;border-radius:3px;background:#fff}
.phone select{font:inherit;font-size:15px;border:0;border-right:1px solid #cfcac0;background:#f7f6f3;padding:0 10px;border-radius:3px 0 0 3px;color:var(--ink)}
.phone input{border:0;flex:1;font:inherit;font-size:16px;padding:13px 14px;background:transparent;outline:0;min-width:0}
.hint{font-size:12px;color:var(--muted);margin-top:6px;min-height:18px}
.err{background:#fbefe9;border:1px solid #e9c2ae;color:#7a2e10;padding:12px 16px;border-radius:3px;margin:0 0 16px;display:none}
.total{display:flex;align-items:center;justify-content:space-between;gap:16px;border-top:1px solid var(--line);padding-top:22px;flex-wrap:wrap}
.total .amt{font-family:'Bebas Neue',Impact,sans-serif;font-size:34px;letter-spacing:1px;color:var(--ink)}
.total small{display:block;font-size:12px;color:var(--muted)}
.done{display:none;background:var(--green);color:var(--stone);padding:38px 36px;max-width:760px}
.done h2{color:var(--stone);font-size:40px;letter-spacing:2px}
.done .bib{font-family:'Unbounded','Bebas Neue',Impact,sans-serif;font-weight:800;color:var(--gold);font-size:84px;line-height:1.05;letter-spacing:0;margin:10px 0 6px}
.done p{margin:0 0 10px}
.search{max-width:760px}
.search input{font-size:18px}
.list{max-width:760px;margin-top:18px}
.list a{display:flex;align-items:center;gap:18px;padding:14px 16px;border:1px solid var(--line);margin-bottom:-1px;text-decoration:none;background:#fff}
.list a:hover{background:#f7f6f3}
.list .b{font-family:'Bebas Neue',Impact,sans-serif;font-size:26px;color:var(--green);min-width:64px}
.list .n{flex:1;font-weight:600}
.list .n small{display:block;font-weight:400;color:var(--muted);font-size:13px}
.list .d{font-family:'Bebas Neue',Impact,sans-serif;font-size:20px;letter-spacing:1px;color:var(--gold)}
.tabs{display:flex;gap:10px;margin:0 0 20px;flex-wrap:wrap}
table.res{width:100%;border-collapse:collapse;max-width:900px}
table.res th{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:17px;letter-spacing:2px;text-align:left;color:var(--gold);background:var(--green);padding:10px 12px}
table.res td{padding:11px 12px;border-bottom:1px solid var(--line);font-size:14px}
table.res tr.rw{cursor:pointer}table.res tr.rw:hover td{background:#f7f6f3}
table.res td.p{font-family:'Bebas Neue',Impact,sans-serif;font-size:22px;color:var(--ink);width:56px}
table.res td.tm{font-family:'Bebas Neue',Impact,sans-serif;font-size:22px;letter-spacing:1px;text-align:right}
.runner-hero{position:relative;min-height:420px;background:var(--green) center 28%/cover;display:flex;align-items:flex-end;border-bottom:3px solid var(--gold)}
.runner-hero:before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(20,24,19,.85) 0%,rgba(20,24,19,.2) 60%)}
.runner-hero .wrap{position:relative;width:100%;padding-bottom:34px}
.runner-hero h1{color:var(--stone);font-size:clamp(40px,6vw,72px);letter-spacing:2px}
.runner-hero .sub{color:var(--gold);font-family:'Bebas Neue',Impact,sans-serif;font-size:24px;letter-spacing:3px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid var(--line);max-width:900px}
.stats div{padding:20px;border-left:1px solid var(--line)}.stats div:first-child{border-left:0}
.stats small{display:block;font-size:12px;text-transform:uppercase;color:var(--muted)}
.stats b{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:34px;color:var(--ink);letter-spacing:1px}
.gal{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:900px}
.gal button{border:0;padding:0;background:#ddd;cursor:pointer;aspect-ratio:1;overflow:hidden;position:relative}
.gal img{width:100%;height:100%;object-fit:cover}
.gal span{position:absolute;left:0;bottom:0;background:rgba(34,41,33,.85);color:var(--stone);font-size:11px;padding:3px 8px}
.viewer{position:fixed;inset:0;background:rgba(10,12,10,.92);display:none;align-items:center;justify-content:center;z-index:50;padding:20px}
.viewer img{max-height:88vh;max-width:96vw}
.viewer .x{position:absolute;top:16px;right:18px}
footer.foot{background:var(--green);color:var(--stone);padding:34px 0;font-size:13px}
footer.foot .wrap{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap}
footer.foot img{height:56px}
footer.foot a{color:var(--gold)}
.demo{background:var(--gold);color:var(--green);text-align:center;font-size:12px;padding:6px 10px;letter-spacing:.5px}

.snap{padding:40px 0 70px}
.snap p{max-width:560px}
.snap-go{font-size:30px;padding:26px 34px;margin:10px 0 18px;width:100%;max-width:480px;justify-content:center}
.snap-state{font-weight:600;min-height:24px;margin-bottom:14px}
.snap-prev{max-width:480px;width:100%;margin-bottom:14px;border:1px solid var(--line)}
.nores{max-width:900px;border:1px solid var(--line);border-left:6px solid var(--gold);padding:22px 24px;font-size:20px;color:var(--ink)}
.nores b{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:34px;letter-spacing:1px;margin-right:8px}
.nores span{display:block;font-size:14px;color:var(--muted);margin-top:4px}
.lk-hero{position:relative;background:var(--green) center 40%/cover no-repeat;border-bottom:3px solid var(--gold);padding:90px 0 70px}
.lk-hero:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,24,19,.85) 0%,rgba(20,24,19,.55) 60%,rgba(20,24,19,.35) 100%)}
.lk-hero .wrap{position:relative}
.lk-hero h1{color:var(--stone);font-size:clamp(44px,6vw,72px);letter-spacing:2px}
.lk-hero p{color:var(--stone);font-size:17px;font-weight:500;margin:0 0 22px}
.lk-box{display:flex;align-items:center;gap:14px;background:#fff;border-radius:3px;max-width:680px;padding:0 18px;border:2px solid var(--gold)}
.lk-box svg{width:22px;height:22px;fill:var(--gold);flex:none}
.lk-box input{flex:1;border:0;outline:0;font:inherit;font-size:20px;padding:18px 0;background:transparent;color:var(--ink);min-width:0}
.lk-cnt{font-family:'Bebas Neue',Impact,sans-serif;font-size:22px;letter-spacing:2px;color:var(--ink);margin:0 0 16px;min-height:26px}
.lk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:20px}
.lk-card{display:flex;flex-direction:column;border:1px solid var(--line);background:#fff;text-decoration:none;transition:transform .15s,box-shadow .15s}
.lk-card:hover{transform:translateY(-3px);box-shadow:0 12px 28px rgba(34,41,33,.14)}
.lk-pic{aspect-ratio:4/3;background:#ddd center/cover no-repeat;border-bottom:3px solid var(--gold)}
.lk-pic.none{background:var(--green);display:flex;align-items:center;justify-content:center}
.lk-pic.none span{font-family:'Bebas Neue',Impact,sans-serif;color:var(--gold);font-size:64px;letter-spacing:2px}
.lk-body{padding:16px 18px 18px;display:flex;flex-direction:column;flex:1}
.lk-top{display:flex;justify-content:space-between;align-items:center}
.lk-bib{font-family:'Unbounded','Bebas Neue',Impact,sans-serif;font-weight:800;font-size:22px;color:var(--green);letter-spacing:0}
.lk-dist{font-family:'Bebas Neue',Impact,sans-serif;font-size:16px;letter-spacing:2px;background:var(--green);color:var(--gold);padding:3px 10px;border-radius:3px}
.lk-name{font-weight:600;font-size:17px;color:var(--ink);margin-top:4px;line-height:1.3}
.lk-meta{font-size:13px;color:var(--muted)}
.lk-time{font-family:'Bebas Neue',Impact,sans-serif;font-size:30px;letter-spacing:1px;color:var(--ink);margin-top:10px}
.lk-time.dim{color:var(--muted);font-size:22px}
.lk-go{margin-top:auto;padding-top:10px;font-family:'Bebas Neue',Impact,sans-serif;font-size:17px;letter-spacing:1px;color:var(--gold)}
.lk-empty{border:1px dashed #cfcac0;padding:28px;max-width:680px}
.lk-empty b{display:block;font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:24px;letter-spacing:2px;color:var(--ink)}
.lk-empty a{color:var(--green);font-weight:600}
@media(max-width:820px){.lk-hero{padding:60px 0 48px}.lk-box input{font-size:17px}}

.dash-wrap{max-width:1240px;margin:0 auto;padding:30px 28px 60px}
.dash-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:22px}
.dash-head h1{font-size:40px;letter-spacing:3px;color:var(--ink)}
.dash-head small{display:block;color:var(--muted);font-size:13px}
.tiles{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin-bottom:18px}
.tile{background:var(--green);color:var(--stone);padding:16px 16px 14px}
.tile small{display:block;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:var(--gold)}
.tile b{display:block;font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:44px;line-height:1.05;letter-spacing:1px}
.tile span{font-size:13px;opacity:.8}
.dash-row{display:grid;grid-template-columns:1fr 2fr;gap:18px;margin-bottom:26px}
.panel{border:1px solid var(--line);background:#fff;padding:20px 22px}
.panel h3{font-size:22px;letter-spacing:3px;color:var(--ink);margin-bottom:12px}
.dist-line{display:flex;align-items:baseline;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--line)}
.dist-line b{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:28px;color:var(--ink)}
.dist-line span{font-size:13px;color:var(--muted)}
.chart svg{width:100%;height:190px;display:block}
.chart .ax{font-size:11px;color:var(--muted);display:flex;justify-content:space-between;margin-top:6px}
.dash-tools{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
.dash-tools input{flex:1;min-width:220px}
table.ent{width:100%;border-collapse:collapse}
table.ent th{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;font-size:16px;letter-spacing:2px;text-align:left;color:var(--gold);background:var(--green);padding:9px 10px;position:sticky;top:74px}
table.ent td{padding:10px;border-bottom:1px solid var(--line);font-size:14px}
table.ent tr.rw{cursor:pointer}table.ent tr.rw:hover td{background:#f7f6f3}
table.ent td.b{font-family:'Bebas Neue',Impact,sans-serif;font-size:20px;color:var(--green)}
.pill{display:inline-block;font-size:11px;padding:2px 8px;border-radius:3px;background:var(--gold);color:var(--green);font-weight:600;margin-left:6px}
.drawer{position:fixed;top:0;right:0;bottom:0;width:min(420px,100%);background:#fff;box-shadow:-12px 0 32px rgba(0,0,0,.18);z-index:40;transform:translateX(105%);transition:transform .2s;overflow:auto}
.drawer.on{transform:none}
.drawer .pic{aspect-ratio:4/3;background:var(--green) center/cover}
.drawer .in{padding:22px 24px}
.drawer h2{font-size:36px;letter-spacing:2px;color:var(--ink)}
.drawer dl{display:grid;grid-template-columns:120px 1fr;gap:8px 12px;font-size:14px;margin:16px 0}
.drawer dt{color:var(--muted)}.drawer dd{margin:0;font-weight:600;word-break:break-word}
.login{max-width:420px;margin:70px auto;padding:34px;border:1px solid var(--line)}
@media(max-width:1000px){.tiles{grid-template-columns:repeat(3,1fr)}.dash-row{grid-template-columns:1fr}}
@media(max-width:600px){.tiles{grid-template-columns:repeat(2,1fr)}table.ent .hide{display:none}}
@media(max-width:820px){
 .nav{gap:16px}.nav a{font-size:16px}header.top .logo img{height:48px;margin-top:0}
 .strip .wrap{grid-template-columns:1fr}.strip .it{border-left:0;border-top:1px solid rgba(204,169,118,.5);justify-content:flex-start}.strip .it:first-child{border-top:0}
 .cards,.dist,.row2{grid-template-columns:1fr}.facts{grid-template-columns:repeat(2,1fr)}
 .stats{grid-template-columns:1fr 1fr}.stats div:nth-child(3){border-left:0}.gal{grid-template-columns:repeat(2,1fr)}
 .hero{min-height:480px}.band{padding:50px 0}
 table.res .hide{display:none}
}
@media(max-width:520px){.wrap{padding:0 18px}.nav{gap:12px}.nav a{font-size:15px}header.top .logo img{height:42px;margin-top:0}}
`;

const IL_ICON = {
  map: '<svg viewBox="0 0 576 512"><path d="M408 120c0 54.6-73.1 151.9-105.2 192c-7.7 9.6-22 9.6-29.6 0C241.1 271.9 168 174.6 168 120C168 53.7 221.7 0 288 0s120 53.7 120 120zm8 80.4c3.5-6.9 6.7-13.8 9.6-20.6c.5-1.2 1-2.5 1.5-3.7l116-46.4C558.9 123.4 576 135 576 152V422.8c0 9.8-6 18.6-15.1 22.3L416 503V200.4zM137.6 138.3c2.4 14.1 7.2 28.3 12.8 41.5c2.9 6.8 6.1 13.7 9.6 20.6V451.8L32.9 502.7C17.1 509 0 497.4 0 480.4V209.6c0-9.8 6-18.6 15.1-22.3l122.6-49zM327.8 332c13.9-17.4 35.7-45.7 56.2-77V504.3L192 449.4V255c20.5 31.3 42.3 59.6 56.2 77c20.5 25.6 59.1 25.6 79.6 0zM288 152a40 40 0 1 0 0-80 40 40 0 1 0 0 80z"/></svg>',
  peak: '<svg viewBox="0 0 576 512"><path d="M256 32c12.5 0 24.1 6.4 30.8 17L503.4 394.4c5.6 8.9 8.6 19.2 8.6 29.7c0 30.9-25 55.9-55.9 55.9H55.9C25 480 0 455 0 424.1c0-10.5 3-20.8 8.6-29.7L225.2 49c6.6-10.6 18.3-17 30.8-17zm65 192L256 120 193 224l15.8 18.4c6.1 7.1 17.1 7.1 23.2 0L256 214.8l24 27.6c6.1 7.1 17.1 7.1 23.2 0L321 224z"/></svg>',
  cal: '<svg viewBox="0 0 448 512"><path d="M128 0c17.7 0 32 14.3 32 32V64H288V32c0-17.7 14.3-32 32-32s32 14.3 32 32V64h48c26.5 0 48 21.5 48 48v48H0V112C0 85.5 21.5 64 48 64H96V32c0-17.7 14.3-32 32-32zM0 192H448V464c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V192zm64 80v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H80c-8.8 0-16 7.2-16 16zm128 0v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H208c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H336zM64 400v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H80c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H208zm112 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H336c-8.8 0-16 7.2-16 16z"/></svg>',
};

function ilShell(title, body, on, script) {
  const nav = [['/', 'Sign up'], ['/lookup', 'Lookup'], ['/results', 'Results']]
    .map(([h, t]) => `<a href="${h}" class="${on === h ? 'on' : ''}">${t}</a>`).join('');
  return `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" type="image/svg+xml" href="/favicon.svg">
<title>${ilEsc(title)} · ${ilEsc(IL.name)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Poppins:wght@400;500;600&family=Unbounded:wght@800&display=swap" rel="stylesheet">
<style>${IL_CSS}</style></head><body>
<header class="top"><div class="wrap"><a class="logo" href="/"><img src="/logo.png" alt="${ilEsc(IL.name)}"></a><nav class="nav">${nav}</nav></div></header>
${body}
<footer class="foot"><div class="wrap"><img src="/logo.png" alt=""><div>${ilEsc(IL.name)} · ${IL.dateLong} · ${ilEsc(IL.place)}<br>Registration, timing and photos by 364 Digital. Demonstration site — nothing is charged.</div></div></footer>
${script ? '<script>' + script + '</script>' : ''}
</body></html>`;
}

// ---- Sign up
function ilSignUp(PR) {
  const card = (k) => {
    const d = IL_DIST[k];
    const price = PR[k];
    return `<div class="card"><div class="pic" style="background-image:url('${d.img}')"><span class="bebas">${d.label}</span></div><div class="in">
<div class="tag">${ilEsc(d.tag)}</div><div class="loc">${ilEsc(d.startPlace)}</div><p style="margin:0">${ilEsc(d.blurb)}</p>
<div class="facts"><div><b>$${price}</b>Entry</div><div><b>${d.start}</b>Start</div><div><b>${d.cutoff}</b>Cut-off</div><div><b>${d.gain}</b>Climb</div></div></div></div>`;
  };
  const distBtn = (k) => {
    const d = IL_DIST[k];
    return `<button type="button" class="choice" data-dist="${k}"><span class="price">$${PR[k]}</span>${d.label}<small>${d.start} start · ${ilEsc(d.startPlace)} · ${d.level}</small></button>`;
  };
  const ageBtns = AGE_GROUPS.map((a) => `<button type="button" class="choice" data-age="${a}">${a}</button>`).join('');
  const gBtns = ['Male', 'Female', 'X'].map((g) => `<button type="button" class="choice" data-gender="${g}">${g}</button>`).join('');
  const dial = IL_COUNTRIES.map(([c, n]) => `<option value="${n}">${c} +${n}</option>`).join('');
  const body = `
<section class="hero" style="background-image:url('${IL_IMG.hero}')"><div class="wrap">
<h1>${ilEsc(IL.name)} ${IL.year}</h1><div class="rule"></div>
<p>Where the ocean meets the ridge.<br>Two courses. One unforgettable day.<br>A community adventure for every runner.</p>
<div class="btns"><a class="btn btn-gold" href="#enter">Sign up</a><a class="btn btn-outline" href="/results">Race results</a></div>
</div></section>
<section class="strip"><div class="wrap">
<div class="it">${IL_ICON.map}<div><b>Two courses</b><span>6KM &amp; 19KM</span></div></div>
<div class="it">${IL_ICON.peak}<div><b>Coast to ridge</b><span>Ocean views. Ridge trails.<br>Pure Illawarra.</span></div></div>
<div class="it">${IL_ICON.cal}<div><b>${IL.dateShort.split(' ')[0]}</b><span>${IL.dateShort.split(' ').slice(1).join(' ')} ${IL.year}</span></div></div>
</div></section>
<section class="band"><div class="wrap">
<h2 class="h-dark">Choose your adventure</h2><div class="rule"></div>
<p class="lead">From a fast and scenic 6km to a rugged 19km adventure, there's a course for every runner. Both events finish together at Hopetoun Park, Bulli Tops. The event is capped because of the trail location.</p>
<div class="cards">${card('6')}${card('19')}</div>
</div></section>
<section class="band alt"><div class="wrap">
<h2 class="h-dark">Race day</h2><div class="rule"></div>
<ul class="sched">
<li><b>6:00am</b><span>19KM bib pickup opens at Stanwell Park Beach Reserve</span></li>
<li><b>7:00am</b><span>19KM start</span></li>
<li><b>9:00am</b><span>6KM bib pickup opens at Hopetoun Park</span></li>
<li><b>10:00am</b><span>6KM start · finish village opens</span></li>
<li><b>11:00am</b><span>Presentations</span></li>
<li><b>12:00pm</b><span>Course cut-off for both distances</span></li>
<li><b>1:00pm</b><span>Finish village closes</span></li>
</ul>
<p class="lead" style="margin-top:22px">Early bib pickup at Coast To Mountain on the Thursday and Friday before. Your entry includes your bib, timing chip and finisher medal. Prizes for 1st, 2nd and 3rd female and male in each distance.</p>
</div></section>
<section class="band" id="enter"><div class="wrap">
<h2 class="h-dark">Sign up</h2><div class="rule"></div>
<div class="form" id="form">
<div class="err" id="err"></div>
<div class="step"><h3>1. Your distance</h3><div class="dist">${IL_ORDER.map(distBtn).join('')}</div>
<div class="hint" id="gear"></div></div>
<div class="step"><h3>2. Who is running</h3>
<div class="row2"><div><label class="f" for="fn">First name</label><input class="t" id="fn" autocomplete="given-name"></div>
<div><label class="f" for="ln">Last name</label><input class="t" id="ln" autocomplete="family-name"></div></div></div>
<div class="step"><h3>3. Gender</h3><div class="choices">${gBtns}</div></div>
<div class="step"><h3>4. Age group</h3><div class="choices">${ageBtns}</div></div>
<div class="step"><h3>5. Contact</h3>
<label class="f" for="ph">Mobile</label><div class="phone"><select id="dial" aria-label="Country code">${dial}</select><input id="ph" inputmode="tel" autocomplete="tel-national" placeholder="0412 345 678"></div>
<div class="hint" id="phint"></div>
<label class="f" for="em" style="margin-top:14px">Email</label><input class="t" id="em" type="email" autocomplete="email">
<div class="hint">Your confirmation and race number are sent here.</div></div>
<div class="total"><div><div class="amt" id="amt">$0</div><small>Demonstration: no payment is taken.</small></div>
<button class="btn btn-gold" id="go" type="button">Sign up</button></div>
</div>
<div class="done" id="done"></div>
</div></section>`;
  const script = `
var GEAR=${JSON.stringify(Object.fromEntries(Object.entries(IL_DIST).map(([k, d]) => [k, { label: d.label, price: PR[k], gear: d.gear, start: d.start, place: d.startPlace }])))};
var S={distance:null,gender:null,age:null};
function $(i){return document.getElementById(i);}
function pick(attr,key){document.querySelectorAll('['+attr+']').forEach(function(b){b.addEventListener('click',function(){
 document.querySelectorAll('['+attr+']').forEach(function(x){x.classList.remove('on');});b.classList.add('on');S[key]=b.getAttribute(attr);
 if(key==='distance'){var g=GEAR[S.distance];$('amt').textContent='$'+g.price;$('gear').textContent='Mandatory gear: '+g.gear.join(', ')+'.';}
});});}
pick('data-dist','distance');pick('data-gender','gender');pick('data-age','age');
function e164(dial,raw){var s=String(raw||'').trim();if(!s)return'';if(s.charAt(0)==='+'){var d0=s.replace(/\\D/g,'');return d0.length>=7?'+'+d0:'';}
 var d=s.replace(/\\D/g,'');if(d.indexOf('00')===0){d=d.slice(2);return d.length>=7?'+'+d:'';}
 if(d.charAt(0)==='0')d=d.slice(1);else if(dial&&d.indexOf(dial)===0&&d.length-dial.length>=7)d=d.slice(dial.length);
 if(d.length<6)return'';return'+'+dial+d;}
function ph(){var v=e164($('dial').value,$('ph').value);$('phint').textContent=v?'We will save this as '+v:'';}
$('ph').addEventListener('input',ph);$('dial').addEventListener('change',ph);
$('go').addEventListener('click',function(){
 var b=$('go');$('err').style.display='none';b.disabled=true;b.textContent='Signing up…';
 fetch('/api/enter',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({distance:S.distance,gender:S.gender,age:S.age,fname:$('fn').value,lname:$('ln').value,dial:$('dial').value,phone:$('ph').value,email:$('em').value})})
 .then(function(r){return r.json();}).then(function(j){
  if(!j.ok){$('err').textContent=j.error||'Something went wrong.';$('err').style.display='block';b.disabled=false;b.textContent='Sign up';return;}
  var g=GEAR[j.distance];
  $('form').style.display='none';var d=$('done');d.style.display='block';
  d.innerHTML='<h2>You\\'re in, '+ilEsc(j.fname)+'</h2><div class="rule"></div><p class="bebas" style="color:var(--gold);letter-spacing:3px;font-size:20px;margin:0">Race number</p><div class="bib">'+j.bib+'</div>'+
  '<p>'+g.label+' · ${IL.dateLong} · '+g.start+' start, '+ilEsc(g.place)+'</p>'+
  '<p>'+(j.emailed?'Your confirmation is on its way to <strong>'+ilEsc(j.email)+'</strong>.':ilEsc(j.emailNote||'No email was sent.'))+'</p>'+
  '<div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:22px"><a class="btn btn-gold" href="/lookup?q='+j.bib+'">Find my entry</a><a class="btn btn-outline" href="/">Sign up someone else</a></div>';
  d.scrollIntoView({behavior:'smooth',block:'start'});
 }).catch(function(){$('err').textContent='Could not reach the server. Try again.';$('err').style.display='block';b.disabled=false;b.textContent='Sign up';});
});
function ilEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
`;
  return ilShell('Sign up', body, '/', script);
}

// ---- Lookup (1.2: photo banner, photo cards)
function ilLookup() {
  const body = `<section class="lk-hero" style="background-image:url('${IL_IMG.c19}')"><div class="wrap">
<h1>Find an entry</h1><div class="rule"></div>
<p>Search by name or race number. Results appear as you type.</p>
<div class="lk-box"><svg viewBox="0 0 512 512" aria-hidden="true"><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg>
<input id="q" placeholder="Type a name or race number" autocomplete="off" autofocus></div>
</div></section>
<section class="band" style="padding-top:44px"><div class="wrap">
<div class="lk-cnt" id="cnt"></div>
<div class="lk-grid" id="list"></div>
<div class="lk-empty" id="empty"><b>Start typing</b><span>Try a first name like <a href="#" data-try="Lucy">Lucy</a> or <a href="#" data-try="Sam">Sam</a>, or a race number like <a href="#" data-try="1081">1081</a>.</span></div>
</div></section>`;
  const script = `
var q=document.getElementById('q'),list=document.getElementById('list'),cnt=document.getElementById('cnt'),empty=document.getElementById('empty'),seq=0;
function ilEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function card(r){
 var pic=r.photo?'<div class="lk-pic" style="background-image:url(\\''+r.photo+'\\')"></div>':'<div class="lk-pic none"><span>'+r.bib+'</span></div>';
 var res=r.status==='FIN'?'<div class="lk-time">'+r.time+'</div>':r.status==='DNF'?'<div class="lk-time dim">DNF</div>':'<div class="lk-time dim">Entered</div>';
 return '<a class="lk-card" href="/results/'+r.bib+'">'+pic+'<div class="lk-body"><div class="lk-top"><span class="lk-bib">'+r.bib+'</span><span class="lk-dist">'+r.distance+'</span></div>'+
  '<div class="lk-name">'+ilEsc(r.name)+'</div><div class="lk-meta">'+ilEsc([r.gender,r.age].filter(Boolean).join(' · '))+'</div>'+res+'<div class="lk-go">View &rarr;</div></div></a>';}
function go(){var v=q.value.trim(),my=++seq;history.replaceState(null,'',v?'/lookup?q='+encodeURIComponent(v):'/lookup');
 if(!v){list.innerHTML='';cnt.textContent='';empty.style.display='block';return;}
 empty.style.display='none';
 fetch('/api/lookup?q='+encodeURIComponent(v)).then(function(r){return r.json();}).then(function(j){if(my!==seq)return;
  cnt.textContent=j.rows.length?(j.rows.length+(j.rows.length===40?'+':'')+(j.rows.length===1?' entry':' entries')+' found'):'Nobody found for “'+v+'”';
  list.innerHTML=j.rows.map(card).join('');});}
q.addEventListener('input',go);
document.querySelectorAll('[data-try]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();q.value=a.dataset.try;go();q.focus();});});
var pre=new URLSearchParams(location.search).get('q');if(pre){q.value=pre;go();}
`;
  return ilShell('Lookup', body, '/lookup', script);
}

// ---- Results
function ilResults() {
  const tabs = IL_ORDER.map((d, i) => `<button type="button" class="choice${i === 0 ? ' on' : ''}" data-tab="${d}">${IL_DIST[d].label}</button>`).join('');
  const body = `<section class="band"><div class="wrap">
<h1 class="h-dark">Results</h1><div class="rule"></div>
<div class="tabs">${tabs}<input class="t" id="f" placeholder="Filter by name" style="max-width:260px;margin-left:auto"></div>
<div id="out"><p>Loading…</p></div>
</div></section>`;
  const script = `
var D=null,T='${IL_ORDER[0]}';
function ilEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function draw(){if(!D)return;var f=document.getElementById('f').value.trim().toLowerCase(),d=D.distances[T];
 var rows=d.finishers.filter(function(r){return !f||r.name.toLowerCase().indexOf(f)>=0||String(r.bib)===f;});
 var h='<table class="res"><thead><tr><th>Place</th><th>Name</th><th class="hide">Bib</th><th class="hide">Gender</th><th class="hide">Age</th><th style="text-align:right">Time</th></tr></thead><tbody>'+
 rows.map(function(r){return '<tr class="rw" data-bib="'+r.bib+'"><td class="p">'+r.place+'</td><td><strong>'+ilEsc(r.name)+'</strong></td><td class="hide">'+r.bib+'</td><td class="hide">'+r.gender+' '+r.gPlace+'</td><td class="hide">'+ilEsc(r.age||'')+'</td><td class="tm">'+r.time+'</td></tr>';}).join('')+'</tbody></table>';
 var en=(d.entered||[]).filter(function(r){return !f||r.name.toLowerCase().indexOf(f)>=0||String(r.bib)===f;});
 var eh=en.length?'<p class="bebas" style="font-size:22px;letter-spacing:2px;margin:0 0 8px">Entered · race not started</p><div class="lk-grid" style="margin-bottom:30px">'+en.map(function(r){return '<a class="lk-card" href="/results/'+r.bib+'">'+(r.photo?'<div class="lk-pic" style="background-image:url(\\''+r.photo+'\\')"></div>':'<div class="lk-pic none"><span>'+r.bib+'</span></div>')+'<div class="lk-body"><div class="lk-top"><span class="lk-bib">'+r.bib+'</span><span class="lk-dist">'+(T==='19'?'19KM':'6KM')+'</span></div><div class="lk-name">'+ilEsc(r.name)+'</div><div class="lk-meta">'+ilEsc(r.age)+'</div><div class="lk-time dim">No results yet</div></div></a>';}).join('')+'</div>':'';
 h=eh+h;
 var dn=d.dnf.filter(function(r){return !f||r.name.toLowerCase().indexOf(f)>=0;});
 if(dn.length)h+='<p class="bebas" style="font-size:20px;letter-spacing:2px;margin:28px 0 6px">Did not finish</p><p>'+dn.map(function(r){return '<a href="/results/'+r.bib+'">'+ilEsc(r.name)+'</a>';}).join(' · ')+'</p>';
 document.getElementById('out').innerHTML=rows.length||dn.length||en.length?h:'<p>Nobody matches.</p>';}
document.querySelectorAll('[data-tab]').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('[data-tab]').forEach(function(x){x.classList.remove('on');});b.classList.add('on');T=b.dataset.tab;draw();});});
document.getElementById('f').addEventListener('input',draw);
document.getElementById('out').addEventListener('click',function(e){var tr=e.target.closest('tr[data-bib]');if(tr)location.href='/results/'+tr.dataset.bib;});
fetch('/api/results').then(function(r){return r.json();}).then(function(j){D=j;draw();});
`;
  return ilShell('Results', body, '/results', script);
}

// ---- One runner
function ilRunner(bib) {
  const body = `<section class="runner-hero" id="hero"><div class="wrap"><div class="sub" id="sub">Race number ${ilEsc(bib)}</div><h1 id="nm">Loading…</h1></div></section>
<section class="band"><div class="wrap">
<div class="stats" id="stats"></div>
<h2 class="h-dark" style="margin-top:46px" id="ph-h">Photos</h2><div class="rule"></div>
<div class="gal" id="gal"></div>
<p style="margin-top:34px"><a class="btn btn-line" href="/results">All results &rarr;</a></p>
</div></section>
<div class="viewer" id="vw"><button class="btn btn-gold x" id="vx" type="button">Close</button><img id="vi" alt=""></div>`;
  const script = `
function ilEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
fetch('/api/runner/${ilEsc(bib)}').then(function(r){return r.json();}).then(function(j){
 if(!j.ok){document.getElementById('nm').textContent=j.error;return;}
 document.getElementById('nm').textContent=j.name;
 document.getElementById('sub').textContent=j.distance+' · Race number '+j.bib;
 if(j.hero)document.getElementById('hero').style.backgroundImage="url('"+j.hero+"')";
 var st=j.status==='FIN'?[['Time',j.time],['Overall',j.place+' of '+j.of],[j.gender,j.gPlace+' of '+j.gOf],[j.age||'Age group',j.agPlace?('#'+j.agPlace):'']]
  :j.status==='DNF'?[['Result','DNF'],['Distance',j.distance],['Gender',j.gender],['Age group',j.age]]
  :j.status==='ENTERED'||j.status==='DNS'?[['Status','Entered'],['Distance',j.distance],['Gender',j.gender],['Age group',j.age]]
  :[['Result',j.status],['Distance',j.distance],['Gender',j.gender],['Age group',j.age]];
 if(j.status==='ENTERED'){document.getElementById('stats').outerHTML='<div class="nores"><b>No results yet.</b> Race not started.<span>'+ilEsc([j.distance,j.gender,j.age].filter(Boolean).join(' · '))+'</span></div>';}
 else document.getElementById('stats').innerHTML=st.map(function(s){return '<div><small>'+ilEsc(s[0])+'</small><b>'+ilEsc(s[1]||'–')+'</b></div>';}).join('');
 var g=document.getElementById('gal');
 if(!j.photos.length){document.getElementById('ph-h').style.display='none';g.innerHTML=j.status==='ENTERED'?'':'<p>No photos for this runner.</p>';return;}
 g.innerHTML=j.photos.map(function(p){return '<button type="button" data-src="'+p.src+'"><img loading="lazy" src="'+p.src+'" alt="'+ilEsc(j.name)+'"></button>';}).join('');
 g.addEventListener('click',function(e){var b=e.target.closest('[data-src]');if(!b)return;document.getElementById('vi').src=b.dataset.src;document.getElementById('vw').style.display='flex';});
});
document.getElementById('vx').addEventListener('click',function(){document.getElementById('vw').style.display='none';});
document.getElementById('vw').addEventListener('click',function(e){if(e.target.id==='vw')this.style.display='none';});
`;
  return ilShell('Results', body, '/results', script);
}

// ------------------------------------------------------------------ DASHBOARD › PHOTOS (017-2.2)
// Every Race 1 runner who has photos, with a count, live search and distance
// buttons. Tap a runner to see all their photos; tap a photo to see it large.
async function ilDashPhotos(env) {
  const rows = await all(env, IL_ROWS + ' AND r.thumb IS NOT NULL ORDER BY s.bib');
  let counts = {};
  try {
    const c = (await env.TIMING_DB.prepare(
      'SELECT r.bib, COUNT(DISTINCT r.frame_id) AS n FROM tm_reads r JOIN tm_frames f ON f.id = r.frame_id WHERE f.r2_key IS NOT NULL AND COALESCE(r.ignored, 0) = 0 AND r.orphan IS NULL GROUP BY r.bib'
    ).all()).results || [];
    c.forEach((x) => { counts[String(x.bib)] = x.n; });
  } catch (_) { counts = {}; }
  const data = {
    dists: IL_ORDER.map((d) => ({ id: d, label: IL_DIST[d].label })),
    rows: rows.map((r) => ({ bib: r.bib, name: r.fname + ' ' + r.lname, d: r.distance, dl: (IL_DIST[r.distance] || {}).label || r.distance,
      thumb: '/photo/' + r.bib + '/' + r.thumb, n: counts[String(r.bib)] || 0, time: r.status === 'FIN' ? ilTime(r.time_ms) : (r.status === 'DNF' ? 'DNF' : '') })),
  };
  const total = data.rows.reduce((a, r) => a + r.n, 0);
  const inner =
    '<div class="card" style="display:flex;flex-direction:column;gap:10px">' +
    '<div style="font-size:13px;font-weight:500">' + data.rows.length + ' runners with photos · ' + total.toLocaleString('en-AU') + ' photos from the cameras on course. Each runner only ever sees their own.</div>' +
    '<div class="flex" style="gap:8px;flex-wrap:wrap"><input id="pq" placeholder="Search name or race number" autocomplete="off" style="flex:1;min-width:220px">' +
    '<span id="pd"><button type="button" class="pill on" data-d="">All</button>' + data.dists.map((d) => '<button type="button" class="pill" data-d="' + d.id + '">' + esc(d.label) + '</button>').join('') + '</span></div>' +
    '<div id="pc" style="font-size:12.5px;font-weight:600;color:var(--dim)"></div>' +
    '<div id="pg" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px"></div></div>' +
    '<div id="pv" style="position:fixed;inset:0;background:rgba(15,18,14,.9);z-index:60;display:none;overflow:auto;padding:24px"></div>';
  return ndShell('photos', 'Photos', inner, ndWith(ilDashPhotosScript, data));
}
function ilDashPhotosScript(D) {
  var D_ = '', grid = $('pg'), view = $('pv');
  function draw() {
    var q = $('pq').value.trim().toLowerCase();
    var rows = D.rows.filter(function (r) { return (!D_ || r.d === D_) && (!q || r.name.toLowerCase().indexOf(q) >= 0 || String(r.bib).indexOf(q) === 0); });
    $('pc').textContent = rows.length + ' shown';
    grid.innerHTML = rows.map(function (r) {
      return '<button type="button" data-bib="' + r.bib + '" style="text-align:left;border:1px solid var(--line);background:#fff;padding:0;cursor:pointer;border-radius:3px;overflow:hidden">' +
        '<div style="aspect-ratio:4/3;background:#ddd url(' + r.thumb + ') center/cover"></div>' +
        '<div style="padding:8px 10px"><div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-family:\'Bebas Neue\',Impact,sans-serif;font-size:22px;color:var(--accent)">' + r.bib + '</span>' +
        '<span style="font-size:12px;font-weight:600">' + escH(r.dl) + '</span></div>' +
        '<div style="font-weight:600;font-size:13.5px;line-height:1.3">' + escH(r.name) + '</div>' +
        '<div style="font-size:12px;color:var(--dim)">' + r.n + ' photo' + (r.n === 1 ? '' : 's') + (r.time ? ' · ' + escH(r.time) : '') + '</div></div></button>';
    }).join('');
  }
  function open(bib) {
    view.style.display = 'block';
    view.innerHTML = '<div style="color:#fff">Loading…</div>';
    fetch('/api/runner/' + bib, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      view.innerHTML = '<div style="max-width:1100px;margin:0 auto">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">' +
        '<div style="color:#fff"><div style="font-family:\'Bebas Neue\',Impact,sans-serif;font-size:34px;letter-spacing:1px;line-height:1">' + escH(j.name) + '</div>' +
        '<div style="font-size:13px;opacity:.85">' + escH(j.distance) + ' · Race number ' + j.bib + (j.time ? ' · ' + escH(j.time) : '') + ' · ' + j.photos.length + ' photos</div></div>' +
        '<div class="flex"><a class="b acc" href="/results/' + j.bib + '" target="_blank" rel="noopener">Their page ↗</a><button type="button" class="b plain" id="pvx">Close</button></div></div>' +
        '<img id="pvbig" src="' + (j.hero || (j.photos[0] || {}).src || '') + '" style="display:block;max-width:100%;max-height:62vh;margin:0 auto 14px;border-radius:3px">' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px">' + j.photos.map(function (p) {
          return '<button type="button" data-src="' + p.src + '" style="aspect-ratio:1;border:0;padding:0;cursor:pointer;background:#333 url(' + p.src + ') center/cover;border-radius:3px"></button>'; }).join('') + '</div></div>';
      $('pvx').onclick = function () { view.style.display = 'none'; };
    });
  }
  grid.onclick = function (e) { var b = e.target.closest('[data-bib]'); if (b) open(b.getAttribute('data-bib')); };
  view.onclick = function (e) {
    var t = e.target.closest('[data-src]'); if (t) { $('pvbig').src = t.getAttribute('data-src'); return; }
    if (e.target === view) view.style.display = 'none';
  };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') view.style.display = 'none'; });
  $('pq').addEventListener('input', draw);
  Array.prototype.forEach.call(document.querySelectorAll('#pd .pill'), function (b) {
    b.onclick = function () { Array.prototype.forEach.call(document.querySelectorAll('#pd .pill'), function (x) { x.classList.toggle('on', x === b); }); D_ = b.getAttribute('data-d'); draw(); };
  });
  draw();
}

// ------------------------------------------------------------------ CAMERA (017-2.4)
// /dashboard/snap — on a phone, signed in to the dashboard. Take a photo of a
// race number: Claude reads the number, the photo is kept in R2 (SNAPS) and
// becomes that runner's hero image, and the phone opens their results page.
const IL_MODEL = 'claude-haiku-5-5';
const IL_SNAP_PROMPT = 'This photo shows a person with a race number (bib). Read the race number. ' +
  'Reply with JSON only, like {"bib":"1158"} — digits only. If there are several, give the largest, clearest one. If you cannot see a race number, reply {"bib":""}.';

async function ilReadBib(env, buf) {
  const key = String(env.ANTHROPIC_API_KEY || '').trim();
  if (!key) return { bib: '', error: 'ANTHROPIC_API_KEY is not set on the illawarra Worker.' };
  let bin = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  const body = { model: IL_MODEL, max_tokens: 60, messages: [{ role: 'user', content: [
    { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: btoa(bin) } }, { type: 'text', text: IL_SNAP_PROMPT }] }] };
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.status === 429 || res.status === 529 || res.status >= 500) { await new Promise((r) => setTimeout(r, 1200 * (attempt + 1))); continue; }
    if (!res.ok) return { bib: '', error: 'The number reader said ' + res.status + '.' };
    const data = await res.json();
    const text = (data.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
    const m = text.match(/"bib"\s*:\s*"?(\d*)"?/);
    return { bib: m ? m[1] : (text.match(/\d{3,6}/) || [''])[0] };
  }
  return { bib: '', error: 'The number reader is busy. Try again.' };
}

async function ilSnapBibExists(env, bib) {
  return !!(await one(env, "SELECT 1 AS ok FROM starts WHERE race_code = 'R1' AND status = 'active' AND bib = ?", [parseInt(bib, 10)]));
}

async function ilSnapUpload(env, request) {
  if (!env.SNAPS) return { ok: false, error: 'Photo storage (SNAPS) is not connected.' };
  const buf = await request.arrayBuffer();
  if (buf.byteLength < 1000 || buf.byteLength > 8000000) return { ok: false, error: 'That photo did not come through. Try again.' };
  const key = Date.now() + '-' + crypto.randomUUID().replace(/-/g, '').slice(0, 10);
  await env.SNAPS.put('snaps/' + key + '.jpg', buf, { httpMetadata: { contentType: 'image/jpeg' } });
  const r = await ilReadBib(env, buf);
  if (r.bib && await ilSnapBibExists(env, r.bib)) {
    await env.DB.prepare('INSERT INTO snaps (key, bib, read, at) VALUES (?,?,?,?)').bind(key, parseInt(r.bib, 10), r.bib, Date.now()).run();
    return { ok: true, bib: parseInt(r.bib, 10), url: '/results/' + parseInt(r.bib, 10) };
  }
  await env.DB.prepare('INSERT INTO snaps (key, bib, read, at) VALUES (?,NULL,?,?)').bind(key, r.bib || '', Date.now()).run();
  return { ok: false, key, read: r.bib || '', photo: '/snap/' + key,
    error: r.error || (r.bib ? 'Race number ' + r.bib + ' is not entered in this event.' : 'No race number could be read.') };
}

async function ilSnapAssign(env, b) {
  const key = String(b.key || '').replace(/[^0-9a-z-]/g, '');
  const bib = parseInt(b.bib, 10);
  if (!key || !bib) return { ok: false, error: 'Type a race number.' };
  if (!(await ilSnapBibExists(env, bib))) return { ok: false, error: 'Race number ' + bib + ' is not entered in this event.' };
  await env.DB.prepare('UPDATE snaps SET bib = ?, at = ? WHERE key = ?').bind(bib, Date.now(), key).run();
  return { ok: true, bib, url: '/results/' + bib };
}

async function ilSnapServe(env, key) {
  if (!env.SNAPS) return new Response('Not found', { status: 404 });
  const o = await env.SNAPS.get('snaps/' + key + '.jpg');
  if (!o) return new Response('Not found', { status: 404 });
  return new Response(o.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=86400' } });
}

function ilSnapPage() {
  const body = `<section class="snap"><div class="wrap">
<h1 class="h-dark">Camera</h1><div class="rule"></div>
<p>Photograph a race number. The number is read straight off the photo, the photo becomes that runner's hero image, and their results page opens.</p>
<label class="btn btn-gold snap-go" id="go"><input type="file" accept="image/*" capture="environment" id="cam" hidden>Take a photo</label>
<div class="snap-state" id="st"></div>
<div id="fix" hidden>
<img id="fiximg" alt="" class="snap-prev">
<label class="f" for="fb">Race number</label>
<div style="display:flex;gap:10px"><input class="t" id="fb" inputmode="numeric" autocomplete="off" style="max-width:200px"><button type="button" class="btn btn-gold" id="fgo">Use this number</button></div>
</div>
</div></section>`;
  const script = `
var KEY='';
function $(i){return document.getElementById(i);}
function st(t,bad){$('st').textContent=t;$('st').style.color=bad?'#7a2e10':'';}
function shrink(file){return new Promise(function(ok,no){var img=new Image();img.onload=function(){var m=1600,w=img.naturalWidth,h=img.naturalHeight,s=Math.min(1,m/Math.max(w,h));
 var c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);c.toBlob(function(b){b?ok(b):no();},'image/jpeg',0.86);};
 img.onerror=no;img.src=URL.createObjectURL(file);});}
$('cam').addEventListener('change',function(){var f=this.files&&this.files[0];if(!f)return;$('fix').hidden=true;st('Reading the race number…');
 shrink(f).then(function(b){return fetch('/dashboard/snap/upload',{method:'POST',headers:{'content-type':'image/jpeg'},body:b});})
 .then(function(r){if(r.status===401){location.href='/dashboard';throw 0;}return r.json();}).then(function(j){
  if(j.ok){st('Race number '+j.bib+'. Opening their page…');location.href=j.url;return;}
  KEY=j.key;st(j.error||'Could not read it.',true);$('fiximg').src=j.photo;$('fb').value=j.read||'';$('fix').hidden=false;$('fb').focus();
 }).catch(function(e){if(e!==0)st('That did not work. Try again.',true);});
 this.value='';});
$('fgo').addEventListener('click',function(){fetch('/dashboard/snap/assign',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({key:KEY,bib:$('fb').value})})
 .then(function(r){return r.json();}).then(function(j){if(j.ok){location.href=j.url;}else st(j.error,true);});});
`;
  return ilShell('Camera', body, '/dashboard/snap', script);
}

// 2.7: the digits 0–9 drawn in Unbounded ExtraBold (364 Digital's display font) as
// 200px-tall PNGs. Email apps ignore web fonts, so the race number in the
// confirmation email is built from these, one image per digit.
const IL_DIGITS = {"0": {"w": 219, "png": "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"}, "1": {"w": 116, "png": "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"}, "2": {"w": 198, "png": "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"}, "3": {"w": 201, "png": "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"}, "4": {"w": 210, "png": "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"}, "5": {"w": 192, "png": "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"}, "6": {"w": 201, "png": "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"}, "7": {"w": 185, "png": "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"}, "8": {"w": 210, "png": "iVBORw0KGgoAAAANSUhEUgAAANIAAADICAYAAACd1L+/AAAm6ElEQVR42u19eZRlVX3u9/32OffeGprqpmmgu2lRQGmmZlBkksBzAgEnFI0mxpWs+J5JnhmWyXp5vkTfWs+Y5L0X85bPMWpMjGiMqE8Sp6AxioCAICKCyEwzydRT9Z3O2ft7f9xzu08XVdU1d9U9+1vrrqrqqq6655z97d+wf7/fR0QsFDjNRwJwdWBDSLHaAsaQuLqEmgNSSTUANRlSAKkJqYAagNTMUklOUgYgB9AlkQWgi4CMQNb7N3Y9kJHo0PuWJ7ZnGbYBeBKAL96L9vMxYp4PP2Lq+2MlMljxQr2OjfTYANrhJA4HeZiEg0msgbRG5BoCqwGsJXnwgbwISW0BTxPYDmCboG0Ut4nYBukpEY9JfCwE/1ie4xEATxXkCsXH/uchLolIpP3BAUiKj8ONJNlMC6cJPAbUeoKHQVgP4nCSo7Ndywfgvms+f0/SEwB+AekxkI8CeCgP+lktCzftBh4sSNUtrF2IRBrsa5vKZakBqI0BaTPFBgdsIdyJNJ0kcQuMR3L6BaoZ3L/lfG81g+9xqmuQ5AXcRoVbCd6GhLeG4G8famPHtsLVLNzQ2T6XSKRldC2T7f5DY0C9XccaEi8EeI6JpwN2KojaJL8rTHGPqmbBNc3XNvFbEp4G+QMi3OAVvpskuKO+G62ngXZBroElFQeUPEOjoxjtdLAxMZwN8AyS5xJ8jva95DDFDhxd3pmRbGKyoh9PFgyRh3SjoGu96ToG3NzoYNsOYBw9yzWTZxmJtITk4Rgw1mngIAZ3Miy8iuIFIDdNuMS8RBhGwiwaufovFjFnj1gUEHQDhK92Q/hGrYYHm03sBNBc6aTiCnqfnOBy1UdGsLrbxTqTnW8OFxJ8CY0N7b39GZ6ZeYtYWoQJ1ivZ4woG3U/wm/D4Z5/42xsdbN8BbFuJpOIKeW97XIehIWxQhqNJd4EMFxhxGkkU5OlnkKzsZkQsO2L1yZUCAAmEoKbAb9GHbxjD1UmGhyeQyiYQMhJpDtZnbCRNN3nqQlBvMWJLiTxZ6UZH8qw8VzAUG2ACwEhAEoJ4BXN9JiT+x50OtpYOlZelhVpui87KBGo0cKTkNpvwJpBvNkNakKdbIo7F9ThQpArFukyKVPvtIj9jxm+kzez+kpVaVhaKy5BANpKmJ3qnl5r0JpAvKHKkfbfNRfJUylLVSCAIAdLlXrgi6fobm8Cj2HuQHg40obgMCLRnV0nT9GTndDGF3zPDoROsj4tuW2VjKg/ACDgBCMLXKP2Ndf0PdgO/WA6E4gGuYfMAMJzi5MDkQgK/Yw6bSgRyxSsiQv1kEoFaQagvU/qUq/nrxsfxZIlQvgpESlCUj9RqOM7BLoDxHUYeVSJQEt23iGmQAxCBVAAkfI7SZ5sj/mpsw45i/SxpkS2X2I0zADnWYKw+bq+l4R3O7LRIoIh5EAoEkl58oL8V+Il2O7+u+H6KZ1ZQYLEqnpcCad8sN5LknNTz3UZ7N8n1ADoFeZIYA0XMYXNmn1AGPl/SBSnZyYPuB7CrFFtrJROJ/V1hBDgsSew3afgrM54LwpcO5SKBIuazxvpkyUiuofFi53C0S+xJ73Vvsc6SxXT13CLvFgDgG43kXDr8BZ39Hsmx6MZFLCKhAgBvxhMgXFBL6bJct6NXz1dbrESEW8SEggeARmpvpuGDZnZGqUclunERi10Zk/U2bb4scfYcc8nt3vvHCjKFlUCkWhHgranX+SdGex/JdcW/RTcuYimtkwcgGk4yhBfWErs387q7lPjSciTSnngoTXFiLU0+4GhvI5kWliiNzzfiACUjPMlNAs4347gPummh4ya3wDtAPlzHy0n3ITOeXzppjoeqEQd6gE0G8mASL6slti4b0g/RxfhCkcktJIlqNbzO6D5s5LGFFYpFpRFYRsNtPMkayDOdx3PTmq7Jc2xfCDK5BSTRqxzdR0luiPFQxDJ29QKAQPJ4CM+r1fXvWYad8yWTW4h6ubrDS8y5T1jvgDXGQxErIavnSW5W4LMaQ/pOt+fmubkmIOZDJNc7I8I5Zu7TRm4qSJTEZxWxQkYsBJIn+sB1eb7qaqDTnmsVhJsPiUbS9ESCX6Dx2ZFEESvWMoGnpUnW2rAx/GDHjrm5d26uFQtDwHrV8CHSXlCKiSIiVupEqtObu8LNmcedcxmUY3P8wykb9jaDXYC95T4RESs1AQEAqwD3kVqtdmxplNiiWSQCUK3mLiDt/QWBYrlPxCCQKQe5htDR9Ub4VpZh92yqH9xs28JrtdrxBlxhxNo5WrWIiOXq5mVGbPbC03mu64sSIy6ka0cAGhvDGofwh2ZYX8RFkUQRg0SkVIAn7F3JUHLabLJ3bnbKDu4sM/6vgqnxwDViEMkUCDQsYGR4JHyn00F7JuvcZppgGBnBoQ78g4JAcRBjxKAiAdCl4TK/250y09l5NtPB6CFzZ4C4OGbpIiqSfEiC4x+PjODQmcw3sZlYo+FhrBfxrtJ8uYiIKlill4bMnTOTEck2E6GpkNn5znhmadZcREQVyEQQ7x4exuH7s0o2g9joMBrfUYzMii5dRJXcu64ZT0Hunr8/q7TfGKnbxeEkziqNDo6IqAqcBMj4egCj01kl249blxrca9n7v5FEEdXsX5Je32jsKUCYlUXqu3UHm+FSxQqGCFT2XMmbcTQEd/p07p1Nl2TodPAcEidFtw7LRZM14gBYJQlwxGUl925Wrl3dOXdpdOsWjAjz6ZmZj/5tJOL83TsP4jWNBtZMFSclU5UDrVqF0ayr8xSJNNPFOpkwAafQ+8kB5AJy6BlixZrixWlfvR3PcW9FfjKDg0RhZSvcL1nZkJG1PLjjAb91sk1pynR2nqNB8Pi+yFO8n1MuwsmshRfQgdAGkBHoCnqS4NYgPQhwKxQehGxryPOnCWSdnphAF3s/dkuTaTFhAGcNQB1ArQ7UBTSUpqlZ2OBgm4TwLIBHQjiChqMk1AEkIOrs/b/6FORRJNXkZJIASlsAfGuyscfJVAskz9N1tUSjUjyE3Q952hKahNogWhJ/BuinCvqpwd3WzLIHADyFKcXonmEROMlweJYsk0dvjvVu9FhXSFJnAPCTKUZbp3XgCNXcZgduBrSFxPEADhM4BGCIxKpJlOQjoUrPhORJxSbUnKlFooM/uTBE0Rrt61r1/kF4XAgPQPZP8vphx/vbATw+CVFYasOf6L5NlgXSZCybRteKk8RUEz8PHeA+dP19AL6+D8PS9EQHfwLIi2l4kcRDSYxg3zZsRiIBgE4bA+o7JiHSVDeo0ajzfUb3B8UO6CqeLLDii+1SeAzSvyG4z7bz/JpJRjZPFeMsh9kE5bjKSvFaH6NDib0VhktJ2wzi8NJGGiq8qRaegEz0z2q18PDEaUNTEemgoZpdQbOXVfgG9q6bgIK2Q7qehsub7XB5yVqkJQXulZoZswmavgEAhofT00LIf42wiwkePWHhVNFCZSSSTpaflee4fkYWaQxY063b1aSdUEEiCT19UgvCOBB+lDN8LGvj8gmSNH4pNUqXWMXBimQHGg1sQuB/BexCMz6nwtYpJ5CEkF/W6uKK/cVIBCA/CoeMoxXcffaSCOF2AB9pdcIHS9myvlS9Bvj685Klcu02tgL67TS1LSb9qYiLCAxX1eWX2chk++eku4oE1zNMA7fjziShYAq6Nih9VUGi/plMPx2tCrm2/bkctSzLbm128ssUwp9KeLykP1StBSIcNBlvpiKSgRit0KIp7hG6kj7f7PpXdzqde0pSiXmFM1ah1IeWtLvh/ZB+S9B9JalJVCVzJ86SSMUJeRVSn/2zGS/o462OfwuAJ0tWKJbW9OCLV9rq+i8p929V0L2lJEVVTmYPmowTU1Z/k0RFFlEOIBHCt9PUv6dYFEnFrdD+YqhaO8fVkv4UQnPA48aJRmZ0xhapYnEAJT1Bhffv2oWn9kzdjNgfmdKkPnyVoCsXUy18ucHMJt00bHJzhCCpEm4dgQQhfLLZwfeqGEDPYwPS+Pj4E/L+A5AeIKvh4nmF7ZPFhVMSCb0yCBtg6xQAOEH3EboCQGuu2jgVjpmSdo7rhXB5VWIlkrMikg/CtgE/dPPs+bw/bGa4v3TIGjFzF88AKIB3VWA4jnpdfpgRkXo/PI5AaufAx0sE1NswdkZLNHcXT8ZtgHYNuAcDAsgt7Jpxh+xOwCNMrGQeyEUAM25F7+AxiWSa4y6d8XEJj8ygan1lXyuBkOHh2bSat2X6aUUyePNp40ZsL9jzycR+qkFs7suSBFsnu86piNSVeDO5p7IZA6vUFnRoKaUbCTWXG1nTGpFrB9x7SaRwd7uN8ckMjE01syGEcFMvOzzAFqlXGLQRozgk0mHuFsl7HQZg9WyEuVZmZ7Ru6FfFz3iKUJriFyFg+wBnYlzP3PKseuZOigIBc5v5dgxQd+Kpxj1ncBzQiw0Sb0XvmGRGRBIANJtog7qh1Ek5kLqhzni4eZ5Yas6LmIVr/GiaHkPi3CL97QbXtZPlLlzTr4aZzVy7nQI+2yu5G9jzlV79htNljUbjyIJI0SrNYoHl5s8TeUIRY7oBdeuSAN3ZcLh3LiOLgxS+L6k9wIsrBZCb8RxD/muTDTmJmPK++eE0fb6BfzLgMqiBgCBeMT6O7VNlst30QSSCczyN5HMx4O3FEp5PCw+EgFvjmRL2pxvkG43GkaD/JMnjBrxb1gNKMu/fGQIemq0aRX8R7WLOvyMHunzGeiVUGEvM/d/hmruk5KbEUWR4xnDKfBjDhxP5J0ieNcAu3Z7ZFBJubeR4YK6KfQQQQuJ/qKCHBnyXJgBPcq3Ivxuu228WCyRE9fY96yQF0K0Dx6jR/TSBl1YgpsxJOHh9eBx4eroChf3eBO+xK3H0ZnwFeqU0boAXi0gMi3xxzeGFmdf16N1AN+h1ZNOJEvcnJg3Vkt+1hB8neUoFZoarV6Oqn8vCe/Ic26e7VjeTAeIu0WMALyS4bsDbz1n0KNVBbk4d35CYjeVB15Q2ERvwdov+SK7+uVCoO3d+rWafofEtIA+uyOD9DEAirz9sd3X1/n54RtbFe+xwjh1nfNWAWyWUSEKQq2g8K0n4q87Re68bSudNZVKt9Ou10qt/fWEowZlJmnzQjH9cJJzSiszx6CXWpJvgwp/lOXbt75o504XVaGCTyX0J5GkVOm8pL5p2CNpG4DseuKLb9VdOSMBMtFRaZkW/U80LDxMS21uG4C4DcQmMRxE4qIIxYQdAPc90Wdf7L87kOXI2u3St5i5xxn/m3kxNVYPwdggaB3iLqGsS4JrdHX8NJhmuXo6/ZqGxNFeCTGdhJ/39Iym25GZnAzzHgDNAricwVOGD6d5EVekfWx3/W8Ce2GjhiASAjZq9yzl7byH3UkOEL0TDMkCPUboD4F2AfhZoPyPze4uh6wvhbs4VoyMpjgqJO5biZknHEjhW5LElYbI0PsqeFpiku738q7td3DHTEjnO9mGuAtbmdfdhI9+gYpRVvP+TWpdQeuWC7qV0D8B7gvQYiRaB3SGgaeRuT+w275tGtHJD0zk0m000AYwXD7g2ChyUNzAUAoYTYTi4pOGkkSCMyjRiwrCEEZodJOjZFJ4r4BiSqyfEQfF8bIpx1RIUcl3U8f5fZ7OBcS5y6WmKLYlz/4/gcyou9zFfwTJN49ppGhW92X4egRll6VKv8J87nfChhfavpyRTo5GcR+EKEodEMkUMwJBQ56U/73T8fy9INSt32s31oCrPw/0u4Y0EL2JvTniIu2DECo2LnKS/aM+RRPPpHxEA8173uYQ3E3wF9w7dj2SKWElqjJT0P1sd/+7SuIFZJ3bcPN+I81731hP+SOTLCKyKuqMRWEHTtbz0v9s9Evn5ZEfdArDaZV73kO4qB50C8oh9qgMiIpbhAbuAcYTw39rd8N6FODx3C/TmXAjhsczrc864GuRJ3FfJOxIqYvmQSLor5HhrOw+Xo3d8M+9RCm6Bx9f63Ourjnic5OlF3BStU8RyIBABNIMPV7a74Ze9dAuKDumF+CNuEYK3mg+60VxypcFvErmRQD1ap4gDdFZXrDfdJ/Hd7a7/LwB2FWt/weR73GKpFHjvn8y8Pp8keATAMQQPjRLzEUuYjbNiOupTov882+HNLR++i96mHhZ6MhaXoKuyA+DgRoPvNdmrQW7AxHL1iIgFJFCxW3elcBPF9zW7/l9KfVaLIiLnlkCbNQHQznP8i6NuAO1wQnWQYyUih2ilIuZBnh6BCApoSrpN1EfbnfD2zOv2wgp5LOJ8xqVauOz3/APA0BDOgHe/A8OZBJ/LnrzKREJFUkVgOjmZsiGQtI3AT3Lpi91u+Dh6E1GT0oa+ZM1eS4F+C3MXvbHIJ6V0bxdxJshjCBxUCqJ8iVCRVNHyqJSsstI6uVcKdyqEz7Uz/AP2jgxj4cZpqbsmDxihABxar9urCVxA8gSCm0tWCqXSDcaYqnLkCcVa4Z4OReFxQncKuF7kl9rt/LoDRaDlUmpfTkigsFKnpi65RMAZgI6meBSt10CoOLIRlZO6KDZUCY8BugfEzxDwjdZa/zU8uqcjOS25cDrQffwHmlD91vU9shlDCc6E2QtBngZyA6QjQW4gMBqX2cDbo0cAbQX0kMA7Idxsqf/+7t34xYS42y8HAQQusxlqVnL59rkxtZq7xAFvEHGBkYfGlTbg2QTpRkhfDt3wpS5w5yShQVIa4qnlNFnmQM5QQzm/PzqKdcrclgA9F+BRBI8VtAngRkKHgjH3UAGTlEF4RMBWAPeJvAM+3GNwdzaz7LYJmbi0dMhaGdeunzRI9nHjgA2suZNhPBUIp0s8k+ThezijONW+knES9xE6kKQfk7ge0s3ydksrz28praP+rEG/1JpexNJbn3Jef7hWc+c54iyIp4M63YxrS6TJyilPDMZAxojZZ+36H2uF4EGRgNAdAG8Ewo15CN/LMtw6ceD/UhGKS/Q3kvIukaY4MaG9GLSzIZ1vjoeVsnLdOO0mYgbTmQyA23NMIt0UiO8z4Putrr8KwI4Jbp9fqURiqdfDA0C97i6kcJH1DmBPL50VZROsTkTErEhFwIFACNpO8HtBuBrd/Att7JFjqRXr0K8kIrnSwRiHau71IC4W8BJnPKJw3UJJoCqSJ2KhSJWWXL+rQ8C/1eg/t6u7J/NXK4UMy5ZI+xywNlJ7sxleJ/A8M64trE9esj4x3onAItThhaKI1Qq370YB3w3wH+10cE/pmCVbjkRK+29sKMEL4NzvA7jIjGtKBIquW8RSW6m9ZWXSjZIub3XDh4r1WC/WbFgORNrD7rVrsWp83L3TiDcS3AxEAkVgucyuAwmngK6IbzPLP9D0+MZEI3CgiNQ/XUYjtV+l8T+RfBH2rd6OBIpYVsMgSUBBDwXiyjb9n6OFh0rzG5Z8HFcKIB8dxSGO7sOk/T7JY8tvOMZAEViG8qYAPMjVBE9PxJemTo/mHreXBCGWbEBkAiCv1XA8gvssyVeSGJqQSIiIwDJWKAzoZSQOF/hic+x6r+tKlTeLOrK4X53g63W8zMx91sgtpVPoaIUiVhKh+mr2q0j+UpJwU57r39ErCnCLNUS/z2Q/VHOvIu1TRm56RmYkImLluXuBQJ3gC5zDltzrm+i1qs9Yyd7N9g/Wau4VRn6a5LoYC0UMmAA3SB6bOmzOvL6O3nnojNw8NxsS1Z27wDleTuLgUgtwRMTANOQCEMjNqcPxmdfXyh0K8yUSAaju3Ist4RdIrInz6CKqQCbn7HlrDg5fbTb31ILOzyLVnfsPlvDLJFZHEkVUhUwkju+27agxH77Z6lkmzoVI7FVs4xhz9h32BjpGEkVUjUwndUjvg67F3uOdGROJALRmDcbyPPmYgVv6OpvxHmMxB74PyvyNQSJTMMOLzOk73uP+6ZIIUz7YVit9jQNeiV4dUhLv7YJ1fU51pjGf11QDFSPmfXjLxNF9amQEh021aU25i6UpTkqduxFgijjtdGHZJG1Db6jHDkgZiI6ALsEugC6Erno+eUaiBcALaEBIAdQJpCBqgmoAahRqAOogawAOIfnc+Lyw4DV6gD7YbPs/AtCeKZFGGnX7e6O9LsZFc+GJbhd0N8TebDbhYRm3Sv7hbhcPo3c+sT+5Rc3SjeMET+OgNMUm0q131LMAboRwBKAjRJ5g+6qCROwfGYk0ZPmZrRzXz4hIQwnOYOJ+ADCPLt3UvS6S2gJug/AjUrfAh1taOW4tTsWXO9bW6+40SqeSPBXAqQCOZm9sT3zmmLRh0KBwZbMTfnniM56MSMNDdbuCtFdEa7QPugACFK6X8JVc4dsTptYMAoYbCU43514J4CKQRxWkikmmHnICiUd+druN66YlUqOBF5nc1WC0RgCyIG036rsArmy2w1cA7JystGSQymT6GAOekzXsDRBeKfAUko2KkyoAMCF8s9UOrynHSnyGNWrYVwk7ryQfWEV0gnQnaH/VbmefnmLjUQUqo0Np+u0hWebeSfI3DFhbYUJ5AC4gP7/dxncnJVK9jvMdk++UilErJRsPoC3hTgW+v53tIZCreDq5nLENY2NY3W27PwH4KyTWVZBQAgAfwvc63fDyfi1emUjJcGpfgLNXV8ga7SGRhNsD+NedTvaJUvPigov2YuW3HPRdnLWNmnsPyV8pipirpFgfJFmr448F8POJlQ2rktQ+QjKpGIkChC+7TuP1Ld/+Pnot9DiQWjsr4EDZAWjnXl9z4E0wvpjEWJXuA0nQ8JD3unafyoaaw4uKYFIVKsnphKCPNjv5r4xj/MnCCmXRCs0oTggAah3vv02PSyXdNkFYe+DdXQNe2+dQn0jmnLu0IhUM/SH+ueQ/2O76dxTkscWSjh/g+9gFUGvl+Y1e7o2SflSehzDojYAkzwSwrkykFMQrKlL8GAgkEv61leovS/fAR25grudr9W63e3sA/jAI2ypCJpDUUN1eXSbSBpLrK3DxAYALwk5IH8M4nugPwIh8mBc6AFyn4/9NQZ8sTTkdeC5JPBOAGQA0UnthRbIuIiFCn2p1/T8v9PznCCQB9g9BuqUk5TPgWtE6pW+RSNOWCpCod5Am3R88vxjHKC/K/WWWZbdC/Dz3SvVowP274wDUi8XEk6uRsgQE/mQsz28uXI+YXFh4mCW6VdLjmMU4qxWcBq+nKZ5rvbJ/nlaBRIMKp3bnL4DdsRBzERUgMntcxLaqdNE62KkGYDWJ9RU4P2JxNv9YSU0wHrguxmaVZQ8BfLIQUtbgs0knWJpiA0lV4AG7noobtyO2YS8qkXYDT1NhVwWKe/vO7HqTcFAFDmJZnB+B0kFxWMiiY0zCSHV2D62ymrmxyvSSECCwsYiP8kimxXGfkwRHyXhYYYs4+IdJWG1BWl2Zh9wT6F0HYA32CqFFLGx1uKWp2wjhMFXE8otcbTJUhUjWi4TtuHrdnVSSqIlY6BYDr+cZWJnR1iaMGVUdIgEINGwy2EWlkqFolRYGDoDG6ng2yUtIuKpU0YtYYxVbSKIAQm9uNHBO4d7FiTkLt1HlHSVvInmGqtVlnZi4zzCPgd81BXgaNlhwv1qQKIqkzR8pgKxex9Gg3lR8XZmOWQG7jAE7KvbQKSEX+brhFG9Crw3Aoos3L2X7DOswanLvMfKkqll6AtstkNsr6II4EofI3F82UntrSSAgJh9mhzqAfBRYN7LTfZjGN1ZxFqKA7WbBb0c1zzs8yfU0++uhxH63IJMvFkd09fafWKgD6AwN4Qhft78V+RYAtWoedmubeWJ7ZUo5nrkYPIk1cPbeobr7+zRNTyia1EKxKKK790xrXis2nE4jtTcquC+Qdkmp7MqqtytzW5Jl2JG6ytadOQCBxCqAv5Y4f5YDv2bZ0F820Xy0WBRpadhHVefa9d3eDoBuvY4XOyS/L+BsEmurrtEkYQcBNIbqrsliejqqLfRVzLjTHUD4YqujPwfQLAXVLM26UwXIY0UHsQBgOMXJoPtjEL+EvWoWlZ8PH0L4bwRgjbr7kZFboueyz6LIgsKdoK62YP/S7PqvTbBkrjSbYCVPYmXpCKD/+R4l71HgkFC31wbgAgqn0+xZEw6zWfmK9yy/pEekmvuIGf8jqjUtc6aEgoQnhPAkpWsB+2qr678yyam9lXqcwiQKfVomY4cnqvzlk7y3jUN1ew2ICwkeJ/BQAqumGPNcdS0stjr+kJ7gcmpvc87+Jt6gqd29Eqm2SeFpAveK/KmCfmKy21p5flvJDZwsFrMJv3cqgk33Nfejb8UpPvppynUOrzt3ojmeBOhEUccbuFHkwcQzWiHi+ph4Q4Lua3X9MUlv+w03upjxnU6ETXtHmWENaWsAHE3gJTK2ALSGnWsJeArgTyX8GAoPQPaI8vzRDvBQEajPxYq4UmymOVq51bVabQO930jTeho3AzyJ1PEQGgKHSAwBbLC4bE6+oUQSPXNT+WH5fg0P1d3T7GmQxps1B0s1AR0BGYS8cJ0yAl1AjwbwYUiPAHxYCk8SaAZyFz12Gznuzcat293d7s2V2I199UpHAIzWgdGQpg0nHSRplTmMSBql2QiCDgexAeRGQEcQXKNeyjoBkIBIuffr+VxjXAe9RMO72t3wF/0blTRq9lUze3k034tGrokxmO+7XNo3aRGgfb72+ypsF0kB7v2a+37PlazYTN93JM0cLVLm81OzDLf0d6VcwucARCLN3w2cLt5huQEOhfLFzLXm50XymcRYEbMgkaS7sgx37KNG0cnClZLiQJDFyZbNJ76Yb1p9vn8/Yurzo8+jOCooZxh2KejLFRjqt5IV8yKWT9obnUx/1+dKmUgZyc9WSOMmImKuHoIJ+BF62VhMJBJqXf9tSLvjDhgRMX3MadLnygIMboI2h08SjJJ2bpxnEBEx1Rg75eiGX8+AXZNaJAAZTB8A1I5xUkTEFKVj1J81gScwoXRlH+Q5WmlCAXwJemcYseQhImKPW6ddloS3dLsYxyRy7/twiS58HNBOVLPhLyICU+g/WYD+x/g4tk9WTPkMZBm6iXE3yVdEqxQR0XPpAvRUkoS3TbRGU1kkAshcLXxGQQ+iV5MV0+ERlVcjlPTuyazRVEQSAIyP48ng/duKxEOILl5Eha1RKoWrR0bC5VOJL7jpTtO98FDirEbyvOjiRVT28FV6otUJF7Va+AWmaTjDdCOr8lHdlOQ8j+SRBRsjmSKqQqJeG4zcW3Lvr5/uXNX2WzW8A9tdx/2GhMc4+JLvEREoteCnXvzQ2m73qv0ZEDeTgsku/JNW490GXkhgOFY9RFSBRAq6tt0d+u2d6O5XxtPNsPrYfK6fJw47AZ5LohHJFDHAJEqC9CN0/WU5un3xbs3HIu1DqNzrhqSGDsBzsXfiZoyZIgYFGYE0QD8R/KUdj/tnQiLMYWi8y3NdnyYGAGcXHZ4hkiliEEgEIBX00xD867td3D2b3jw3l5bqLA/XJo41kOdwr7BxJFPESkWXQE3S7Xnwb84y3N4fZz2b2deYwwgi5V7fd44g8HySjYLRURYlAivssFXsxUQ3M/hf72S4ZbYkwhwXfp9M3nt9xyV8nMSJRh5SkCmKdkVghZT9uEJ47ute/u3tDD8pkUiLTSSU5DvovW5OEvdjBh1L45Glkb3R1YtYtq5cLx5Ch9IHWw3/e76JrUXMn2OOsiaY55inNM/DvfT6HpytJ3FCQaIoKRmxHK2QJ1FT0AMBele7E96HDtroFRvkmIc+0EL4mTUPPJH7cFVqGAfwPBrXlAYcRusUgQNc7pMVFsdJ+Hog/qjTCV8sbfZ+vkJbC8X0BEAz87raErsFgiN5MvdapzhWKgIH6ICVJBJB9yroz6zr39v2um0S9RAs9IRQzEMasc/ukUZql8L4DjOeXjiC3WJXiISKwBJk5DL0tG4h6JMC/7bdzq/thyTlKUBYAOnHhTahKpjeyYNuNZdeI4TtBE4x43Bp7nWMnyIWi0C9DZtIIF0n4Z2tjv8/eR7uK4kH+KWYWb1Qvzvps75edy814c0kf50EtFezJ4mEilggAuUAaiTggx4C9dEQki90u92fY698ab6Uw9+x0OrhxedjwzV3tgyXUvxNGiBFQkUsHIEk3YvATyrk32rluKHkxuWL2eW9VAu3LzvSI9QajNWb7gVOeB3It9NAac8NcbFCImIGIUR/A66RQAi4y4SPSfm3mhl+PGFuejhQciRLQyhgVaORnIKgN5D8LTM47U1K2Cx0fiKqY308ALInmoYQ8DMIH8nFb2dZ9tMpPCEMGpGmItToUJIcrwQvp3QZyS1F7bpKNXzRSkXrU7hvQBC+AoYvh5BcV4qBUKyrsFwEspZasqR/4a5ex7Mkd1wCvErkG82wurBS2QSRrmipBtvyhFLsbIWWyo9J/pOIf7VW/uBu4PEDTaDlptg2mS+7arRW2xgsPyME+2UzXUgSBanK8RRj5cTAkaeGwn8LQTso/KP3uIKp/3m7jYcnuGy2HOYuLrddnaWOxD0ZllHgkJBioyx5kYCXE3qpGYdL+oJZ6f9Ga7Uy3DWVqgoIIOk9eEHCAxK+SeCqQH9Lp4PHgH2mm9oCKBkONJH2Z6U4Bqxu17HayR0XgIsJXUDj0SVrhdJZAaPFWpbE6SeSUKSsIekayb6Rh/yqNMXDrRa2oafqPtla1UoREV6u73PiDRweHsZBWYZDTXaWmc6g8RyAzyNY/mFf6qOKxFpa4qgU1/aIE5QJugHQdV52HelvqdWwY9cu7JykbIcrQcxhJbpAnEYxfGh0FMNZhjEZTnXgWQw8B+TpBE0TOiMn/D5Gpe85t9JMdLP2ZFiLA8KnQV1L4AchD99jintqLTR3AC0AnVk840ikRb6GqW547WCg0R7GsPfY7Gi/JNhZkM4hsWqKyw/T3CNWlCiTfT61ZQ/hAVHfA3g9Xfi+a+KhXUC7IE0+CMQZRCLNhlgOQG0MqLdqWJck7ljmOsaDz6N0DMjngTiS5P6ySzO5d1wB5Jju+9O2vUjqCLgL0F0OvEvQ3YH2czK/Z6iFnU/3DtU7U/w9Dpr2VnRjevfAlV5pmuLZpDvGQUeA3ADgWQA2QTiiaKdfjIXMBf6d83q26olyb4X0EMCtQeFBGB8G+EAD/q4dHTxROobwqPgo60ikmWUOrUQ4AljbSLCJ5o4QtInkOgmrCIyAGBY0QmFE5AiBYQjDIkYIjJIcXhKzI3kAuwWMs5f9agHYDWlcRIvgbgm7QTQVwk4YH5b4kOQfzDJsLX4+lDJtijpZkUhLdR85g9iqT8yxBjAUahgJAcMJMCznhiSMmDQsw7AJwwJGUPR3kdgdApoEmoFs0vsmid2eaJJodrvYDaBZpI01IRmAWXweMUv8f4mITTwnPOUKAAAAAElFTkSuQmCC"}, "9": {"w": 201, "png": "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"}};

// 2.5: favicon — the gold ridge line from their logo on dark forest green.
const IL_FAVICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#222921"/>' +
  '<path d="M8 45 L21 27 L29 35 L40 17 L56 45" fill="none" stroke="#CCA976" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/></svg>';

// ------------------------------------------------------------------ FRONT DOOR
const IL_OFF = /^\/(api\/checkout|api\/shopify(\/.*)?|api\/manage(\/.*)?|manage|embed(\/.*)?|thanks|dashboard\/classic)$/;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname.replace(/\/+$/, '') || '/';
    try {
      await ilReady(env);
      if (IL_OFF.test(p)) return new Response('Not found', { status: 404 });
      if (request.method === 'GET' || request.method === 'HEAD') {
        if (p === '/') return await ilSignUpResponse(request, env, url, ctx);
        if (p === '/lookup') return ilHtml(ilLookup());
        if (p === '/results') return ilHtml(ilResults());
        const rb = p.match(/^\/results\/(\d+)$/);
        if (rb) return ilHtml(ilRunner(rb[1]));
        if (p === '/logo.png') return await ilLogo(env);
        const dgm = p.match(/^\/bibdigit\/([0-9])\.png$/);
        if (dgm) return new Response(Uint8Array.from(atob(IL_DIGITS[dgm[1]].png), (c) => c.charCodeAt(0)), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=604800' } });
        if (p === '/favicon.svg' || p === '/favicon.ico') return new Response(IL_FAVICON, { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=86400' } });
        const ph = p.match(/^\/photo\/(\d+)\/([A-Za-z0-9_-]+)$/);
        if (ph) return await ilPhoto(env, ph[1], ph[2]);
        if (p === '/api/health') return json(await ilHealth(env));
        if (p === '/api/lookup') return json(await ilLookupApi(env, url.searchParams.get('q') || ''));
        if (p === '/api/results') return json(await ilResultsApi(env));
        const ar = p.match(/^\/api\/runner\/(\d+)$/);
        if (ar) return json(await ilRunnerApi(env, ar[1]));
      }
      const sn = p.match(/^\/snap\/([0-9a-z-]+)$/);
      if (sn && request.method === 'GET') return await ilSnapServe(env, sn[1]);
      if (p === '/dashboard/snap' || p.indexOf('/dashboard/snap/') === 0) {
        if (!(await ndAuthed(request, env))) return p === '/dashboard/snap' ? Response.redirect(url.origin + '/dashboard', 302) : json({ ok: false, error: 'Signed out' }, 401);
        if (p === '/dashboard/snap' && request.method === 'GET') return ilHtml(ilSnapPage());
        if (p === '/dashboard/snap/upload' && request.method === 'POST') return json(await ilSnapUpload(env, request));
        if (p === '/dashboard/snap/assign' && request.method === 'POST') return json(await ilSnapAssign(env, await request.json().catch(() => ({}))));
      }
      if (request.method === 'OPTIONS' && p === '/api/logo') return new Response(null, { headers: IL_CORS });
      if (request.method === 'POST' && p === '/api/logo') return await ilLogoUpload(env, request);
      if (request.method === 'POST' && p === '/api/enter') return json(await ilEnter(env, request, await request.json().catch(() => ({}))));
    } catch (err) {
      return json({ ok: false, error: 'Something went wrong: ' + String((err && err.message) || err) }, 500);
    }
    return RUN21_BASE.fetch(request, env, ctx);   // the dashboard and everything else of RUN21SYD's
  },
};
