/**
 * ILLAWARRA ESCARPMENT TRAVERSE — 364 demonstration Worker
 * Build 017 · ILLA · 2027 · DEMO · illawarra.364.digital
 * ---------------------------------------------------------------------------
 * A sandbox for a meeting (Friday 4 December 2026, 9am Sydney time).
 * Nothing is sold: there is no checkout and no card.
 *
 * LINEAGE
 *   Copied from build 009 RUN21SYD (Worker `run21sydney`): the same entry
 *   questions (distance, name, gender, age group, phone in international
 *   form, email), the same D1-first storage, the same bib-on-entry rule and the
 *   same public lookup. Shopify, passes, the race picker, entry protection,
 *   waves and Manage my registration are not carried over. The look is the
 *   Traverse's own website (dark green, gold, stone; Bebas Neue and Poppins;
 *   square-cornered buttons), not Run 21's.
 *
 * PAGES
 *   /            Sign up — the event in their style, then the entry form.
 *   /lookup      Find an entry. Live: results drop in with each letter typed.
 *   /results     Results by distance. Tap a runner for their page and photos.
 *   /results/<bib>  One runner: time, placings, photos (hero first).
 *
 * EXAMPLE DATA — RUN21SYD RACE 1 (15 November 2026)
 *   On the first request this Worker copies Race 1 from the My Lappy timing
 *   database (binding TIMING_DB -> run21syd-timing-2026, read only) into its
 *   own D1 (binding DB -> illawarra-demo):
 *     21 KM -> 19KM · 10 KM and 5 KM -> 6KM
 *     Surnames replaced (scrambled). No emails, no phone numbers.
 *     Bibs kept, so each runner's photos still match.
 *   The timing database is only ever read. Entrant data never goes in git.
 *   Photos come from the Race 1 timing Worker through the service binding
 *   TIMING -> run21syd-timing-2026 (its public photo route checks the bib is on
 *   the photo), so this Worker needs no photo storage of its own.
 *
 * NEW ENTRIES
 *   Saved straight away with the next bib after the last one (Race 1 ended at
 *   1157, so the first demo entry is 1158). The confirmation email goes from
 *   Shane at 364.digital through Resend when the RESEND_API_KEY secret is set;
 *   without it the entry still saves and the screen says no email was sent.
 *
 * BUILD stamp below is reported by /api/health. Bump it on every change.
 */

const BUILD = '017-1.4';
/*
 * CHANGELOG (newest first, old entries never edited)
 *   017-1.4  2 Dec 2026  Dashboard (/dashboard): password DASH_PASSWORD, remembers the
 *                        computer 14 days. Sales tiles, by distance, entries per
 *                        day, entrant list with live search, person panel, Excel
 *                        (CSV) download. Look-only. Race 1 rows take their real
 *                        RUN21SYD order dates (binding REG_DB -> run21syd, read only).
 *   017-1.3  2 Dec 2026  Logo as a cropped PNG served from /logo.png (stored once in
 *                        meta.logo_png). Gmail mangled their .webp logo, and the
 *                        .webp has wide empty margins that made it look small.
 *   017-1.2  2 Dec 2026  Lookup redesigned: photo banner with the search box on it,
 *                        and each result card carries the runner's own Race 1
 *                        photo (results.thumb), race number, distance and time.
 *   017-1.1  2 Dec 2026  Hero is their trail-runners photo (TrailCrew-02); logo larger,
 *                        hanging below the bar as on their site; Race 1 camera
 *                        labels ("5 km") taken off the photos.
 *   017-1.0  2 Dec 2026  First build: sign up, lookup, results with photos,
 *                        Race 1 copied in, confirmation email.
 */

// ------------------------------------------------------------------ EVENT
const EVENT = {
  name: 'Illawarra Escarpment Traverse',
  year: '2027',
  dateLong: 'Saturday 30 October 2027',
  dateShort: 'Saturday 30 October',
  place: 'Illawarra, NSW',
  theirSite: 'https://illawarraescarpmenttraverse.au/',
  sender: 'Shane at 364.digital <shane@364.digital>',
  currency: 'AUD',
};

const ASSET = 'https://illawarraescarpmenttraverse.au/wp-content/uploads/';
const IMG = {
  logo: ASSET + '2026/05/logo-1.webp',
  hero: ASSET + '2026/06/TrailCrew-02.png',
  c6: ASSET + '2026/06/5-1024x768.webp',
  c19: ASSET + '2026/06/6-1024x768.webp',
};

const DISTANCES = {
  '6KM': {
    label: '6KM', price: 50, start: '10:00am', startPlace: 'Hopetoun Park, Bulli Tops',
    cutoff: '2 hours', gain: '~100m', level: 'Moderate', tag: 'Perfect for all levels',
    blurb: 'A stunning shorter course with rolling trails, coastal lookouts, and a rewarding finish.',
    terrain: 'Single track, fire trails, coastal paths',
    gear: ['1 litre of water', 'Snake bandage (7.5cm × 2.3m)', 'Space blanket'],
    img: IMG.c6,
  },
  '19KM': {
    label: '19KM', price: 100, start: '7:00am', startPlace: 'Stanwell Park Beach Reserve',
    cutoff: '5 hours', gain: '~700m', level: 'Hard', tag: 'Built for adventure',
    blurb: 'A challenging climb through escarpment trails, forests, and ridgelines with unbeatable views.',
    terrain: 'Technical trails, ridgelines, rocky sections',
    gear: ['1 litre of water', 'Mobile phone', 'Two portions of food', 'Snake bandage (7.5cm × 2.3m)', 'Space blanket'],
    img: IMG.c19,
  },
};
const DIST_ORDER = ['19KM', '6KM'];
const MAP_FROM_R1 = { '21KM': '19KM', '10KM': '6KM', '5KM': '6KM' };

const AGE_GROUPS = ['10-19', '20-29', '30-39', '40-49', '50-59', '60-69', '70-79', '80+'];
const GENDERS = { M: 'Male', F: 'Female', X: 'X' };
const FIRST_NEW_BIB = 1158;

// Phone: the country code sits inside the number box. Short labels so the closed
// control leaves room for the number on a phone. Saved in full E.164 form.
const COUNTRIES = [
  ['AU', '61'], ['NZ', '64'], ['UK', '44'], ['US', '1'], ['CA', '1'], ['IE', '353'], ['ZA', '27'],
  ['SG', '65'], ['HK', '852'], ['IN', '91'], ['CN', '86'], ['JP', '81'], ['KR', '82'], ['PH', '63'],
  ['ID', '62'], ['MY', '60'], ['TH', '66'], ['VN', '84'], ['FR', '33'], ['DE', '49'], ['IT', '39'],
  ['ES', '34'], ['NL', '31'], ['BR', '55'], ['MX', '52'], ['FJ', '679'], ['WS', '685'], ['TO', '676'],
];

