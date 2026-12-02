import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function readingMins(content) {
  const words = content.trim().split(/\s+/).length;
  return Math.max(5, Math.round(words / 200));
}

const posts = [
  {
    slug: "adas-after-collision-why-calibration-matters",
    title: "ADAS After a Collision: Why Calibration Matters",
    excerpt: "Cameras and radar can lose aim even when the paint looks fine. Vacaville drivers should know what to ask after bumper, grille, or glass work.",
    category: "Safety",
    coverImage: "/images/vehicle-interior-dashboard.jpg",
    coverAlt: "Vehicle dashboard and driver assistance display",
    seoTitle: "ADAS Calibration After Collision | Vacaville Guide",
    seoDescription: "Why ADAS calibration matters after collision or windshield work in Vacaville, which repairs trigger it, and how Fix Auto Vacaville documents it for insurance.",
    content: `Advanced Driver Assistance Systems (ADAS) help with automatic emergency braking, lane keeping, adaptive cruise, blind-spot alerts, and parking aids. Those features rely on cameras, radar, and ultrasonic sensors that must point at the world within tight tolerances.

After a collision - or even after some windshield and suspension jobs - those sensors can be physically fine yet optically misaligned. Driving without required calibration can mean a system that thinks the lane is somewhere it is not.

## Where ADAS sensors usually live

Depending on the vehicle, you may have hardware in:

- The windshield (forward camera)
- Front bumper or grille (radar)
- Side mirrors or quarter panels (blind-spot radar)
- Rear bumper (cross-traffic and parking sensors)
- Emblems and grill shutters on some brands

A "small" parking-lot tap can shift a bracket a few millimeters. That is enough to matter.

## Cosmetic damage can still affect safety

Paint that blends perfectly does not prove the radar bracket behind it is true. OEM and OEM-informed procedures often require static calibration (targets in the bay), dynamic calibration (road drive under conditions), or both after specific repairs.

At Fix Auto Vacaville we identify equipped systems during estimating, include likely calibration steps when procedures call for them, and verify after repairs. Learn more on our [ADAS calibration service page](/services/adas-calibration).

## Common repair triggers

Calibration is frequently required after:

- Front bumper cover, grille, or radar bracket R&I/replace
- Windshield replacement on camera-equipped glass
- Structural or suspension work that changes thrust angle or ride height
- Side mirror replacement with integrated sensors
- Rear body work affecting blind-spot modules

Your owner's manual and OEM repair information decide the exact procedure - not a generic "paint only" assumption.

## How insurance usually treats calibration

When calibration is required to restore the vehicle after a covered loss, it is typically documented on the estimate like any other procedure. Clear photos, scan reports, and OEM references reduce delay. If an adjuster questions a line, we explain why the procedure applies to that VIN.

## What you should ask any shop

1. Will you scan for ADAS-related codes before and after repairs?
2. Which calibrations does the OEM procedure require for my damage?
3. Is calibration done in-house or through a documented partner?
4. Will I receive proof of completion with the delivery paperwork?

Shops that shrug off sensors on modern cars are not protecting your safety systems.

## Vacaville drivers: practical next step

If your vehicle was hit near the bumper, mirror, or glass - even lightly - mention ADAS when you [send a photo estimate](/estimate) or call **(707) 898-7313**. We would rather flag a calibration early than discover it at delivery.

## Real-world example

A bumper cover is replaced after a parking-lot hit. Paint matches. The radar bracket was removed and reinstalled a few millimeters off. Adaptive cruise and automatic braking may behave inconsistently at highway speeds even though no warning light stays on. Calibration restores the aiming the OEM procedure requires.

That is why estimating should mention sensors when the damaged zone includes them - not as an upsell, as a safety restore step.

## Documentation that helps insurers approve calibration

We reference OEM procedures, pre/post scans when applicable, and clear photos of sensor-adjacent damage. Adjusters move faster when the "why" is written in the estimate narrative instead of debated after the car is painted.

## Questions to put on your estimate notes

When you [send photos](/estimate), write the year/make/model and any dash warnings that appeared after the hit. Mention prior windshield work if the forward camera sits in the glass. Those details let us check OEM procedures before parts are ordered, not after the car is already torn down.

## Frequently asked questions

### Does every fender bender need ADAS calibration?
No. It depends on the vehicle and which parts were removed or replaced. Equipped vehicles with sensor-adjacent damage should be evaluated against OEM procedures.

### Can I skip calibration if the warning light is off?
Not safely. Some misalignments do not illuminate a light immediately. Follow the required procedure for the repair performed.

### Is calibration only for luxury brands?
No. Many mainstream models from the last several model years include camera or radar features that need post-repair aiming.

### How long does calibration add to repair time?
It varies by vehicle and whether static, dynamic, or both are required. We include realistic timing when we build the repair plan.`,
  },
  {
    slug: "collision-repair-near-fairfield-and-dixon",
    title: "Collision Repair Near Fairfield and Dixon",
    excerpt: "Solano County drivers from Fairfield and Dixon use Fix Auto Vacaville for photo estimates, insurance-friendly repairs, and clear communication on Peabody Road.",
    category: "Local",
    coverImage: "/images/repair-workshop-service-bays.jpg",
    coverAlt: "Organized collision shop tools and service bays",
    seoTitle: "Collision Repair Near Fairfield & Dixon | Fix Auto Vacaville",
    seoDescription: "Collision and auto body help for Fairfield and Dixon drivers at Fix Auto Vacaville on Peabody Road - photo estimates, insurance coordination, and ADAS-aware repairs.",
    content: `Fairfield and Dixon drivers often want a collision shop that is close enough for drop-off, responsive on the phone, and careful with modern vehicle systems. Fix Auto Vacaville at **70 Peabody Road** regularly helps Solano County customers who prefer a clear estimate over the closest unknown bay.

## Why Fairfield and Dixon customers choose Vacaville

Distance matters, but so does process. Drivers tell us they want:

- Honest photo-first triage when the car still drives
- Insurance paperwork that does not require five follow-up calls
- Paint and panel work that respects adjacent finishes
- ADAS awareness after bumper and glass-related hits

If you are comparing shops, start without another wasted trip: [upload photos](/estimate).

## Area pages for local search

We maintain dedicated pages for nearby communities:

- [Collision help near Fairfield](/areas/fairfield)
- [Collision help near Dixon](/areas/dixon)
- [Collision help near Winters](/areas/winters)

Those pages pair with this guide so navigational and "near me" style searches reach accurate NAP information: Fix Auto Vacaville, 70 Peabody Road, Vacaville, CA 95687, (707) 898-7313.

## How the out-of-town workflow usually looks

1. Send a [photo estimate](/estimate) with claim number if you have one
2. We call with preliminary scope and questions
3. Schedule drop-off around your commute on I-80 / local connectors
4. Coordinate rental if your policy includes it
5. Pick up after final quality check and any required calibrations

Spanish-speaking customers can begin on our [Español page](/es).

## Insurance and shop choice still apply

Living in Fairfield or Dixon does not change California shop-choice basics. You can request Fix Auto Vacaville on the claim even if a carrier first suggests another facility. See [insurance steering guidance](/blog/insurance-steering-and-your-rights-in-california).

## Services beyond the dent

While collision is the core, scheduled maintenance such as oil changes and brake inspections can be arranged when capacity allows - useful if you already plan a Vacaville trip for bodywork.

## Making the drive worth it

Batch errands: photo estimate first, then one drop-off trip with rental pickup planned. Bring claim documents, charging cables, and toll tags out of the car before intake. If you work near Vacaville, midday drop-offs often beat rush-hour Peabody Road traffic.

Winters and Travis-adjacent drivers use the same workflow - clear photos, weekday calls, scheduled intake.

## What "insurance-friendly" should mean

It should mean accurate documentation, responsive adjuster callbacks, and no mystery supplements after paint. It should not mean silently accepting every aftermarket part decision without disclosure. Ask us what your estimate specifies and why.

## Photo-first for busy Solano schedules

Parents coordinating school runs between Fairfield and Vacaville often cannot sit for a long first visit. Upload photos at night, talk with us the next weekday morning, then schedule a single drop-off. That workflow is built for real Solano County calendars, not ideal lab conditions.

## Frequently asked questions

### How far is the shop from central Fairfield?
Plan a short drive to Peabody Road in Vacaville. Many customers photo-estimate first so the visit is for drop-off, not for a first look.

### Do you only work on Vacaville ZIP codes?
No. We routinely help Fairfield, Dixon, Winters, and other nearby drivers.

### Can a tow come from Dixon to your shop?
Yes. Ask the tow provider to deliver to 70 Peabody Road, Vacaville, CA 95687, and notify us so intake is ready.

### What if I need evening updates?
We operate Mon-Fri 9:00 AM-5:00 PM. Status calls and texts happen during shop hours; leave detailed voicemail after hours and we return contact the next business day.`,
  },
  {
    slug: "fix-auto-vacaville-vs-peabody-auto-body",
    title: "Fix Auto Vacaville vs Peabody Auto Body: Same Shop",
    excerpt: "Searching Peabody Auto Body? You have found the same Peabody Road location - now branded Fix Auto Vacaville for collision and auto body repair.",
    category: "Shop news",
    coverImage: "/images/workshop-interior-lit-bay.jpg",
    coverAlt: "Lit collision repair bay interior",
    seoTitle: "Peabody Auto Body → Fix Auto Vacaville | Same Address",
    seoDescription: "Peabody Auto Body is now Fix Auto Vacaville at 70 Peabody Road. Same local team location for collision, body repair, estimates, and maintenance.",
    content: `If you still have a magnet, old invoice, or Google result that says **Peabody Auto Body**, you are in the right place. The shop at **70 Peabody Road, Vacaville, CA 95687** now operates as **Fix Auto Vacaville** under the Fix Auto USA brand.

Same road. Same collision mission. Clearer national warranty story and brand standards alongside local service.

## Same address, updated brand

Customers who visited for bodywork, refinish, or estimates before the brand update do not need a new map pin. Continue to use:

- Address: 70 Peabody Road, Vacaville, CA 95687
- Phone: (707) 898-7313
- Hours: Monday-Friday, 9:00 AM-5:00 PM

Bookmark [fixautovacaville.com](/) for photo estimates, service details, and hours. Fix Auto USA directory pages are brand listings; this site is the primary local experience.

## Why people still search "Peabody Auto Body"

Local memory is sticky. Tow drivers, insurers, and neighbors may still use the former name. Navigational searches like "Peabody Auto Body Vacaville" should land on pages that confirm the continuity - which is why we maintain a dedicated [Peabody Auto Body page](/peabody-auto-body) and this article.

## What you can expect now

- Collision and auto body repair with insurance coordination
- Free [photo estimates](/estimate) and in-person estimates
- ADAS-aware estimating on equipped vehicles
- Maintenance services such as oil changes and brake inspections when scheduled
- Clear communication in English, with Spanish-language help via our [Español landing page](/es)

## For returning customers

Bring prior claim paperwork or photos if you have them. If a rental or deductible question is open from an older visit, call us and we will point you to the right next step - including [payment options](/financing).

## For insurers, tow drivers, and GPS

When someone asks for the destination, give the legal/operating name **Fix Auto Vacaville** plus **70 Peabody Road, Vacaville, CA 95687**. Mentions of Peabody Auto Body still work as a landmark phrase in conversation, but invoices, claims, and maps should use the current brand to avoid payment mismatches.

If an old business card is in your glovebox, keep the phone number - **(707) 898-7313** - and update the name in your contacts.

## Continuity of local service

Collision estimating, refinish, and customer updates remain the core. The Fix Auto brand adds network resources and a clear limited lifetime warranty story for qualifying repairs. Ask for written warranty terms on your work order at delivery.

## Reviews and maps listings

Google and map results may still show historical names in photos or older reviews. Look for **70 Peabody Road** and **(707) 898-7313** as the ground truth. Fresh reviews under Fix Auto Vacaville help future customers find the correct listing - visit our [reviews page](/reviews) if you want to share a recent experience.

## Frequently asked questions

### Did ownership of the building change just because the name changed?
Brand updates and operating names can change while the location continues serving Vacaville. What matters for your repair is the facility doing the work at 70 Peabody Road under Fix Auto Vacaville.

### Will my old warranty still be honored?
Ask us with your invoice details. Fix Auto USA limited lifetime warranty terms apply to qualifying repairs - request written terms for your job.

### Which website should I use?
Use fixautovacaville.com for estimates, chat, careers, and local content. National brand pages are supplemental directories.

### Are you hiring under the new brand?
Yes - see [careers](/careers) for current openings when published.`,
  },
  {
    slug: "how-photo-estimates-work-at-fix-auto-vacaville",
    title: "How Photo Estimates Work at Fix Auto Vacaville",
    excerpt: "Upload clear damage photos and we outline next steps - often before you drive to Peabody Road. Here is exactly what to send and what happens after.",
    category: "Estimates",
    coverImage: "/images/technician-using-precision-tool.jpg",
    coverAlt: "Technician inspecting vehicle damage details",
    seoTitle: "Photo Estimates in Vacaville | Fix Auto Vacaville",
    seoDescription: "Learn how Fix Auto Vacaville photo estimates work: what to photograph, turnaround, insurance vs customer-pay, and when you still need an in-person inspection.",
    content: `Photo estimates let Vacaville drivers start collision planning without waiting for a free Saturday. At Fix Auto Vacaville we use your images to identify likely panel work, refinish needs, and whether sensors or structural inspection should be flagged before parts are ordered.

This is not a gimmick estimate. It is a structured first look that becomes a written repair plan once we confirm fitment and any hidden damage.

## Why photos help both of you

Clear daytime images show panel gaps, paint breaks, lamp cracks, and wheel alignment cues that phone notes cannot. They also create a timestamped record for your insurer.

We still tear down when needed. Bumper covers, for example, can hide impact absorbers or bracket shifts that only appear after removal. Photo estimating sets expectations early so you are not surprised later.

## What to send for a strong photo estimate

Use outdoor light when you can. Avoid heavy blur and extreme night shots.

- Wide shot of the full damaged side (and the opposite side for context)
- Corner three-quarter views of the vehicle
- Close-ups of every dent, crease, scratch, and cracked lens
- Shots that show panel alignment at doors, fenders, and trunk lids
- Interior airbags or dash damage if relevant
- Year, make, model, and mileage in the form - VIN if easy to photograph

Start here: [photo estimate form](/estimate). Include your phone number so we can reach you the same business day.

## What happens after you submit

1. We review images during shop hours (Mon-Fri, 9:00 AM-5:00 PM)
2. We call or text with preliminary findings and insurance vs customer-pay paths
3. We flag likely ADAS, mechanical, or structural follow-ups
4. We schedule drop-off or a live estimate if photos are not enough

If you already have a claim number, put it in the notes. That speeds coordination with the adjuster.

## Photo estimate vs in-person estimate

**Photo-first** works well for parking-lot hits, door dings with paint break, bumper scrapes, and many side-swipe panels when the car still drives safely.

**Come in** when the vehicle pulls to one side, warning lights appeared after the hit, airbags deployed, glass is shattered into the cabin, or you can see frame/rail deformation. We will tell you honestly if photos are insufficient.

## Insurance, deductibles, and approvals

Most collision work runs through insurance. A photo estimate helps the claim start with a real scope instead of a vague verbal range. Your deductible and any betterment items still apply per your policy - see [paying deductibles in Vacaville](/blog/paying-for-collision-repair-deductibles-in-vacaville) and our [payment options](/financing) page.

## Tips that improve accuracy

- Wipe mud or water off the damaged area before shooting
- Include a reference object (hand or tape measure) for deep dents when helpful
- Photograph factory seams and unrepaired panels for paint-match context
- Mention aftermarket parts, prior repairs, or lease/return deadlines in the notes

## Ready when you are

Call **(707) 898-7313** or [upload photos now](/estimate). Prefer Spanish-language help? Visit our [Español page](/es).

## Example photo set that earns a fast review

Imagine a right-rear quarter scrape. A strong set includes the full passenger side, a three-quarter rear corner, close-ups of the paint break, the wheel arch liner if exposed, the tail lamp lens, and a clean shot of the trunk gap. Add the odometer and a note if the trunk still latches.

Blurry night photos force us to ask for reshoots and slow the claim. Daylight or bright shade is worth waiting fifteen minutes.

## What we communicate back to you

Expect a plain-language summary: likely panels, refinish hours range, possible parts, whether the car looks safe to drive, and whether an in-person supplement is probable after teardown. We also say when insurance authorization is the gating item versus shop capacity.

If you are coordinating a rental, tell us early so estimate timing and drop-off day line up - see [rental guidance](/blog/rental-cars-during-collision-repair-vacaville).

## Frequently asked questions

### Is a photo estimate free?
Yes. Submitting photos for a preliminary collision estimate at Fix Auto Vacaville does not require an appointment fee.

### Can photos replace the final invoice?
No. Photos create a preliminary plan. Final charges reflect the approved estimate after any teardown discoveries and insurer agreement when a claim is involved.

### How many photos should I send?
Usually 8-15 clear images beat two blurry ones. Cover wide context plus every damaged zone.

### Do you handle out-of-town drivers?
Yes. Fairfield, Dixon, Winters, and highway travelers regularly start with photos, then schedule drop-off at 70 Peabody Road.`,
  },
  {
    slug: "insurance-steering-and-your-rights-in-california",
    title: "Insurance Steering and Your Rights in California",
    excerpt: "Preferred shop lists are suggestions for most private claims. Here is how Vacaville drivers keep control of where collision repair happens.",
    category: "Insurance",
    coverImage: "/images/friendly-technician-with-customer-car.jpg",
    coverAlt: "Technician speaking with a customer about repairs",
    seoTitle: "Insurance Steering in California | Choose Your Shop",
    seoDescription: "Understand insurance steering in California and how to choose Fix Auto Vacaville for your collision claim without giving up your repair rights.",
    content: `After a crash, the phone call with the insurance company often includes a polite push toward a "preferred" or "network" shop. Those programs can offer convenience. They are not automatically a requirement that you surrender your choice of repair facility.

California consumers generally retain the right to select the body shop that will restore their vehicle. Understanding that distinction prevents rushed decisions in a stressful week.

## Preferred is not the same as required

Insurers may negotiate rates and processes with network shops. They may also offer to schedule for you. For many private passenger claims, that remains a recommendation - not a mandate to avoid the shop you trust.

If someone implies your coverage will vanish unless you use their list, pause and ask for the statement in writing. Then restate your choice calmly.

## What to say on the claim call

Use a clear sentence and repeat it if needed:

"Please assign my claim to Fix Auto Vacaville at 70 Peabody Road, Vacaville, CA 95687. Phone (707) 898-7313."

Follow with your claim number once assigned. You can also start a [photo estimate](/estimate) so the shop and carrier share the same damage story early.

## Why shop choice matters

Paint match, structural diagnosis, ADAS procedures, and communication quality vary. A shop that explains OEM-informed steps and documents calibration is protecting both safety and resale value.

Read the longer walkthrough: [California choose your repair shop](/guides/california-choose-your-repair-shop).

## Red flags to watch

- Pressure to decide before you have seen an estimate
- Vague answers about aftermarket parts without disclosure
- No plan for scanning or ADAS when your vehicle is equipped
- Discouraging you from getting a second opinion

You can always ask Fix Auto Vacaville for a review of another estimate.

## Local context for Vacaville drivers

Whether the loss happened near Peabody Road, on I-80, or while visiting from Fairfield, your claim paperwork should list the facility you choose. Brand directories and old names can confuse search results - if you previously knew us as Peabody Auto Body, see [Fix Auto vs Peabody Auto Body](/blog/fix-auto-vacaville-vs-peabody-auto-body).

## Next step

Call **(707) 898-7313** or [send photos](/estimate). Bring claim details when you have them; we will help with the coordination from there.

## How "steering" usually sounds on the phone

It rarely sounds hostile. It sounds helpful: "We have a shop that can see you tomorrow." Convenience is real. So is your right to compare. Ask whether using another licensed shop changes coverage of reasonable repairs - then choose based on trust, equipment, and communication.

If you already started with Fix Auto Vacaville photos, say so. Momentum helps: an estimate in progress is harder to casually redirect than a blank claim with no shop assigned.

## Keep a paper trail

Follow verbal claim instructions with a short email summarizing your shop choice and address. Save photo-estimate confirmations. If a dispute appears later, contemporaneous notes matter more than memory.

## Working with Fix Auto Vacaville on a steered claim

If a carrier already scheduled another shop, call us with the claim number. In many cases you can redirect before tear-down begins. We will tell you honestly if work has progressed too far for a clean transfer. Starting with our [photo estimate](/estimate) before the first tow decision remains the simplest path.

## Frequently asked questions

### Can my insurer refuse to pay if I choose Fix Auto Vacaville?
Carriers generally owe for reasonable and necessary repairs to restore the vehicle. Shop choice itself is not a valid reason to deny a covered claim. Disputes about price or procedure should be handled through documentation, not silent refusal.

### What if I already dropped the car at a network shop?
You can still request a change in many situations before work is deep underway. Call us and your adjuster promptly.

### Does choosing my own shop slow the claim?
Not when the shop communicates clearly. Photo estimates, scans, and prompt calls usually keep claims moving.

### Is this legal advice?
No. This is practical consumer guidance for Vacaville drivers. For a specific dispute, speak with your insurer in writing and consider professional advice if needed.`,
  },
  {
    slug: "paying-for-collision-repair-deductibles-in-vacaville",
    title: "Paying for Collision Repair: Deductibles in Vacaville",
    excerpt: "What a deductible means on a body shop invoice, when it is due, and how to ask about payment timing before work starts at Fix Auto Vacaville.",
    category: "Insurance",
    coverImage: "/images/blue-sedan-gloss-paint-finish.jpg",
    coverAlt: "Gloss paint finish on a repaired sedan",
    seoTitle: "Collision Repair Deductibles in Vacaville | Payment Tips",
    seoDescription: "Understand collision deductibles and customer-pay balances at Fix Auto Vacaville. Learn what to ask after your estimate and how payment timing usually works.",
    content: `The estimate total and what you write a check for are not always the same number. On insurance jobs, your **deductible** is the portion of a covered loss you owe under your policy. Understanding that before intake prevents delivery-day surprises.

## Deductible basics in plain language

If your collision deductible is $500 and the approved repair is $4,200, you typically owe $500 (plus any non-covered items), while the insurer handles the covered remainder per the agreement.

Comprehensive claims (theft, vandalism, weather) may use a different deductible than collision. Glass coverage can be separate. Always confirm with your declarations page or adjuster.

## Get the estimate first

Do not negotiate payment timing against a vague verbal range. Start with a [photo estimate](/estimate) or in-person inspection so parts, refinish hours, and possible ADAS steps are visible.

Hidden damage discovered at teardown can change totals. Good shops document supplements and keep you informed before painting over unanswered questions.

## What might sit outside the deductible

- Prior unrelated damage you choose to fix at the same time
- Betterment or wear items your policy excludes
- Customer-pay upgrades you request
- Storage or towing outside what the carrier approves

Ask us to separate insurance lines from customer-pay lines on paperwork.

## Ask about timing early

Visit our [payment options page](/financing) or call **(707) 898-7313** to talk through when the deductible is collected for your job. Policies and partners vary; clarity before tear-down is the goal.

If rental coverage is involved, coordinate deductible payment so release of the vehicle is not delayed - see [rental cars during repair](/blog/rental-cars-during-collision-repair-vacaville).

## Customer-pay collision and maintenance

Not every visit is an insurance claim. Parking-lot scuffs below deductible, lease returns, and maintenance (oil, brakes) are often private-pay. We still write a clear estimate so you approve scope first.

## Practical tips for Vacaville drivers

1. Photograph your damage before repairs for your own records
2. Save claim numbers and adjuster emails in one thread
3. Confirm whether a rental deposit is separate from the deductible
4. Ask about card, cash, or other accepted methods when scheduling intake

## Deductible vs total out-of-pocket

Your deductible is one line. Out-of-pocket can also include prior damage you elect to repair, non-covered items, or betterment. We separate those on the estimate so you can approve with eyes open.

If two vehicles in one household are in successive claims, ask each carrier about deductible application - policies differ, and assumptions travel badly between claims.

## Before you authorize teardown

Confirm:

- Deductible amount on this claim type
- How and when it is collected
- Whether a credit card authorization will be held
- How supplements will be communicated

That five-minute conversation prevents most delivery-desk frustration.

## Total-loss conversations

Sometimes an estimate reveals the vehicle may be a total loss under insurer formulas. Deductible handling changes in that path. We document damage accurately either way and help you understand the repair-versus-total discussion with your adjuster - without pressure to choose prematurely.

## Frequently asked questions

### Is the deductible paid to the insurer or the shop?
On many collision repairs the deductible is collected by the shop as part of settling the repair invoice. Confirm on your specific claim.

### What if two parties share fault?
Liability percentages can affect who pays what. Your adjuster explains subrogation; we focus on documenting the repair accurately.

### Can I pay the full repair without insurance?
Yes. Customer-pay jobs are welcome. We will still provide a written estimate before work begins.

### Do photo estimates include the deductible calculation?
Photo estimates outline repair scope and dollars. Your policy deductible is applied when the claim path is confirmed with the insurer.`,
  },
  {
    slug: "rental-cars-during-collision-repair-vacaville",
    title: "Rental Cars During Collision Repair in Vacaville",
    excerpt: "How rental coverage usually works while your car is in the body shop, what to ask your insurer, and how Fix Auto Vacaville helps coordinate timing.",
    category: "Insurance",
    coverImage: "/images/white-sedan-parked-curb.jpg",
    coverAlt: "Sedan parked curbside during repair planning",
    seoTitle: "Rental Cars During Body Shop Repairs | Vacaville",
    seoDescription: "Rental car tips while your vehicle is at Fix Auto Vacaville: coverage questions, when rental days usually start, and how to plan drop-off on Peabody Road.",
    content: `When a collision repair takes days instead of hours, transportation becomes the second problem after the dent. Vacaville drivers often have school runs, I-80 commutes, and work schedules that do not pause for paint dry times.

Here is how rental coordination typically works alongside body shop repairs - and what to clarify before drop-off day.

## Check your policy before you assume coverage

Rental reimbursement is often an optional add-on on your own policy, or it may be provided by the at-fault party's carrier once liability is accepted. Ask:

- Daily dollar limit
- Maximum number of days
- Whether a compact is required or a size match is allowed
- If Enterprise or another partner must be used
- Whether coverage starts at repair authorization or at vehicle intake

Write the answers down. Limits surprise people more often than shop timelines do.

## Timing: when rental days usually begin

Rentals commonly start when the vehicle is in active repair status after the estimate is approved - not always on the day of the first photo estimate. If parts lead times create a wait, ask whether the insurer authorizes rental only after the car is in the bay.

We help you plan drop-off so you are not without a car overnight without a plan. Mention rental needs on your [estimate form](/estimate) or when you call **(707) 898-7313**.

## How Fix Auto Vacaville helps

We coordinate repair status updates that insurers and rental desks need: authorization date, parts delays, and expected completion. Clear communication keeps rental days aligned with actual shop progress instead of guesswork.

If you are coming from Fairfield or Dixon, photo estimating first can reduce an extra trip solely to "see the damage."

## Customer-pay and maintenance visits

Not every visit needs a rental. Many maintenance jobs are same-day wait or short loaner situations depending on schedule. Collision refinish cycles are different because paint and calibration steps need controlled time.

For deductible and payment timing questions, see [deductibles in Vacaville](/blog/paying-for-collision-repair-deductibles-in-vacaville) and [financing / payment options](/financing).

## Practical checklist for drop-off day

1. Confirm rental reservation hours and fuel policy
2. Bring insurance card, claim number, and keys
3. Remove toll tags, garage openers, and personal items
4. Note existing dash warnings so ADAS messages are not a surprise later
5. Keep our shop number saved: (707) 898-7313

## Commuter planning for I-80 and local errands

If you commute toward the Bay Area or Sacramento, match rental class to your real needs (ground clearance, child seats, highway comfort) within policy caps. Confirm whether one-way returns are allowed if a family member drops you at Peabody Road.

Keep fuel receipts only if your rental contract requires them for deposit return. Photograph the rental at pickup and return the same way you document collision damage - it prevents fee disputes that distract from the repair.

## When repairs finish earlier or later than planned

We update you when parts arrive early or a supplement adds time. Share those updates with the rental desk the same day. Silence is what burns unused rental days or creates awkward extensions.

## Customer-pay collision and short rentals

If repairs sit under your deductible and you are private-pay, you can still rent independently. Ask us for a realistic completion window so you do not over-rent by three days "just in case." We would rather give a conservative range than an optimistic one that forces awkward extensions.

## Frequently asked questions

### Will the body shop pay for my rental?
Usually the insurer or your rental endorsement pays within policy limits. The shop helps with timing and paperwork, not by replacing insurance benefits.

### What if my rental days run out before repairs finish?
Call your adjuster as soon as a parts delay appears. Documented status updates from the shop support extension requests.

### Can I get a rental if I am customer-pay?
Sometimes through a rental company directly. Ask us for timing so you only rent for the days the car is truly unavailable.

### Do you have an on-site rental desk?
Ask when you schedule intake - partner availability can vary. We will tell you the current coordination options for your repair dates.`,
  },
  {
    slug: "what-to-do-after-a-car-accident-in-vacaville",
    title: "What to Do After a Car Accident in Vacaville",
    excerpt: "A practical Vacaville checklist after a crash: safety, documentation, insurance claims, choosing your shop, and when photo estimates make sense.",
    category: "Safety",
    coverImage: "/images/grey-sedan-front-three-quarter.jpg",
    coverAlt: "Repaired sedan on the road near Vacaville",
    seoTitle: "What to Do After a Car Accident in Vacaville | Fix Auto",
    seoDescription: "Step-by-step after an accident in Vacaville: document damage, open your claim, choose your body shop, and get a free photo estimate from Fix Auto Vacaville.",
    content: `Getting hit on I-80, at Nut Tree Parkway, or in a Vacaville parking lot is stressful. The goal in the first hour is simple: keep people safe, capture clean evidence, and start a repair path you control.

This guide is written for local drivers who want a clear sequence - not legal advice, but the practical order shops and insurers see every week.

## Stay safe first

If the vehicles can move, get out of live traffic. Turn on hazard lights. Check yourself and passengers for injuries. Call 911 when anyone is hurt, airbags deployed, or the roadway is blocked.

Do not argue fault at the scene. Focus on safety and documentation. If your car is undriveable, arrange a tow to a shop you trust rather than letting the first tow suggestion decide your repair facility.

## Document the scene thoroughly

Photos are often the difference between a smooth claim and weeks of back-and-forth. Capture:

- Wide shots of all vehicles and their positions
- Close-ups of every damaged panel, light, and wheel
- License plates, insurance cards, and the other driver's ID
- Skid marks, debris, traffic signals, and weather conditions
- Interior damage and airbag modules if they deployed

Also write down the time, location (cross streets help), and officer information if a report is filed. Those notes help both your insurer and our estimators at **70 Peabody Road**.

## Exchange information the right way

Collect full names, phone numbers, insurance carriers, policy numbers, and claim contacts. If a rideshare or commercial vehicle is involved, ask for the company name and any fleet claim number on the dashboard or app.

California drivers are generally expected to exchange information after a collision. Keep your own copies; do not rely on the other party to follow up later.

## Notify your insurer promptly

Open the claim as soon as you can. Be factual: who, where, when, and what you photographed. Ask about rental reimbursement, glass coverage, and whether a preferred-shop list is only a suggestion.

In California you can choose your repair shop. Tell the adjuster clearly: you want the vehicle repaired at **Fix Auto Vacaville, 70 Peabody Road, Vacaville, CA 95687**. Preferred network lists are optional for most private passenger claims - see our longer guide on [choosing your repair shop](/guides/california-choose-your-repair-shop).

## Get a repair plan before you commit

A written estimate protects you. If the car still drives, start with a [free photo estimate](/estimate): corner shots, close-ups of damage, and your year/make/model. We review during shop hours and call you with next steps.

Ask whether cameras, radar, or parking sensors sit in the damaged area. Modern vehicles often need [ADAS calibration](/services/adas-calibration) after bumper, grille, or windshield work - even when the paint looks only lightly scratched.

## When to tow straight to the shop

Tow in when the vehicle will not start, steering feels off, fluids are leaking, warning lights appeared after impact, or the frame/suspension looks compromised. Call **(707) 898-7313** so we can coordinate intake and, when needed, rental timing.

## Related reading

- [How photo estimates work](/blog/how-photo-estimates-work-at-fix-auto-vacaville)
- [Insurance steering and your rights](/blog/insurance-steering-and-your-rights-in-california)
- [Collision repair near Fairfield and Dixon](/blog/collision-repair-near-fairfield-and-dixon)

## Vacaville-specific scenarios we see often

Parking-lot scrapes near shopping centers, lane-change contacts on I-80, and low-speed rear-enders at signalized intersections dominate local intake. The paperwork path is similar, but evidence quality differs: lot cameras may help, while freeway impacts need wider context shots of lanes and signage.

If kids were in the car, note child-seat installation after the crash - some seats must be replaced after a moderate or greater impact per manufacturer guidance. Ask your pediatrician or seat maker if unsure.

## How Fix Auto Vacaville supports the first 48 hours

Call **(707) 898-7313** with your claim number when you have it. We can:

- Review [photo estimates](/estimate) during weekday hours
- Explain what the adjuster will likely ask next
- Flag likely [ADAS](/services/adas-calibration) or structural inspection needs
- Help plan tow destination to **70 Peabody Road** instead of a default yard

You stay in control of the shop choice while we handle the repair documentation rhythm.

## Frequently asked questions

### Do I have to use the insurer's recommended body shop?
No. In California you generally may choose the repair facility. Network shops can be convenient, but they are usually not mandatory for a covered private claim.

### Should I get a photo estimate before calling insurance?
You can do either first. Many Vacaville drivers open the claim and send us photos the same day so the estimate and claim number move together.

### What if the other driver has no insurance?
Document everything, call your own carrier about uninsured motorist coverage if you carry it, and still get a professional estimate so you know the repair scope.

### How fast can Fix Auto Vacaville review photos?
During Monday-Friday shop hours we aim to review photo estimates the same business day when images are clear. Complex structural damage may still need an in-person look.`,
  }
];

async function main() {
  for (const post of posts) {
    const reading = readingMins(post.content);
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      create: {
        ...post,
        readingMins: reading,
        published: true,
        publishedAt: new Date(),
        authorName: "Fix Auto Vacaville",
      },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        category: post.category,
        readingMins: reading,
        coverImage: post.coverImage,
        coverAlt: post.coverAlt,
        seoTitle: post.seoTitle,
        seoDescription: post.seoDescription,
        published: true,
      },
    });
    console.log("upserted", post.slug, `(${reading} min)`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
