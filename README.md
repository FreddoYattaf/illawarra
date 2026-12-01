# Illawarra Escarpment Traverse — illawarra.364.digital

Build 017 · ILLA · 2027 · DEMO. From 017-2.0 the Worker is the RUN21SYD (009)
file forked, so the dashboard is RUN21SYD's full one (Season, Entries, Numbers,
Pricing, Discounts, Bank account, Campaigns, Settings). A sandbox registration site for a meeting
(Friday 4 December 2026, 9am Sydney time). Nothing is sold.
Claude commits -> GitHub -> Cloudflare builds and deploys.

## Pages
- `/` Sign up — the event in the Traverse's own look, then the entry form
- `/lookup` Find an entry (live search)
- `/results` Results by distance, and `/results/<bib>` for one runner with photos
- `/dashboard` Dashboard (password `DASH_PASSWORD`, remembers the computer 14 days): sales, by distance, entries per day, entrant list, Excel download. Look-only.
- `/api/health` Build stamp and connection check

## Lineage
Copied from build 009 RUN21SYD (`run21sydney`): same questions (distance, name,
gender, age group, phone in international form, email), D1-first, bib on entry,
public lookup. Shopify, passes, race picker, entry protection, waves and Manage
my registration were left out. Look taken from illawarraescarpmenttraverse.au.

## Example data
RUN21SYD Race 1 (15 Nov 2026) is copied in from the My Lappy timing database on
the first request: 21 KM -> 19KM, 10 KM and 5 KM -> 6KM, surnames scrambled, no
emails or phone numbers, bibs kept so photos match. New entries start at 1158.

## Bindings
- D1 `DB` -> illawarra-demo (68a21c87-5aa7-4c62-a262-0feb90965947)
- D1 `TIMING_DB` -> run21syd-timing-2026 (read only)
- Service `TIMING` -> run21syd-timing-2026 (photos)
- D1 `REG_DB` -> run21syd (read only; Race 1 order dates)

## Secrets (Cloudflare dashboard only)
- `DASH_PASSWORD` — the dashboard password.
- `RESEND_API_KEY` — confirmation emails from Shane at 364.digital. Without it
  entries still save and the screen says no email was sent.

## Reset the demo
Empty the `illawarra-demo` tables (entries, results, meta). The next visit
copies Race 1 in again.