// Scrambled surnames for the Race 1 runners: chosen by bib so they never change between visits.
const SURNAMES = [
  'Harper', 'Whitlock', 'Delaney', 'Moreton', 'Calloway', 'Ashby', 'Brennan', 'Carrington', 'Dalton', 'Ellery',
  'Fairbairn', 'Garnett', 'Hollis', 'Iredale', 'Jarvis', 'Kendrick', 'Langford', 'Mercer', 'Norland', 'Oakes',
  'Pemberton', 'Quinlan', 'Radford', 'Sherwood', 'Tolland', 'Upton', 'Vance', 'Wakefield', 'Yardley', 'Ainslie',
  'Bellamy', 'Corbett', 'Drummond', 'Everett', 'Fenwick', 'Galloway', 'Hastings', 'Ingram', 'Keating', 'Lockhart',
  'Marlowe', 'Nesbitt', 'Ogilvie', 'Prescott', 'Rowntree', 'Stanton', 'Thornton', 'Varley', 'Whitfield', 'Ashworth',
  'Blackwood', 'Chandler', 'Dempsey', 'Elliston', 'Forsyth', 'Gresham', 'Holloway', 'Kingsley', 'Lennox', 'Maddox',
  'Northcott', 'Pryce', 'Rutherford', 'Sinclair', 'Talbot', 'Underwood', 'Westbrook', 'Bramley', 'Colville', 'Darby',
];

// ------------------------------------------------------------------ ROUTER
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname.replace(/\/+$/, '') || '/';
    try {
      await ensureReady(env);
      if (request.method === 'GET') {
        if (p === '/') return html(pageSignUp());
        if (p === '/lookup') return html(pageLookup());
        if (p === '/results') return html(pageResults());
        const rb = p.match(/^\/results\/(\d+)$/);
        if (rb) return html(pageRunner(rb[1]));
        if (p === '/api/health') return json(await health(env));
        if (p === '/logo.png') return await logoPng(env);
        if (p === '/dashboard') return (await dashAuthed(env, request)) ? html(pageDash()) : html(pageDashLogin(!env.DASH_PASSWORD));
        if (p === '/dashboard/logout') return new Response(null, { status: 302, headers: { location: '/dashboard', 'set-cookie': 'illa_dash=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax' } });
        if (p.indexOf('/api/dash/') === 0) {
          if (!(await dashAuthed(env, request))) return json({ ok: false, error: 'Signed out' }, 401);
          if (p === '/api/dash/summary') return json(await dashSummary(env));
          if (p === '/api/dash/entrants') return json(await dashEntrants(env, url.searchParams.get('q') || '', url.searchParams.get('d') || ''));
          const dp = p.match(/^\/api\/dash\/person\/(\d+)$/);
          if (dp) return json(await dashPerson(env, dp[1]));
          if (p === '/api/dash/export') return await dashExport(env);
        }
        if (p === '/api/lookup') return json(await apiLookup(env, url.searchParams.get('q') || ''));
        if (p === '/api/results') return json(await apiResults(env));
        const ar = p.match(/^\/api\/runner\/(\d+)$/);
        if (ar) return json(await apiRunner(env, ar[1]));
        const ph = p.match(/^\/photo\/(\d+)\/([A-Za-z0-9_-]+)$/);
        if (ph) return await photo(env, ph[1], ph[2]);
      }
      if (request.method === 'OPTIONS' && p === '/api/logo') return new Response(null, { headers: CORS });
      if (request.method === 'POST' && p === '/api/logo') return await logoUpload(env, request);
      if (request.method === 'POST' && p === '/dashboard/login') return await dashLogin(env, request);
      if (request.method === 'POST' && p === '/api/enter') return json(await apiEnter(env, await request.json().catch(() => ({}))));
      return html(pageShell('Not found', '<section class="band"><div class="wrap"><h1 class="h-dark">Page not found</h1><p><a class="btn btn-line" href="/">Back to sign up</a></p></div></section>', ''), 404);
    } catch (err) {
      return json({ ok: false, error: 'Something went wrong: ' + (err && err.message ? err.message : String(err)) }, 500);
    }
  },
};

