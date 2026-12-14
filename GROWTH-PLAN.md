# Growth Plan
## FindProCleaners: First Listings and Marketing, Months 0–6

**Purpose:** fill the directory with real, useful listings, then bring in people looking for a cleaner
**Budget:** organic first, near-zero spend for six months; small paid tests only once the numbers justify them
**Builds on:** [BRIEF.md](BRIEF.md) (§12 monetisation, §15 success measures), [PRODUCT.md](PRODUCT.md) (positioning and constraints), [CRM-BRIEF.md](CRM-BRIEF.md) (lead intake, claiming, review invitations)
**Version:** 1.0 (draft for review)

---

## 1. Goal and Principle

The site is designed and the town and service pages are built, but the database holds only sample listings. A directory with nothing in it can't rank in search, can't send enquiries, and can't sell anything to cleaners.

**Goal:** supply before demand. Make a few cities genuinely useful first, then send searchers to them.

**Principle:** every listing is accurate and contactable, and its owner can claim, edit or remove it. Forty complete listings in a city beat four hundred thin ones. This is what keeps the promise in PRODUCT.md: a directory that feels fair.

---

## 2. Seed Cities and Targets

### Where we start
| Wave | Cities | Starts |
|---|---|---|
| Seed | Auckland; Wellington (with Lower Hutt and Porirua); Christchurch; Hamilton | Week 2 |
| Next | Tauranga, Dunedin, Palmerston North, Napier–Hastings, Nelson (in that order) | Month 4, if the seed targets are met |
| Baseline | Every other town in all 16 regions | Ongoing, a few listings each so search never dead-ends |

**Rule for adding a city:** the previous wave has reached its listing target and is sending at least 30 leads a month in total. The weekly scorecard (§7) decides, not enthusiasm.

### Core services in every seed city
House cleaning, end-of-tenancy cleaning, commercial and office, carpet cleaning and window cleaning (service slugs `house`, `end-of-tenancy`, `commercial`, `carpet`, `window` in `src/lib/data/services.js`). Deep cleaning, upholstery, pressure washing and post-construction come along with the businesses that offer them.

### Listing targets
| By | Target |
|---|---|
| Week 4 | 15 complete listings per seed city |
| Week 8 | 40+ complete listings per seed city, at least 5 for each core service |
| Month 4 | 60+ per seed city; 20+ in each next-wave city |
| Month 6 | About 400 listings in total; at least 3 in every region |

"Complete" means a completeness score of 80% or more in the CRM: logo, three or more photos, a description of 80 characters or more, services, areas served, and a phone or email that reaches the business.

---

## 3. Building Listings

### 3.1 Sources we use
- **The business's own public details:** its website, its own social pages, its signage and vehicle details it publishes.
- **NZBN and the Companies Office register:** to confirm the legal name, that the business is active, and the start date. This also feeds the Verified badge once its rules are set.
- **Industry bodies, suppliers and franchise networks** that publish member or franchisee lists for the public.
- **Inbound sign-ups** through List your business.
- **Referrals** from cleaners already listed ("Know a good carpet cleaner in your area?").

**Discovery pipeline:** [scripts/discovery/](scripts/discovery/README.md) finds candidate businesses for the seed cities from two sources: a licensed search API, then the details each business publishes on its own website (respecting robots.txt); and the official NZBN register, which also finds businesses with no website. It works in batches of 100, and each batch is checked by hand before the next is fetched. Results are saved as unpublished drafts, and the outreach team works through them in the §3.4 process. It never scrapes Google and never copies descriptions, photos or reviews.

### 3.2 Sources we don't use
- Copying data from Google Maps, Google Places or any other map or directory.
- Importing reviews or star ratings from other platforms.
- Scraping another directory or marketplace.

These breach those platforms' terms, risk the Fair Trading Act and Commerce Commission guidance on reviews, and would undercut our own claim that every review on the site comes from a real customer.

### 3.3 Privacy (Privacy Act 2020)
- A sole trader's name, phone and email are personal information, even when they're used for business.
- Collect only contact details the business already publishes, and only what the listing shows.
- Record where each field came from and the date (a `source` note per listing until the CRM stores it properly).
- Tell the owner their listing exists within 7 days of creating it, with links to claim, edit or remove it.
- Remove a listing within 2 working days of a request, and log the request.
- Never add personal mobile numbers that aren't published for the business.

