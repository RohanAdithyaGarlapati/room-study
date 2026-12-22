# Room Study

A bathroom planning campaign for Tampa Bay and Greater Orlando. Homeowners leave with a design board and questions to ask at a consultation. A marketing team can compare the cost and quality of appointments across five channels.

[Try the planner](https://rohanadithyagarlapati.github.io/room-study/) · [Explore the campaign](https://rohanadithyagarlapati.github.io/room-study/campaign.html) · [Open the weekly report](https://rohanadithyagarlapati.github.io/room-study/report/) · [Watch the 15-second reel](https://rohanadithyagarlapati.github.io/room-study/creative/reel.mp4)

![A concept bathroom with warm wood, stone and a garden view](assets/garden.jpg)

## The decision

Which channel earns the next dollar? In the six-week **simulated** dataset, a lead costs $38 on Meta and $101 on Google Search. Once you look at the calendar, Search costs $226 per booking and Meta costs $331. Before increasing spend, check qualification and attendance in each market. The [budget comparison](https://rohanadithyagarlapati.github.io/room-study/campaign.html#budget) lets you shift up to $3,000 and model higher costs on the next dollar. Moving $1,000 from Meta to Search adds an estimated 1.4 bookings at average rates. At a 46% premium on the new Search bookings, that advantage all but disappears. These scenarios illustrate sensitivity and do not predict results.

For the next social test, keep the photograph, offer, audience and follow-up fixed. Change just the headline.

This is an independent portfolio project. The interiors are generated design visualizations. No media spend, appointments, client endorsements or business results are claimed.

## Take a two-minute tour

1. In the [campaign](https://rohanadithyagarlapati.github.io/room-study/campaign.html), compare the question and offer headlines. Use the link builder to test a market and placement.
2. In the planner, pick a style and try “Towels pile up on the sink.” The local classifier suggests a priority that you can change. Save the plan. The event preview shows the steps without sending the text to a server.
3. In the report, filter by market and compare leads, qualified leads, bookings and attendance. Download the example files, import them together and print the weekly brief. A contact link click never counts as a booked appointment.

## Campaign files

| Work | Files |
| --- | --- |
| Paid search | [Keyword and negative list](resources/search-plan.csv) · [Search ad groups](resources/search-ads.csv) |
| Social | [Feed A](creative/meta-a.png) · [Feed B](creative/meta-b.png) · [Story](creative/story.png) · [Vertical video](creative/reel.mp4) |
| Direct mail | [Two-sided 6 × 9 postcard with a tagged QR code](creative/postcard.pdf) |
| Local search | [Tampa Bay](https://rohanadithyagarlapati.github.io/room-study/tampa.html) · [Greater Orlando](https://rohanadithyagarlapati.github.io/room-study/orlando.html) · [Visibility worksheet](resources/visibility.csv) |
| Follow-up | [Two emails for subscribers](resources/follow-up.txt) |
| Analytics | [Event definitions, CRM handoff and launch checks](resources/measurement.md) |

## Use your own data

Import two de-identified CSV files using the report's sample column order. Keep a consistent weekly start date, market and channel across both files. The report processes files locally in the browser.

| File | Columns | Grain |
| --- | --- | --- |
| Spend | `week,market,channel,spend,pieces` | One row per week, market and channel |
| Leads | `lead_id,week,market,channel,stage` | One pseudonymous ID per lead with the latest stage and original acquisition week |

Use `lead`, `qualified`, `booked` or `attended`. Later stages count toward earlier ones. Identical duplicates are ignored and conflicting records need correction. Compare cohorts after the same follow-up window. The demo includes no live ad accounts, tags or CRM connection.

## Run and test

Serve this directory over HTTP to enable image downloads. No build step, keys or third-party packages are required.

```sh
python -m http.server 8000
# Open http://localhost:8000/
node report/report.test.cjs
node tests/budget.test.cjs
node tests/intent.test.cjs
```