// ------------------------------------------------------------------ DATABASE
let READY = false;
async function ensureReady(env) {
  if (READY) return;
  if (!env.DB) throw new Error('The D1 binding DB (illawarra-demo) is missing.');
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS entries (
      bib INTEGER PRIMARY KEY, distance TEXT NOT NULL, fname TEXT NOT NULL, lname TEXT NOT NULL,
      gender TEXT, age_group TEXT, email TEXT, phone_e164 TEXT, source TEXT NOT NULL, created_at INTEGER NOT NULL)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS results (
      bib INTEGER PRIMARY KEY, time_ms INTEGER, status TEXT NOT NULL, from_race TEXT)`),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)'),
  ]);
  const cols = (await env.DB.prepare('PRAGMA table_info(results)').all()).results || [];
  if (!cols.some((c) => c.name === 'thumb')) await env.DB.prepare('ALTER TABLE results ADD COLUMN thumb TEXT').run();
  const seeded = await env.DB.prepare("SELECT v FROM meta WHERE k = 'seeded_at'").first();
  if (!seeded) await seedFromRace1(env);
  const thumbs = await env.DB.prepare("SELECT v FROM meta WHERE k = 'thumbs_at'").first();
  if (!thumbs) await fillThumbs(env);
  const dates = await env.DB.prepare("SELECT v FROM meta WHERE k = 'dates_at'").first();
  if (!dates) await fillOrderDates(env);
  READY = true;
}

// Copy RUN21SYD Race 1 in: relabelled, surnames scrambled, no contact details.
async function seedFromRace1(env) {
  if (!env.TIMING_DB) throw new Error('The D1 binding TIMING_DB (run21syd-timing-2026) is missing, so Race 1 cannot be copied in.');
  const rows = (await env.TIMING_DB.prepare(
    'SELECT bib, first_name, gender, age, race_id, dq, COALESCE(net_ms, gun_time_ms) AS t, (finish_ms IS NOT NULL) AS fin, (start_ms IS NOT NULL OR finish_ms IS NOT NULL) AS seen FROM tm_entries'
  ).all()).results || [];
  const now = Date.now();
  const stmts = [];
  for (const r of rows) {
    const bib = parseInt(r.bib, 10);
    const dist = MAP_FROM_R1[r.race_id];
    if (!bib || !dist) continue;
    const g = ['M', 'F', 'X'].indexOf(r.gender) >= 0 ? r.gender : null;
    const age = AGE_GROUPS.indexOf(r.age) >= 0 ? r.age : null;
    stmts.push(env.DB.prepare('INSERT OR IGNORE INTO entries (bib, distance, fname, lname, gender, age_group, email, phone_e164, source, created_at) VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?)')
      .bind(bib, dist, tidyName(r.first_name), SURNAMES[bib % SURNAMES.length], g, age, 'R1', now));
    let status = 'DNS';
    if (r.dq) status = 'DQ';
    else if (r.fin && r.t) status = 'FIN';
    else if (r.seen) status = 'DNF';
    stmts.push(env.DB.prepare('INSERT OR IGNORE INTO results (bib, time_ms, status, from_race) VALUES (?, ?, ?, ?)')
      .bind(bib, status === 'FIN' ? r.t : null, status, r.race_id));
  }
  for (let i = 0; i < stmts.length; i += 80) await env.DB.batch(stmts.slice(i, i + 80));
  await env.DB.prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('seeded_at', ?)").bind(String(now)).run();
}

// 1.2: one photo per Race 1 runner for the lookup cards — their chosen hero
// photo if they picked one, otherwise the last photo they were seen in.
async function fillThumbs(env) {
  if (!env.TIMING_DB) return;
  const rows = (await env.TIMING_DB.prepare(
    `SELECT e.bib, COALESCE(e.hero_frame, x.frame_id) AS frame FROM tm_entries e LEFT JOIN (
       SELECT bib, frame_id FROM (
         SELECT r.bib, r.frame_id, ROW_NUMBER() OVER (PARTITION BY r.bib ORDER BY r.taken_ms DESC) AS rn
         FROM tm_reads r JOIN tm_frames f ON f.id = r.frame_id
         WHERE f.r2_key IS NOT NULL AND COALESCE(r.ignored, 0) = 0 AND r.orphan IS NULL
       ) WHERE rn = 1
     ) x ON x.bib = e.bib WHERE COALESCE(e.dq, 0) = 0`
  ).all()).results || [];
  const stmts = rows.filter((r) => r.frame).map((r) => env.DB.prepare('UPDATE results SET thumb = ? WHERE bib = ?').bind(r.frame, parseInt(r.bib, 10)));
  for (let i = 0; i < stmts.length; i += 80) await env.DB.batch(stmts.slice(i, i + 80));
  await env.DB.prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('thumbs_at', ?)").bind(String(Date.now())).run();
}

// 1.4: Race 1 rows take the date the runner actually ordered at RUN21SYD, so the
// dashboard's sales read like a real entry period. REG_DB is only ever read.
async function fillOrderDates(env) {
  if (!env.REG_DB) return;
  const rows = (await env.REG_DB.prepare("SELECT bib, MIN(ordered_at) AS t FROM v_rows WHERE race_code = 'R1' AND bib IS NOT NULL GROUP BY bib").all()).results || [];
  const stmts = rows.filter((r) => r.t).map((r) => env.DB.prepare("UPDATE entries SET created_at = ? WHERE bib = ? AND source = 'R1'").bind(r.t * 1000, r.bib));
  for (let i = 0; i < stmts.length; i += 80) await env.DB.batch(stmts.slice(i, i + 80));
  await env.DB.prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('dates_at', ?)").bind(String(Date.now())).run();
}

function tidyName(s) {
  s = String(s || '').trim().replace(/\s+/g, ' ');
  if (!s) return s;
  if (s === s.toUpperCase() || s === s.toLowerCase()) s = s.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
  return s;
}

async function health(env) {
  const n = await env.DB.prepare("SELECT COUNT(*) AS n, SUM(source = 'R1') AS r1, SUM(source = 'DEMO') AS demo, MAX(bib) AS last FROM entries").first();
  return {
    build: BUILD,
    db: true,
    timingDb: !!env.TIMING_DB,
    photos: !!env.TIMING,
    email: !!env.RESEND_API_KEY,
    entries: n.n, race1: n.r1, demo: n.demo || 0, lastBib: n.last,
  };
}

// ------------------------------------------------------------------ ENTER
function phoneE164(dial, raw) {
  dial = String(dial || '').replace(/\D/g, '');
  let s = String(raw || '').trim();
  if (!s) return '';
  if (s.charAt(0) === '+') { const d = s.replace(/\D/g, ''); return d.length >= 7 ? '+' + d : ''; }
  let d = s.replace(/\D/g, '');
  if (d.indexOf('00') === 0) { d = d.slice(2); return d.length >= 7 ? '+' + d : ''; }
  if (d.charAt(0) === '0') d = d.slice(1);
  else if (dial && d.indexOf(dial) === 0 && d.length - dial.length >= 7) d = d.slice(dial.length);
  if (d.length < 6) return '';
  return '+' + dial + d;
}

async function apiEnter(env, b) {
  const dist = DISTANCES[b.distance] ? b.distance : null;
  const fname = String(b.fname || '').trim().slice(0, 60);
  const lname = String(b.lname || '').trim().slice(0, 60);
  const gender = GENDERS[b.gender] ? b.gender : null;
  const age = AGE_GROUPS.indexOf(b.age) >= 0 ? b.age : null;
  const email = String(b.email || '').trim().toLowerCase().slice(0, 120);
  const phone = phoneE164(b.dial, b.phone);
  if (!dist) return { ok: false, error: 'Choose a distance.' };
  if (!fname || !lname) return { ok: false, error: 'Type a first name and a last name.' };
  if (!gender) return { ok: false, error: 'Choose a gender.' };
  if (!age) return { ok: false, error: 'Choose an age group.' };
  if (!phone) return { ok: false, error: 'Type a mobile number.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, error: 'Type an email address we can send your confirmation to.' };
  let bib = 0;
  for (let attempt = 0; attempt < 5 && !bib; attempt++) {
    const m = await env.DB.prepare('SELECT MAX(bib) AS m FROM entries').first();
    const next = Math.max(FIRST_NEW_BIB, (m && m.m ? m.m : 0) + 1);
    const r = await env.DB.prepare('INSERT OR IGNORE INTO entries (bib, distance, fname, lname, gender, age_group, email, phone_e164, source, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(next, dist, fname, lname, gender, age, email, phone, 'DEMO', Date.now()).run();
    if (r.meta && r.meta.changes) bib = next;
  }
  if (!bib) return { ok: false, error: 'Could not give out a race number. Try again.' };
  const mail = await sendConfirmation(env, { bib, dist, fname, lname, email });
  return { ok: true, bib, distance: dist, fname, email, emailed: mail.ok, emailNote: mail.note };
}

async function sendConfirmation(env, e) {
  if (!env.RESEND_API_KEY) return { ok: false, note: 'Email is not switched on for this demo yet (RESEND_API_KEY not set).' };
  const d = DISTANCES[e.dist];
  const gear = d.gear.map((g) => '<li style="margin:0 0 4px">' + esc(g) + '</li>').join('');
  const body = `<!doctype html><html><body style="margin:0;background:#ECE9E4;font-family:Poppins,Arial,sans-serif;color:#222921">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ECE9E4;padding:24px 0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff">
<tr><td style="background:#222921;padding:22px 28px"><img src="https://illawarra.364.digital/logo.png" alt="${esc(EVENT.name)}" width="107" height="70" style="display:block;width:107px;height:70px;border:0"></td></tr>
<tr><td style="padding:30px 28px 8px">
<div style="font-family:'Bebas Neue',Impact,Arial,sans-serif;font-size:34px;letter-spacing:2px;color:#0A0804;line-height:1.1">YOU'RE IN, ${esc(e.fname.toUpperCase())}</div>
<div style="width:56px;height:3px;background:#CCA976;margin:14px 0 18px"></div>
<p style="font-size:15px;line-height:1.6;margin:0 0 18px">Thanks for entering the ${esc(EVENT.name)} ${EVENT.year}. Here are your details for race day.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border:1px solid #e4e1da;margin:0 0 20px">
<tr><td style="padding:16px 18px;background:#222921;color:#ECE9E4;font-family:'Bebas Neue',Impact,Arial,sans-serif;letter-spacing:2px;font-size:18px">RACE NUMBER</td>
<td style="padding:16px 18px;background:#222921;color:#CCA976;font-family:'Bebas Neue',Impact,Arial,sans-serif;font-size:40px;letter-spacing:2px;text-align:right">${e.bib}</td></tr>
<tr><td style="padding:12px 18px;border-top:1px solid #e4e1da;font-size:14px">Name</td><td style="padding:12px 18px;border-top:1px solid #e4e1da;font-size:14px;text-align:right"><strong>${esc(e.fname)} ${esc(e.lname)}</strong></td></tr>
<tr><td style="padding:12px 18px;border-top:1px solid #e4e1da;font-size:14px">Distance</td><td style="padding:12px 18px;border-top:1px solid #e4e1da;font-size:14px;text-align:right"><strong>${d.label}</strong></td></tr>
<tr><td style="padding:12px 18px;border-top:1px solid #e4e1da;font-size:14px">Date</td><td style="padding:12px 18px;border-top:1px solid #e4e1da;font-size:14px;text-align:right"><strong>${EVENT.dateLong}</strong></td></tr>
<tr><td style="padding:12px 18px;border-top:1px solid #e4e1da;font-size:14px">Start</td><td style="padding:12px 18px;border-top:1px solid #e4e1da;font-size:14px;text-align:right"><strong>${d.start}, ${esc(d.startPlace)}</strong></td></tr>
<tr><td style="padding:12px 18px;border-top:1px solid #e4e1da;font-size:14px">Cut-off</td><td style="padding:12px 18px;border-top:1px solid #e4e1da;font-size:14px;text-align:right"><strong>${d.cutoff}</strong></td></tr>
</table>
<div style="font-family:'Bebas Neue',Impact,Arial,sans-serif;font-size:22px;letter-spacing:2px;color:#0A0804;margin:0 0 8px">MANDATORY GEAR FOR THE ${d.label}</div>
<ul style="font-size:14px;line-height:1.5;margin:0 0 20px;padding-left:20px">${gear}</ul>
<p style="font-size:14px;line-height:1.6;margin:0 0 8px">Bib pickup opens one hour before your start at the start area. Both courses finish at Hopetoun Park, Bulli Tops.</p>
</td></tr>
<tr><td style="padding:18px 28px 26px;font-size:12px;line-height:1.5;color:#6b6f69;border-top:1px solid #eee">This is a 364 Digital demonstration entry. Nothing has been charged.</td></tr>
</table></td></tr></table></body></html>`;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + env.RESEND_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ from: EVENT.sender, to: [e.email], subject: "You're in — " + EVENT.name + ' ' + EVENT.year + ' · Race number ' + e.bib, html: body }),
    });
    if (!res.ok) return { ok: false, note: 'The email did not send (Resend said ' + res.status + ').' };
    return { ok: true, note: '' };
  } catch (err) {
    return { ok: false, note: 'The email did not send.' };
  }
}

// ------------------------------------------------------------------ LOOKUP + RESULTS
async function apiLookup(env, q) {
  q = String(q || '').trim().toLowerCase();
  if (!q) return { rows: [] };
  const like = '%' + q + '%';
  const rows = (await env.DB.prepare(
    "SELECT e.bib, e.fname, e.lname, e.distance, e.gender, e.age_group, r.status, r.time_ms, r.thumb FROM entries e LEFT JOIN results r ON r.bib = e.bib WHERE LOWER(e.fname || ' ' || e.lname) LIKE ? OR LOWER(e.lname) LIKE ? OR CAST(e.bib AS TEXT) = ? ORDER BY e.lname, e.fname LIMIT 40"
  ).bind(like, like, q).all()).results || [];
  return { rows: rows.map((r) => ({
    bib: r.bib, name: r.fname + ' ' + r.lname, distance: r.distance, gender: GENDERS[r.gender] || '', age: r.age_group || '',
    status: r.status || 'ENTERED', time: r.status === 'FIN' ? fmtTime(r.time_ms) : '',
    photo: r.thumb ? '/photo/' + r.bib + '/' + r.thumb : '',
  })) };
}

async function rankedResults(env) {
  const rows = (await env.DB.prepare(
    'SELECT e.bib, e.fname, e.lname, e.distance, e.gender, e.age_group, r.time_ms, r.status FROM results r JOIN entries e ON e.bib = r.bib'
  ).all()).results || [];
  const out = {};
  for (const d of DIST_ORDER) {
    const fin = rows.filter((r) => r.distance === d && r.status === 'FIN').sort((a, b) => a.time_ms - b.time_ms);
    const g = {}, ag = {};
    fin.forEach((r, i) => {
      r.place = i + 1;
      g[r.gender] = (g[r.gender] || 0) + 1; r.gPlace = g[r.gender];
      const k = r.gender + '|' + r.age_group; ag[k] = (ag[k] || 0) + 1; r.agPlace = ag[k];
    });
    const dnf = rows.filter((r) => r.distance === d && r.status === 'DNF').sort((a, b) => a.lname.localeCompare(b.lname));
    out[d] = { finishers: fin, dnf, genderCount: g };
  }
  return out;
}

async function apiResults(env) {
  const r = await rankedResults(env);
  const pack = (x) => ({ bib: x.bib, name: x.fname + ' ' + x.lname, gender: x.gender, age: x.age_group, time: fmtTime(x.time_ms), place: x.place, gPlace: x.gPlace });
  const out = {};
  for (const d of DIST_ORDER) out[d] = { finishers: r[d].finishers.map(pack), dnf: r[d].dnf.map((x) => ({ bib: x.bib, name: x.fname + ' ' + x.lname, gender: x.gender, age: x.age_group })) };
  return { distances: out };
}

async function apiRunner(env, bib) {
  bib = parseInt(bib, 10);
  const e = await env.DB.prepare('SELECT e.*, r.status, r.time_ms FROM entries e LEFT JOIN results r ON r.bib = e.bib WHERE e.bib = ?').bind(bib).first();
  if (!e) return { ok: false, error: 'No runner with that race number.' };
  const r = await rankedResults(env);
  const d = r[e.distance] || { finishers: [], genderCount: {} };
  const me = d.finishers.find((x) => x.bib === bib);
  let photos = [], hero = null;
  if (env.TIMING && e.source === 'R1' && e.status !== 'DQ') {
    try {
      const res = await env.TIMING.fetch('https://timing/api/public/photos/' + bib);
      if (res.ok) {
        const j = await res.json();
        photos = (j.photos || []).map((p) => ({ src: '/photo/' + bib + '/' + p.id, point: p.point || '', at: p.at }));
        if (j.hero) hero = '/photo/' + bib + '/' + j.hero;
      }
    } catch (err) { /* photos are a bonus; the result still shows */ }
  }
  if (!hero && photos.length) hero = photos[photos.length - 1].src;
  return {
    ok: true,
    bib, name: e.fname + ' ' + e.lname, fname: e.fname, distance: e.distance,
    gender: GENDERS[e.gender] || '', genderCode: e.gender, age: e.age_group || '',
    status: e.status || 'ENTERED', time: me ? fmtTime(me.time_ms) : '',
    place: me ? me.place : null, of: d.finishers.length,
    gPlace: me ? me.gPlace : null, gOf: me ? d.genderCount[e.gender] : null,
    agPlace: me ? me.agPlace : null,
    photos, hero,
  };
}

async function photo(env, bib, frame) {
  if (!env.TIMING) return new Response('Photos are not connected', { status: 404 });
  const res = await env.TIMING.fetch('https://timing/api/public/photo/' + bib + '/' + encodeURIComponent(frame));
  if (!res.ok) return new Response('Not found', { status: 404 });
  return new Response(res.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=86400' } });
}

// 1.3: the logo as a PNG. Written once (the slot refuses a second write), then served.
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' };
async function logoUpload(env, request) {
  const have = await env.DB.prepare("SELECT 1 AS ok FROM meta WHERE k = 'logo_png'").first();
  if (have) return new Response(JSON.stringify({ ok: false, error: 'Logo already stored' }), { status: 409, headers: CORS });
  const buf = new Uint8Array(await request.arrayBuffer());
  const sig = [0x89, 0x50, 0x4e, 0x47];
  if (buf.length < 100 || buf.length > 400000 || sig.some((b, i) => buf[i] !== b)) return new Response(JSON.stringify({ ok: false, error: 'Not a PNG' }), { status: 400, headers: CORS });
  let bin = '';
  for (let i = 0; i < buf.length; i += 8192) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
  await env.DB.prepare("INSERT INTO meta (k, v) VALUES ('logo_png', ?)").bind(btoa(bin)).run();
  LOGO = null;
  return new Response(JSON.stringify({ ok: true, bytes: buf.length }), { headers: { ...CORS, 'content-type': 'application/json' } });
}
let LOGO = null;
async function logoPng(env) {
  if (!LOGO) {
    const r = await env.DB.prepare("SELECT v FROM meta WHERE k = 'logo_png'").first();
    if (!r) return Response.redirect(IMG.logo, 302);
    LOGO = Uint8Array.from(atob(r.v), (c) => c.charCodeAt(0));
  }
  return new Response(LOGO, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=3600' } });
}

// ------------------------------------------------------------------ DASHBOARD (1.4)
// Password is the DASH_PASSWORD secret. A signed cookie remembers the computer
// for 14 days, then the password is asked for again. Look-only: nothing here
// changes an entry.
const DASH_DAYS = 14;
const TZ = 'Australia/Sydney';
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function dashAuthed(env, request) {
  if (!env.DASH_PASSWORD) return false;
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)illa_dash=(\d+)\.([a-f0-9]+)/);
  if (!m || Number(m[1]) < Date.now()) return false;
  return m[2] === (await hmac(env.DASH_PASSWORD, 'dash.' + m[1]));
}
async function dashLogin(env, request) {
  const form = await request.formData().catch(() => null);
  const pw = form ? String(form.get('password') || '') : '';
  if (!env.DASH_PASSWORD || pw !== env.DASH_PASSWORD) return html(pageDashLogin(!env.DASH_PASSWORD, true), 401);
  const exp = Date.now() + DASH_DAYS * 86400000;
  const cookie = 'illa_dash=' + exp + '.' + (await hmac(env.DASH_PASSWORD, 'dash.' + exp)) + '; Path=/; Max-Age=' + DASH_DAYS * 86400 + '; HttpOnly; Secure; SameSite=Lax';
  return new Response(null, { status: 303, headers: { location: '/dashboard', 'set-cookie': cookie } });
}
function sydDay(ms) { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms)); }
function sydWhen(ms) { return new Intl.DateTimeFormat('en-AU', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(ms)); }

async function dashSummary(env) {
  const rows = (await env.DB.prepare('SELECT distance, created_at FROM entries').all()).results || [];
  const now = Date.now(), today = sydDay(now), yday = sydDay(now - 86400000);
  const within = (ms, days) => now - ms < days * 86400000;
  const price = (d) => (DISTANCES[d] ? DISTANCES[d].price : 0);
  const tile = (f) => { const x = rows.filter(f); return { n: x.length, dollars: x.reduce((a, r) => a + price(r.distance), 0) }; };
  const days = {};
  for (const r of rows) { const k = sydDay(r.created_at); days[k] = (days[k] || 0) + 1; }
  const first = rows.length ? Math.min(...rows.map((r) => r.created_at)) : now;
  const series = [];
  for (let t = first; ; t += 86400000) { const k = sydDay(t); if (!series.length || series[series.length - 1].day !== k) series.push({ day: k, n: days[k] || 0 }); if (k === today || t > now + 86400000) break; }
  const byDist = DIST_ORDER.map((d) => { const x = rows.filter((r) => r.distance === d); return { distance: d, n: x.length, dollars: x.length * price(d) }; });
  const res = await env.DB.prepare("SELECT SUM(status = 'FIN') AS fin, SUM(status = 'DNF') AS dnf FROM results").first();
  return {
    ok: true,
    tiles: [
      { label: 'Sales today', ...tile((r) => sydDay(r.created_at) === today) },
      { label: 'Sales yesterday', ...tile((r) => sydDay(r.created_at) === yday) },
      { label: 'Last 7 days', ...tile((r) => within(r.created_at, 7)) },
      { label: 'Last 30 days', ...tile((r) => within(r.created_at, 30)) },
      { label: 'Last 90 days', ...tile((r) => within(r.created_at, 90)) },
      { label: 'All time', ...tile(() => true) },
    ],
    byDist, series, finishers: res.fin || 0, dnf: res.dnf || 0,
    eventDate: EVENT.dateLong,
  };
}

async function dashEntrants(env, q, d) {
  q = String(q || '').trim().toLowerCase();
  const where = [], args = [];
  if (DISTANCES[d]) { where.push('e.distance = ?'); args.push(d); }
  if (q) { where.push("(LOWER(e.fname || ' ' || e.lname) LIKE ? OR LOWER(COALESCE(e.email, '')) LIKE ? OR CAST(e.bib AS TEXT) LIKE ?)"); args.push('%' + q + '%', '%' + q + '%', q + '%'); }
  const rows = (await env.DB.prepare(
    'SELECT e.bib, e.fname, e.lname, e.distance, e.gender, e.age_group, e.source, e.created_at, r.status, r.time_ms FROM entries e LEFT JOIN results r ON r.bib = e.bib' +
    (where.length ? ' WHERE ' + where.join(' AND ') : '') + ' ORDER BY e.created_at DESC, e.bib DESC LIMIT 400'
  ).bind(...args).all()).results || [];
  return { ok: true, rows: rows.map((r) => ({
    bib: r.bib, name: r.fname + ' ' + r.lname, distance: r.distance, gender: r.gender || '', age: r.age_group || '',
    entered: sydWhen(r.created_at), demo: r.source === 'DEMO',
    result: r.status === 'FIN' ? fmtTime(r.time_ms) : (r.status || ''),
  })) };
}

async function dashPerson(env, bib) {
  const e = await env.DB.prepare('SELECT e.*, r.status, r.time_ms, r.thumb FROM entries e LEFT JOIN results r ON r.bib = e.bib WHERE e.bib = ?').bind(parseInt(bib, 10)).first();
  if (!e) return { ok: false, error: 'Not found' };
  return { ok: true, person: {
    bib: e.bib, name: e.fname + ' ' + e.lname, distance: e.distance, price: DISTANCES[e.distance] ? DISTANCES[e.distance].price : 0,
    gender: GENDERS[e.gender] || '', age: e.age_group || '', email: e.email || '', phone: e.phone_e164 || '',
    entered: sydWhen(e.created_at), source: e.source === 'R1' ? 'Race 1 example data' : 'Signed up on this site',
    status: e.status || 'ENTERED', time: e.status === 'FIN' ? fmtTime(e.time_ms) : '',
    photo: e.thumb ? '/photo/' + e.bib + '/' + e.thumb : '',
  } };
}

async function dashExport(env) {
  const rows = (await env.DB.prepare('SELECT e.*, r.status, r.time_ms FROM entries e LEFT JOIN results r ON r.bib = e.bib ORDER BY e.bib').all()).results || [];
  const cell = (v) => { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const head = ['Race number', 'First name', 'Last name', 'Distance', 'Gender', 'Age group', 'Email', 'Mobile', 'Entered (Sydney)', 'Price', 'Result', 'Time', 'Source'];
  const lines = [head.join(',')].concat(rows.map((r) => [
    r.bib, r.fname, r.lname, r.distance, GENDERS[r.gender] || '', r.age_group || '', r.email || '', r.phone_e164 || '', sydWhen(r.created_at),
    DISTANCES[r.distance] ? DISTANCES[r.distance].price : '', r.status || 'ENTERED', r.status === 'FIN' ? fmtTime(r.time_ms) : '', r.source === 'R1' ? 'Race 1 example' : 'Demo sign-up',
  ].map(cell).join(',')));
  return new Response('\ufeff' + lines.join('\r\n'), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="illawarra-entrants-' + sydDay(Date.now()) + '.csv"', 'cache-control': 'no-store' } });
}

function fmtTime(ms) {
  if (!ms && ms !== 0) return '';
  const s = Math.round(ms / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h + ':' + String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0');
}

// ------------------------------------------------------------------ HTML
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function html(s, status) { return new Response(s, { status: status || 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } }); }
function json(o, status) { return new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }); }

const CSS = `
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
.done .bib{font-family:'Bebas Neue',Impact,sans-serif;color:var(--gold);font-size:96px;line-height:1;letter-spacing:2px;margin:10px 0 6px}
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
.runner-hero{position:relative;min-height:420px;background:var(--green) center/cover;display:flex;align-items:flex-end;border-bottom:3px solid var(--gold)}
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
.lk-bib{font-family:'Bebas Neue',Impact,sans-serif;font-size:26px;color:var(--green);letter-spacing:1px}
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

const ICON = {
  map: '<svg viewBox="0 0 576 512"><path d="M408 120c0 54.6-73.1 151.9-105.2 192c-7.7 9.6-22 9.6-29.6 0C241.1 271.9 168 174.6 168 120C168 53.7 221.7 0 288 0s120 53.7 120 120zm8 80.4c3.5-6.9 6.7-13.8 9.6-20.6c.5-1.2 1-2.5 1.5-3.7l116-46.4C558.9 123.4 576 135 576 152V422.8c0 9.8-6 18.6-15.1 22.3L416 503V200.4zM137.6 138.3c2.4 14.1 7.2 28.3 12.8 41.5c2.9 6.8 6.1 13.7 9.6 20.6V451.8L32.9 502.7C17.1 509 0 497.4 0 480.4V209.6c0-9.8 6-18.6 15.1-22.3l122.6-49zM327.8 332c13.9-17.4 35.7-45.7 56.2-77V504.3L192 449.4V255c20.5 31.3 42.3 59.6 56.2 77c20.5 25.6 59.1 25.6 79.6 0zM288 152a40 40 0 1 0 0-80 40 40 0 1 0 0 80z"/></svg>',
  peak: '<svg viewBox="0 0 576 512"><path d="M256 32c12.5 0 24.1 6.4 30.8 17L503.4 394.4c5.6 8.9 8.6 19.2 8.6 29.7c0 30.9-25 55.9-55.9 55.9H55.9C25 480 0 455 0 424.1c0-10.5 3-20.8 8.6-29.7L225.2 49c6.6-10.6 18.3-17 30.8-17zm65 192L256 120 193 224l15.8 18.4c6.1 7.1 17.1 7.1 23.2 0L256 214.8l24 27.6c6.1 7.1 17.1 7.1 23.2 0L321 224z"/></svg>',
  cal: '<svg viewBox="0 0 448 512"><path d="M128 0c17.7 0 32 14.3 32 32V64H288V32c0-17.7 14.3-32 32-32s32 14.3 32 32V64h48c26.5 0 48 21.5 48 48v48H0V112C0 85.5 21.5 64 48 64H96V32c0-17.7 14.3-32 32-32zM0 192H448V464c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V192zm64 80v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H80c-8.8 0-16 7.2-16 16zm128 0v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H208c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H336zM64 400v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H80c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H208zm112 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H336c-8.8 0-16 7.2-16 16z"/></svg>',
};

function pageShell(title, body, on, script) {
  const nav = [['/', 'Sign up'], ['/lookup', 'Lookup'], ['/results', 'Results']]
    .map(([h, t]) => `<a href="${h}" class="${on === h ? 'on' : ''}">${t}</a>`).join('');
  return `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · ${esc(EVENT.name)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>
<header class="top"><div class="wrap"><a class="logo" href="/"><img src="/logo.png" alt="${esc(EVENT.name)}"></a><nav class="nav">${nav}</nav></div></header>
${body}
<footer class="foot"><div class="wrap"><img src="/logo.png" alt=""><div>${esc(EVENT.name)} · ${EVENT.dateLong} · ${esc(EVENT.place)}<br>Registration, timing and photos by 364 Digital. Demonstration site — nothing is charged.</div></div></footer>
${script ? '<script>' + script + '</script>' : ''}
</body></html>`;
}

// ---- Dashboard pages (1.4)
function pageDashLogin(noPassword, wrong) {
  const body = `<div class="login"><h1 class="h-dark">Dashboard</h1><div class="rule"></div>
${noPassword ? '<p>The dashboard password is not set yet. Add the secret <strong>DASH_PASSWORD</strong> to the <strong>illawarra</strong> Worker in Cloudflare.</p>'
    : `<form method="post" action="/dashboard/login">${wrong ? '<div class="err" style="display:block">That password is not right.</div>' : ''}
<label class="f" for="pw">Password</label><input class="t" id="pw" name="password" type="password" autofocus autocomplete="current-password">
<p class="hint">This computer stays signed in for 14 days.</p>
<button class="btn btn-gold" type="submit" style="margin-top:8px">Sign in</button></form>`}</div>`;
  return pageShell('Dashboard', body, '/dashboard');
}

function pageDash() {
  const body = `<div class="dash-wrap">
<div class="dash-head"><div><h1>Dashboard</h1><small>${esc(EVENT.name)} · ${EVENT.dateLong}</small></div>
<div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-gold" href="/api/dash/export">Download Excel</a><a class="btn btn-line" href="/dashboard/logout">Sign out</a></div></div>
<div class="tiles" id="tiles"></div>
<div class="dash-row">
<div class="panel"><h3>By distance</h3><div id="bydist"></div><p class="hint" id="resnote" style="margin-top:12px"></p></div>
<div class="panel chart"><h3>Entries per day</h3><div id="chart"></div></div>
</div>
<div class="panel">
<h3>Entrants</h3>
<div class="dash-tools"><input class="t" id="q" placeholder="Search name, email or race number" autocomplete="off">
<button type="button" class="choice on" data-d="">All</button>${DIST_ORDER.map((d) => `<button type="button" class="choice" data-d="${d}">${d}</button>`).join('')}</div>
<div class="hint" id="cnt"></div>
<table class="ent"><thead><tr><th>No.</th><th>Name</th><th>Distance</th><th class="hide">Gender</th><th class="hide">Age</th><th class="hide">Entered</th><th>Result</th></tr></thead><tbody id="rows"></tbody></table>
</div>
</div>
<div class="drawer" id="dr"></div>`;
  const script = `
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function money(n){return '$'+Number(n||0).toLocaleString('en-AU');}
function get(u){return fetch(u,{cache:'no-store'}).then(function(r){if(r.status===401){location.href='/dashboard';throw 0;}return r.json();});}
get('/api/dash/summary').then(function(j){
 document.getElementById('tiles').innerHTML=j.tiles.map(function(t){return '<div class="tile"><small>'+esc(t.label)+'</small><b>'+t.n+'</b><span>'+money(t.dollars)+'</span></div>';}).join('');
 document.getElementById('bydist').innerHTML=j.byDist.map(function(d){return '<div class="dist-line"><div><b>'+d.distance+'</b></div><div style="text-align:right"><b>'+d.n+'</b><br><span>'+money(d.dollars)+'</span></div></div>';}).join('');
 document.getElementById('resnote').textContent='Results in: '+j.finishers+' finishers, '+j.dnf+' did not finish.';
 var s=j.series,max=Math.max.apply(null,s.map(function(x){return x.n;}).concat([1])),w=1000,h=190,bw=w/s.length;
 var bars=s.map(function(x,i){var bh=Math.round((x.n/max)*(h-14));return '<rect x="'+(i*bw+0.5).toFixed(1)+'" y="'+(h-bh)+'" width="'+Math.max(bw-1,1).toFixed(1)+'" height="'+bh+'" fill="#222921"><title>'+x.day+': '+x.n+'</title></rect>';}).join('');
 document.getElementById('chart').innerHTML='<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none">'+bars+'<line x1="0" y1="'+(h-0.5)+'" x2="'+w+'" y2="'+(h-0.5)+'" stroke="#CCA976"/></svg><div class="ax"><span>'+(s[0]?s[0].day:'')+'</span><span>Busiest day: '+max+'</span><span>'+(s.length?s[s.length-1].day:'')+'</span></div>';
});
var D='',seq=0;
function load(){var q=document.getElementById('q').value.trim(),my=++seq;
 get('/api/dash/entrants?q='+encodeURIComponent(q)+'&d='+encodeURIComponent(D)).then(function(j){if(my!==seq)return;
  document.getElementById('cnt').textContent=j.rows.length+(j.rows.length===400?'+':'')+' shown';
  document.getElementById('rows').innerHTML=j.rows.map(function(r){return '<tr class="rw" data-bib="'+r.bib+'"><td class="b">'+r.bib+'</td><td><strong>'+esc(r.name)+'</strong>'+(r.demo?'<span class="pill">New</span>':'')+'</td><td>'+r.distance+'</td><td class="hide">'+esc(r.gender)+'</td><td class="hide">'+esc(r.age)+'</td><td class="hide">'+esc(r.entered)+'</td><td>'+esc(r.result||'Entered')+'</td></tr>';}).join('');});}
document.getElementById('q').addEventListener('input',load);
document.querySelectorAll('[data-d]').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('[data-d]').forEach(function(x){x.classList.remove('on');});b.classList.add('on');D=b.dataset.d;load();});});
load();
var dr=document.getElementById('dr');
document.getElementById('rows').addEventListener('click',function(e){var tr=e.target.closest('tr[data-bib]');if(!tr)return;
 get('/api/dash/person/'+tr.dataset.bib).then(function(j){if(!j.ok)return;var p=j.person;
  var rows=[['Race number',p.bib],['Distance',p.distance+' ($'+p.price+')'],['Gender',p.gender],['Age group',p.age],['Email',p.email||'–'],['Mobile',p.phone||'–'],['Entered',p.entered],['Where from',p.source],['Result',p.status==='FIN'?p.time:(p.status==='ENTERED'||p.status==='DNS'?'Entered':p.status)]];
  dr.innerHTML=(p.photo?'<div class="pic" style="background-image:url(\\''+p.photo+'\\')"></div>':'')+'<div class="in"><button class="btn btn-line" id="dx" type="button" style="float:right">Close</button><h2>'+esc(p.name)+'</h2><dl>'+rows.map(function(r){return '<dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd>';}).join('')+'</dl><a class="btn btn-gold" href="/results/'+p.bib+'" target="_blank">Open their results page &rarr;</a></div>';
  dr.classList.add('on');document.getElementById('dx').onclick=function(){dr.classList.remove('on');};});});
`;
  return pageShell('Dashboard', body, '/dashboard', script);
}

// ---- Sign up
function pageSignUp() {
  const card = (k) => {
    const d = DISTANCES[k];
    return `<div class="card"><div class="pic" style="background-image:url('${d.img}')"><span class="bebas">${d.label}</span></div><div class="in">
<div class="tag">${esc(d.tag)}</div><div class="loc">${esc(d.startPlace)}</div><p style="margin:0">${esc(d.blurb)}</p>
<div class="facts"><div><b>$${d.price}</b>Entry</div><div><b>${d.start}</b>Start</div><div><b>${d.cutoff}</b>Cut-off</div><div><b>${d.gain}</b>Climb</div></div></div></div>`;
  };
  const distBtn = (k) => {
    const d = DISTANCES[k];
    return `<button type="button" class="choice" data-dist="${k}"><span class="price">$${d.price}</span>${d.label}<small>${d.start} start · ${esc(d.startPlace)} · ${d.level}</small></button>`;
  };
  const ageBtns = AGE_GROUPS.map((a) => `<button type="button" class="choice" data-age="${a}">${a}</button>`).join('');
  const gBtns = Object.keys(GENDERS).map((g) => `<button type="button" class="choice" data-gender="${g}">${GENDERS[g]}</button>`).join('');
  const dial = COUNTRIES.map(([c, n]) => `<option value="${n}">${c} +${n}</option>`).join('');
  const body = `
<section class="hero" style="background-image:url('${IMG.hero}')"><div class="wrap">
<h1>${esc(EVENT.name)} ${EVENT.year}</h1><div class="rule"></div>
<p>Where the ocean meets the ridge.<br>Two courses. One unforgettable day.<br>A community adventure for every runner.</p>
<div class="btns"><a class="btn btn-gold" href="#enter">Sign up</a><a class="btn btn-outline" href="/results">Race results</a></div>
</div></section>
<section class="strip"><div class="wrap">
<div class="it">${ICON.map}<div><b>Two courses</b><span>6KM &amp; 19KM</span></div></div>
<div class="it">${ICON.peak}<div><b>Coast to ridge</b><span>Ocean views. Ridge trails.<br>Pure Illawarra.</span></div></div>
<div class="it">${ICON.cal}<div><b>${EVENT.dateShort.split(' ')[0]}</b><span>${EVENT.dateShort.split(' ').slice(1).join(' ')} ${EVENT.year}</span></div></div>
</div></section>
<section class="band"><div class="wrap">
<h2 class="h-dark">Choose your adventure</h2><div class="rule"></div>
<p class="lead">From a fast and scenic 6km to a rugged 19km adventure, there's a course for every runner. Both events finish together at Hopetoun Park, Bulli Tops. The event is capped because of the trail location.</p>
<div class="cards">${card('6KM')}${card('19KM')}</div>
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
<div class="step"><h3>1. Your distance</h3><div class="dist">${DIST_ORDER.map(distBtn).join('')}</div>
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
var GEAR=${JSON.stringify(Object.fromEntries(Object.entries(DISTANCES).map(([k, d]) => [k, { price: d.price, gear: d.gear, start: d.start, place: d.startPlace }])))};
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
  d.innerHTML='<h2>You\\'re in, '+esc(j.fname)+'</h2><div class="rule"></div><p class="bebas" style="color:var(--gold);letter-spacing:3px;font-size:20px;margin:0">Race number</p><div class="bib">'+j.bib+'</div>'+
  '<p>'+j.distance+' · ${EVENT.dateLong} · '+g.start+' start, '+esc(g.place)+'</p>'+
  '<p>'+(j.emailed?'Your confirmation is on its way to <strong>'+esc(j.email)+'</strong>.':esc(j.emailNote||'No email was sent.'))+'</p>'+
  '<div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:22px"><a class="btn btn-gold" href="/lookup?q='+j.bib+'">Find my entry</a><a class="btn btn-outline" href="/">Sign up someone else</a></div>';
  d.scrollIntoView({behavior:'smooth',block:'start'});
 }).catch(function(){$('err').textContent='Could not reach the server. Try again.';$('err').style.display='block';b.disabled=false;b.textContent='Sign up';});
});
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
`;
  return pageShell('Sign up', body, '/', script);
}

// ---- Lookup (1.2: photo banner, photo cards)
function pageLookup() {
  const body = `<section class="lk-hero" style="background-image:url('${IMG.c19}')"><div class="wrap">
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
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function card(r){
 var pic=r.photo?'<div class="lk-pic" style="background-image:url(\\''+r.photo+'\\')"></div>':'<div class="lk-pic none"><span>'+r.bib+'</span></div>';
 var res=r.status==='FIN'?'<div class="lk-time">'+r.time+'</div>':r.status==='DNF'?'<div class="lk-time dim">DNF</div>':'<div class="lk-time dim">Entered</div>';
 return '<a class="lk-card" href="/results/'+r.bib+'">'+pic+'<div class="lk-body"><div class="lk-top"><span class="lk-bib">'+r.bib+'</span><span class="lk-dist">'+r.distance+'</span></div>'+
  '<div class="lk-name">'+esc(r.name)+'</div><div class="lk-meta">'+esc([r.gender,r.age].filter(Boolean).join(' · '))+'</div>'+res+'<div class="lk-go">View &rarr;</div></div></a>';}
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
  return pageShell('Lookup', body, '/lookup', script);
}

// ---- Results
function pageResults() {
  const tabs = DIST_ORDER.map((d, i) => `<button type="button" class="choice${i === 0 ? ' on' : ''}" data-tab="${d}">${d}</button>`).join('');
  const body = `<section class="band"><div class="wrap">
<h1 class="h-dark">Results</h1><div class="rule"></div>
<div class="tabs">${tabs}<input class="t" id="f" placeholder="Filter by name" style="max-width:260px;margin-left:auto"></div>
<div id="out"><p>Loading…</p></div>
</div></section>`;
  const script = `
var D=null,T='${DIST_ORDER[0]}';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function draw(){if(!D)return;var f=document.getElementById('f').value.trim().toLowerCase(),d=D.distances[T];
 var rows=d.finishers.filter(function(r){return !f||r.name.toLowerCase().indexOf(f)>=0||String(r.bib)===f;});
 var h='<table class="res"><thead><tr><th>Place</th><th>Name</th><th class="hide">Bib</th><th class="hide">Gender</th><th class="hide">Age</th><th style="text-align:right">Time</th></tr></thead><tbody>'+
 rows.map(function(r){return '<tr class="rw" data-bib="'+r.bib+'"><td class="p">'+r.place+'</td><td><strong>'+esc(r.name)+'</strong></td><td class="hide">'+r.bib+'</td><td class="hide">'+(r.gender==='M'?'Male':r.gender==='F'?'Female':'X')+' '+r.gPlace+'</td><td class="hide">'+esc(r.age||'')+'</td><td class="tm">'+r.time+'</td></tr>';}).join('')+'</tbody></table>';
 var dn=d.dnf.filter(function(r){return !f||r.name.toLowerCase().indexOf(f)>=0;});
 if(dn.length)h+='<p class="bebas" style="font-size:20px;letter-spacing:2px;margin:28px 0 6px">Did not finish</p><p>'+dn.map(function(r){return '<a href="/results/'+r.bib+'">'+esc(r.name)+'</a>';}).join(' · ')+'</p>';
 document.getElementById('out').innerHTML=rows.length||dn.length?h:'<p>Nobody matches.</p>';}
document.querySelectorAll('[data-tab]').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('[data-tab]').forEach(function(x){x.classList.remove('on');});b.classList.add('on');T=b.dataset.tab;draw();});});
document.getElementById('f').addEventListener('input',draw);
document.getElementById('out').addEventListener('click',function(e){var tr=e.target.closest('tr[data-bib]');if(tr)location.href='/results/'+tr.dataset.bib;});
fetch('/api/results').then(function(r){return r.json();}).then(function(j){D=j;draw();});
`;
  return pageShell('Results', body, '/results', script);
}

// ---- One runner
function pageRunner(bib) {
  const body = `<section class="runner-hero" id="hero"><div class="wrap"><div class="sub" id="sub">Race number ${esc(bib)}</div><h1 id="nm">Loading…</h1></div></section>