### 3.4 Outreach process
Each seed city gets a research list of 80–120 businesses, worked through in this order:

| Step | What happens | Done when |
|---|---|---|
| 1. Research | Add the business, its public details and source to the pipeline | Listing drafted, not yet public |
| 2. First email | Short email from the template below | Sent |
| 3. Follow-up call | Two working days later, from the script below | Spoken to, or two attempts made |
| 4. Onboarding | 10-minute call or email exchange: services, areas, photos, logo | Owner has sent what's missing |
| 5. Publish | Listing reaches 80% completeness and goes live | Live and claimed |
| 6. Review invitations | Owner sends the review link to their recent customers (§3.6) | Invitations sent |

Until the CRM backend exists, the pipeline is a shared spreadsheet with one row per business and one column per step, plus the source and date.

**First email (template)**
> Subject: A free listing for {business} on FindProCleaners
>
> Kia ora {first name},
>
> We're building FindProCleaners, a New Zealand directory that helps people find a cleaner near them. Enquiries go straight to you, with no commission and no fee per lead.
>
> We'd like to list {business} in {city}. As one of our first 25 cleaners there, you'd get our Premium listing free for six months: a logo, a photo gallery, a longer description and a highlighted card.
>
> Can I give you a quick call this week to get it set up? It takes about ten minutes.
>
> {name}, FindProCleaners

**Follow-up call (script outline)**
1. Who we are, in one sentence, and why we're calling them in particular (their service and area).
2. What they get: enquiries straight to them, no commission, founding Premium free for six months.
3. What we ask: a complete profile, replying to enquiries within 24 hours, and sending our review link to their recent customers.
4. Book the onboarding step, or note "not interested" and don't call again.
5. If they'd rather not be listed, confirm we won't publish them, and note it.

### 3.5 Founding cleaner offer
- **Who:** the first 25 cleaners to complete their profile in each seed city (and later each next-wave city).
- **What they get:** Premium free for six months (BRIEF.md §12.1), plus a "Founding member" note in the CRM so we remember the promise.
- **What we ask in return:** a complete profile, replies to enquiries within 24 hours, and review invitations sent to all recent customers.
- **Terms:** written plainly, with no automatic billing. In month 5 we ask whether they want to continue on paid Premium or move to the free listing.
- Founding status never affects search order, ratings or review moderation.

### 3.6 First reviews
- Each cleaner gets a personal review link to send to **every** customer from the last three months, never a hand-picked few (Commerce Commission guidance).
- Reviews go through the same moderation as every other review, with the reject reasons in CRM-BRIEF.md §5.5.
- If any incentive is ever offered for reviewing, it's offered to every customer and disclosed beside the reviews.
- We watch for spikes (many reviews in a day, same device, very similar wording) and check them before publishing.
- "Reviewed on FindProCleaners" only ever means reviews written on our site.

---

## 4. Bringing in Customers (Organic)

### 4.1 Search engine foundation
The site already has a page for every town and for every service in each town, and the sitemap only lists places that have listings (`src/routes/sitemap.xml/+server.js`). Empty results pages are noindex. To build on that:
- Verify the site in Google Search Console and Bing Webmaster Tools; submit the sitemap; check indexing weekly.
- Write a unique local introduction for each seed city and its core service pages (local suburbs, rental market, common jobs), never boilerplate with the town name swapped.
- Link every guide (§4.2) to the town and service pages it relates to.
- Track the target searches for each seed city (e.g. "end of tenancy cleaning Hamilton", "carpet cleaners Christchurch") monthly.

### 4.2 Tips and guides (content hub)
Twelve launch articles, two a week from week 6, each answering a real search a customer makes before hiring:

| # | Article | Links to |
|---|---|---|
| 1 | End-of-tenancy cleaning checklist (so you get your bond back) | End-of-tenancy pages, all seed cities |
| 2 | How much does a house clean cost in New Zealand? | House cleaning pages |
| 3 | What to ask a cleaner before you book | Every service |
| 4 | How often should you clean your carpets? | Carpet cleaning pages |
| 5 | Regular cleaner or one-off deep clean: which do you need? | House and deep cleaning |
| 6 | Choosing an office cleaner: a checklist for small businesses | Commercial pages |
| 7 | Window cleaning for two-storey homes: what to expect | Window cleaning pages |
| 8 | Moving house: a room-by-room cleaning timeline | End-of-tenancy and house |
| 9 | Getting a rental ready between tenants (for landlords and property managers) | End-of-tenancy, commercial |
| 10 | Pressure washing decks and driveways safely | Pressure washing pages |
| 11 | Mould in winter: what a cleaner can and can't fix | House and deep cleaning |
| 12 | Cleaning after building work | Post-construction pages |

