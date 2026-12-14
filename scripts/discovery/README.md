# Listing discovery pipeline

Finds New Zealand cleaning businesses for the seed cities in [GROWTH-PLAN.md](../../GROWTH-PLAN.md) and saves them as **unpublished drafts** for the outreach team. Nothing it finds goes on the public site until the owner has been contacted and the team promotes it.

Two sources:
- **Web search** (licensed search API): businesses with a website. Details come from each business's own site.
- **NZBN register** (MBIE's official API): registered cleaning businesses, including ones with no website.

**Every discovery run stops after 100 new results** and saves them as a review batch. The next run is refused until a person has checked that batch and approved it (see [Review batches](#review-batches)).

## Rules this pipeline follows

- **No scraping Google.** Google's search and Maps pages are never fetched. Their terms forbid automated scraping, and the Places terms forbid building a directory from their content. Businesses are found through a licensed search API instead.
- **The business's own website is the source.** Only details the business publishes about itself are kept: name, phone, email, address, town, areas and services. Each field records the page it came from and the date.
- **Nothing creative is copied.** Descriptions, photos, logos and reviews stay with the business. The owner supplies them during onboarding. Only a logo's URL is noted, as a hint for the call.
- **Polite fetching.** robots.txt is respected. There's 1 request per second per site and at most 3 pages per site (home, contact, about). The bot identifies itself as `FindProCleanersBot/0.1`, with a link to our contact page. Page HTML is never saved.
- **Register data: businesses, not people.** From the NZBN register only the business's trading name, its own contact details and the town are kept. Directors, shareholders and other people are never read. A sole trader is only kept under a trading name, never their personal name. Addresses are reduced to the town before anything is saved, because many small businesses are run from home.
- **Opt-outs are permanent.** Anything on `fpc_do_not_list`, or a draft marked `opted_out`, is never imported again. The load step refuses data that skipped this check.
- **Privacy Act 2020.** Collect business contact details only. Tell the owner within 7 days once a listing is published, and remove it within 2 working days if they ask (GROWTH-PLAN §3.3).

## Setup

1. Run `supabase/migrations/2026-12-listing-drafts.sql` (adds `fpc_listing_drafts` and `fpc_do_not_list`; neither table can be read with the public key).
2. Add the keys to `.env.local` (gitignored; never commit or share it):

   ```
   SEARCH_API_KEY=...             # Brave Search API (or another licensed provider)
   NZBN_API_KEY=...               # free subscription key from api.business.govt.nz
   SUPABASE_SERVICE_ROLE_KEY=...  # Supabase project settings, API; local scripts only
   NZBN_INDUSTRY_CODES=...        # optional, comma-separated cleaning BIC codes (see below)
   ```

   `PUBLIC_SUPABASE_URL` is read from `.env`.
3. Before the first real run, check the search provider's terms. Its plan must allow storing the result URLs. Swap `providers/brave.js` for another provider if needed; it only has to export `search(query)`.

## Review batches

Both discovery commands hand over at most **100 new results per run**, then stop:

1. Run `npm run discover` (web) or `npm run discover:nzbn` (register). It writes `data/discovery/batches/web-001.csv` (or `nzbn-001.csv`) and stops.
2. Open the CSV and check it. Set the `keep` column to `no` on any row to drop. Leave the `keep` and `key` columns in place, and save as CSV.
3. Run `npm run discover:batch -- approve web` (or `nzbn`). Kept rows are passed on; dropped rows are never offered again.
4. Only now will the next run make batch 002.

`npm run discover:batch -- status` shows every batch and which one is waiting.

## Run order

| Step | Command | Reads → writes (in `data/discovery/`, gitignored) |
|---|---|---|
| Preview the searches | `node scripts/discovery/queries.js` | 80 queries: 8 seed towns × 5 core services × 2 phrasings |
| 1a. Discover, web | `npm run discover` | search API → `batches/web-NNN.csv` (100 at most); approve → `candidates.jsonl`. Search responses are cached in `cache/`. |
| 1b. Discover, register | `npm run discover:nzbn -- --probe` once, then `npm run discover:nzbn` | NZBN register → `batches/nzbn-NNN.csv` (100 at most); approve → `nzbn-candidates.jsonl` |
| 2. Extract (web) | `npm run discover:extract` | → `extracted.jsonl`; only sites not read before |
| 3. Classify (web) | `npm run discover:classify` | → `classified.jsonl` (score 0–100 with reasons; under 60 or franchise pages = "needs a look") |
| 4. Verify (web) | `npm run discover:verify` | NZBN register → `verified.jsonl`; only businesses not checked before |
| 5. Dedupe | `npm run discover:dedupe` | both sources + database (listings, drafts, do-not-list) → `deduped.jsonl`, `dedupe-report.jsonl` |
| 6. Load | `npm run discover:load -- --dry-run`, then without | → `fpc_listing_drafts` (re-runs never reset a draft's status or notes) |
| 7. Export | `npm run discover:export` | → `drafts.csv`, in the outreach spreadsheet's columns |
| After outreach | `npm run discover:promote -- <draftId>` | draft → **inactive** row in `fpc_listings`; switch it on once the profile is complete |

Register rows skip steps 2–4: they come already checked against the register and scored. Where a register business also has a website found by the web search, dedupe keeps the stronger record of the two.

Add `--limit N` to steps 1a (searches), 2 and 4 for a small trial, `--town Hamilton` to step 1a for one city, and `--term cleaners` to step 1b for one search word. `discover:dedupe -- --offline` and `discover:export -- --local` exist for testing without the database.

### The NZBN register source

- The register API searches business **names**. The search words are `NZBN_SEARCH_TERMS` in `config.js`.
- A business is kept when it is registered, based in a seed city, and has a cleaning industry classification. Where the register has no industry recorded, it is kept and flagged for a check.
- The town comes from the business's own addresses before its registered office, which is often an accountant's. A town taken from the registered office alone is flagged for a check.
- **First run:** `npm run discover:nzbn -- --probe` prints the field names of one real record (no values) and what the parser found. The field names follow MBIE's v5 API as we understand it, but the docs couldn't be checked while this was built. If a count shows 0 but the record has that data, adjust `lib/nzbn-entity.js`.
- **Industry codes (optional):** to filter the search by cleaning industry codes, find them on businessdescription.co.nz and set `NZBN_INDUSTRY_CODES`. This sends them as the `industry-code` filter, so check that the API accepts it on a probe run. Without codes, the search runs by name and the industry check happens per record.

## Cost and time (first run)

- **Search:** 80 requests, cached after the first run. Small enough for a free or entry plan; check current pricing.
- **Websites:** a few hundred sites × up to 3 pages, at 1 per second per site. Roughly 20–40 minutes.
- **NZBN:** one lookup per web business, and per register search page and record. Free; responses are cached, so re-runs and later batches only fetch what's new.

## Settings

`config.js` holds the seed towns, query wording, service keywords, the list of excluded directory and social domains, and the limits. Seed towns and services are checked against `src/lib/data/regions.js` and `src/lib/data/services-data.js` on start.

## Tests

`npm run test:discovery` runs offline tests with HTML fixtures:
- phone formats
- town matching with macrons
- service keywords
- robots.txt rules
- JSON-LD extraction
- dedupe and opt-outs, across both sources
- register records reduced without people or streets
- batches: blocking, approval, dropped rows never offered again
- no description text kept

The NZBN endpoint (`NZBN_API_BASE`, default `https://api.business.govt.nz/gateway/nzbn/v5`) and its response fields follow MBIE's published v5 API. Confirm them with one `--limit 1` run once you have a key.