<section class="band"><div class="wrap">
<div class="stats" id="stats"></div>
<h2 class="h-dark" style="margin-top:46px" id="ph-h">Photos</h2><div class="rule"></div>
<div class="gal" id="gal"></div>
<p style="margin-top:34px"><a class="btn btn-line" href="/results">All results &rarr;</a></p>
</div></section>
<div class="viewer" id="vw"><button class="btn btn-gold x" id="vx" type="button">Close</button><img id="vi" alt=""></div>`;
  const script = `
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
fetch('/api/runner/${esc(bib)}').then(function(r){return r.json();}).then(function(j){
 if(!j.ok){document.getElementById('nm').textContent=j.error;return;}
 document.getElementById('nm').textContent=j.name;
 document.getElementById('sub').textContent=j.distance+' · Race number '+j.bib;
 if(j.hero)document.getElementById('hero').style.backgroundImage="url('"+j.hero+"')";
 var st=j.status==='FIN'?[['Time',j.time],['Overall',j.place+' of '+j.of],[j.gender,j.gPlace+' of '+j.gOf],[j.age||'Age group',j.agPlace?('#'+j.agPlace):'']]
  :j.status==='DNF'?[['Result','DNF'],['Distance',j.distance],['Gender',j.gender],['Age group',j.age]]
  :j.status==='ENTERED'||j.status==='DNS'?[['Status','Entered'],['Distance',j.distance],['Gender',j.gender],['Age group',j.age]]
  :[['Result',j.status],['Distance',j.distance],['Gender',j.gender],['Age group',j.age]];
 document.getElementById('stats').innerHTML=st.map(function(s){return '<div><small>'+esc(s[0])+'</small><b>'+esc(s[1]||'–')+'</b></div>';}).join('');
 var g=document.getElementById('gal');
 if(!j.photos.length){document.getElementById('ph-h').style.display='none';g.innerHTML='<p>No photos for this runner.</p>';return;}
 g.innerHTML=j.photos.map(function(p){return '<button type="button" data-src="'+p.src+'"><img loading="lazy" src="'+p.src+'" alt="'+esc(j.name)+'"></button>';}).join('');
 g.addEventListener('click',function(e){var b=e.target.closest('[data-src]');if(!b)return;document.getElementById('vi').src=b.dataset.src;document.getElementById('vw').style.display='flex';});
});
document.getElementById('vx').addEventListener('click',function(){document.getElementById('vw').style.display='none';});
document.getElementById('vw').addEventListener('click',function(e){if(e.target.id==='vw')this.style.display='none';});
`;
  return pageShell('Results', body, '/results', script);
}