- Cost guides use ranges gathered from listed cleaners first, then real quote data once leads come in. They say clearly where the figures come from.
- Tenancy articles point to Tenancy Services for the rules rather than restating the law.
- Affiliate product blocks (BRIEF.md §12.3) wait until month 6 or later (§5).

### 4.3 Partnerships
| Partner | What they need | What we offer | Measure |
|---|---|---|---|
| Property managers and letting agencies | End-of-tenancy and between-tenant cleans, often in several towns | A page of complete local listings they can share with tenants and owners | Referral visits and leads by source |
| Moving companies | A cleaner to recommend at the end of a move | The same shareable page, by city | Referral visits |
| Student accommodation and tenancy groups | Bond-clean help for tenants at the end of the year | The end-of-tenancy checklist plus local listings | Visits in November to February |
| Local business associations | Office and retail cleaning for members | A members' page of commercial listings | Commercial leads |

Target: five active partners per seed city by month 4. No referral fees in phase 1; if we ever pay one, it's disclosed (§10).

### 4.4 Listings that bring links back
- Each listed cleaner gets a "Find us on FindProCleaners" badge and a plain link to their profile, for their website, email signature and Google Business Profile.
- Onboarding (§3.4 step 4) includes adding it. Target: 30% of complete listings link back by month 6.
- These links bring visitors, help search rankings and tell customers the cleaner is happy to be reviewed here.

### 4.5 Local and community channels
- **Facebook groups and Neighbourly:** answer "can anyone recommend a cleaner?" posts with something useful (a guide or the town page), within each group's rules. Never post ads in groups that don't allow them. Two hours a week per seed city.
- **Our own Google Business Profile** and listings in reputable New Zealand business directories, with the same name, address and contact details everywhere.
- **Seasonal pushes:** end-of-tenancy in late January to February and at the end of the university year; spring cleaning in September to October; winter mould from June.

### 4.6 Paid tests (month 4 onwards, only if earned)
- **When:** only after a seed city converts at least 3% of profile views into enquiries.
- **What:** Google Ads on two or three high-intent searches in one seed city (e.g. "end of tenancy cleaning Wellington"), up to NZ$300 a month.
- **Keep it if:** the cost per enquiry is under NZ$15 after four weeks. Otherwise stop and put the time back into organic work.
- Paid search never targets cleaners' own business names.

---

## 5. Making Money: When Each Stream Starts

The order matters: charging too early, or adding ads to a thin site, damages the trust everything else depends on.

| Stream | Starts | Condition |
|---|---|---|
| Free listings | Week 2 | Always free (BRIEF.md §12.1) |
| Founding Premium (free) | Week 2 | First 25 complete listings per city |
| Paid Premium | Month 5 (pilot) | The city sends listed cleaners 30+ leads a month |
| Sponsored spots | Month 6, per service and city | That service in that city already gets leads every week |
| Google AdSense | Not before month 6 | 10,000+ sessions a month, and following the BRIEF.md §12.2 placement rules |
| Amazon Associates | Not before month 6 | The guides hub has steady traffic; NZ programme checked (BRIEF.md §12.3) |

Plan names and prices are still open (§10). Whatever they are, paid status never changes ratings, review moderation or the order of organic results (PRODUCT.md).

---

## 6. Timeline

| Phase | Weeks | Focus | Exit check |
|---|---|---|---|
| 0. Foundations | 0–2 | Product dependencies 1, 2 and 4 (§8); outreach templates; research lists for the seed cities; Search Console | Enquiries save and email the cleaner; sign-ups save; analytics live |
| 1. Supply | 2–8 | Outreach and onboarding in the four seed cities; founding offer; review invitations | 40+ complete listings per seed city |
| 2. Demand | 6–16 | Guides hub (two articles a week); partnerships; badges; local channels; Search Console tuning | Organic sessions growing week on week; 30+ leads a month across seed cities |
| 3. Prove and expand | 16–26 | Paid Premium pilot; one paid search test; next-wave cities | Premium conversions from founding members; next-wave cities at 20+ listings |

