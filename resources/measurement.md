# Room Study | Measurement and handoff

## Before launch

Agree on an appointment definition, who owns every update, how long a lead remains open and how cancellations count. Finalize service eligibility with the sales team. Confirm at least one designer is accepting visits in the advertised location. Review all imagery and claims and obtain permission before commercial use.

## Tagging contract

Use the campaign link builder for one market and placement at a time. The site reads an allowlist of UTM tags. Do not add contact details to campaign links. During a test visit, open the planner, then expand Campaign event preview. This is a local data layer with no installed analytics tags.

| Event | When | What it can establish |
| --- | --- | --- |
| planner_start | The visitor starts the planner | Planning intent |
| look_selected | A style is selected inside the planner | A preference |
| plan_complete | The visitor reaches the final board | A completed plan, including a service area and priority |
| plan_download | The browser has prepared a download | A save request |
| consultation_click | The visitor follows the external contact link | Outbound interest only |

Use the CRM as the source of truth for qualified leads, bookings and attended appointments. The independent planner does not transmit referral IDs, project details or contact information to the linked business. A live handoff needs an approved referral and consent flow on both properties.

## Production validation

1. Once approved, map allowlisted events in Google Tag Manager. Test with Preview and GA4 DebugView. Keep free text and identifying information out of tags. Test the consent-denied case before enabling measurement.
2. Carry the permitted origin and creative arm into a deduplicated CRM record at intake. Send one confirmed booking per CRM appointment ID. Reconcile calls against forms and handle reschedules without creating another booking.
3. Compare feed A against feed B within one market and platform. Fix image, budget, targeting, landing page, placements and follow-up. Set minimum practical improvement, run length, appointment window and sample-size requirements using a real baseline before launch.
4. Resolve repeated exports upstream. Retain one final stage per record and the original acquisition week. The report ignores exact repeats and flags conflicting lead IDs. Map booked cancellations that did not attend according to a documented policy.
5. Every Monday review recent cohorts separately from mature ones. Look for eligibility drift, sales response delays and cancellations. Move budget only after checking both appointment volume and unit cost.

## Files for the report

Use the downloadable example CSVs in Reports. The importer expects comma-separated fields with the displayed headers and no extra fields. Use anonymous IDs only. Each spend row is unique by week, market and channel. Use the Monday of first touch. For direct mail provide the number of pieces. The report calculates ratios from combined counts. Missing denominators show a dash.

For a direct mail lift test, assign matched street clusters to a mailed arm or a holdout before printing. Track response separately from incremental appointments. Adjust for different household counts. Use full cost including list, print, proofing, postage and handling. Avoid claims about incremental lift when appointment counts are too small.

## Editorial and local listings

Review both showroom profiles for category, hours, address and links. Route paid and organic traffic with distinct tags. Ask all clients at the same milestone for honest reviews. Never condition an invitation on a positive score. Use visibility.csv weekly to record exact mentions and cited links. Track referrals and bookings separately from visibility.