Phases 1 and 2 overlap on purpose: guides take weeks to rank, so writing starts before supply is finished.

---

## 7. Measures

### 7.1 What we track
| Area | Measure | Month 2 | Month 4 | Month 6 |
|---|---|---|---|---|
| Supply | Complete listings per seed city | 40 | 60 | 75 |
| Supply | Claimed listings (share of all) | 60% | 70% | 75% |
| Supply | Average completeness | 75% | 80% | 85% |
| Demand | Organic sessions a month | 500 | 3,000 | 10,000 |
| Demand | Searches with no results | Under 10% | Under 5% | Under 3% |
| Demand | Profile views that lead to an enquiry | 2% | 3% | 4% |
| Demand | Enquiries a month (all cities) | 10 | 60 | 200 |
| Quality | Leads answered within 24 hours | 70% | 80% | 85% |
| Quality | Reviews per won lead | 0.2 | 0.3 | 0.4 |
| Quality | Removal requests (share of listings created) | Under 5% | Under 3% | Under 2% |
| Revenue | Founding members moving to paid Premium | — | — | 30% |
| Revenue | Sponsored spots booked in open cells | — | — | 50% |

These are first targets, set without real data. We review them at the end of month 2 and adjust once we know the actual conversion rates.

### 7.2 Weekly scorecard (one page, every Monday)
| Line | This week | Last week | Target |
|---|---|---|---|
| New complete listings, by seed city | | | |
| Outreach: contacted / spoken to / onboarded | | | |
| Organic sessions | | | |
| Searches with no results (top 5 queries) | | | |
| Enquiries, by city and service | | | |
| Leads answered within 24 hours | | | |
| Reviews published | | | |
| Partners active | | | |
| One decision for this week | | | |

---

## 8. Product Dependencies

Each item needs its own approval before it's built. The numbers refer to CRM-BRIEF.md where they apply.

| # | Dependency | Needed by | Why |
|---|---|---|---|
| 1 | **Lead intake live:** the Contact this cleaner form saves the enquiry server-side, emails the cleaner and the customer, with spam protection (CRM-BRIEF §5.3) | Week 2 | Today the enquiry and review forms don't save anything; no leads means nothing to show cleaners |
| 2 | **List your business saves sign-ups**, plus a claim-a-listing flow that verifies by the email or phone on file | Week 2 | Inbound supply and the privacy promise to owners (§3.3) |
| 3 | **Review invitation links** a cleaner can send to past customers (CRM-BRIEF §5.5) | Week 4 | First reviews (§3.6) |
| 4 | **Privacy-friendly analytics and Search Console**, with events for search, profile view and enquiry | Week 2 | Every measure in §7 |
| 5 | **CRM backend, phase 1** (the prototype's screens at `/admin`) | Week 8 | One home for outreach, listings and leads instead of a spreadsheet |
| 6 | **Tips and guides hub** route and article template, plus the badge and link snippet page | Week 6 | §4.2 and §4.4 |

---

## 9. Risks

| Risk | Sign | Mitigation |
|---|---|---|
| Cleaners join, get no leads, and lose interest | Founding members stop replying | Set expectations in the first call; keep seed cities dense; send each cleaner a monthly lead report |
| Thin or wrong listings damage trust | Bounced emails, wrong numbers, removal requests | 80% completeness before featuring; source recorded per field; removal within 2 working days |
| Privacy complaints | Owners ask why they're listed | Public business details only; notify within 7 days; one-click remove |
| Review gaming | Spikes of very similar reviews | Invite every customer; same moderation for free and paid; check spikes before publishing |
| Slow search engine traction | Pages indexed but few visits by month 3 | Shift time to partnerships and local channels; improve local introductions |
| The team spreads too thin | Targets missed in several cities at once | Seed-city rule; the weekly scorecard picks one focus each week |

---

## 10. Open Decisions

- Premium and sponsored prices, and plan names (also in PRODUCT.md and CRM-BRIEF.md §11)
- The founding offer's exact size (25 per city) and length (six months)
- Email provider for lead and invitation emails
- What earns the Verified badge (e.g. an active NZBN record plus a check of contact details)
- Whether partners (§4.3) ever receive a referral fee; if so, how it's disclosed
- Who owns each channel, and how many hours a week the team can give outreach versus content
