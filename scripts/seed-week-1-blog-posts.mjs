/**
 * Adds the two Week 1 (January 2027) blog posts.
 *
 * New posts are saved as drafts. Publish them one at a time:
 *   node scripts/seed-week-1-blog-posts.mjs
 *   node scripts/seed-week-1-blog-posts.mjs --publish=what-happens-during-collision-repair   (Mon Jan 4, 9 AM Pacific)
 *   node scripts/seed-week-1-blog-posts.mjs --publish=paint-blending-vs-refinishing          (Thu Jan 7, 9 AM Pacific)
 *
 * Re-running refreshes the text and images. It never unpublishes a live post
 * or changes the date it first went live.
 */
import { PrismaClient } from "@prisma/client";

const posts = [
  {
    slug: "what-happens-during-collision-repair",
    title: "What Happens During Collision Repair? One Hyundai, Step by Step",
    excerpt: "Follow one red Hyundai through our Vacaville shop, from the written estimate and teardown to paint and pickup, and see why estimates can change.",
    category: "Collision Repair",
    coverImage: "/images/blog/collision-repair-teardown-cover.jpg",
    coverAlt: "Illustration of a technician checking the bumper reinforcement on a white SUV with its front bumper removed",
    seoTitle: "What Happens During Collision Repair? | Fix Auto Vacaville",
    seoDescription: "Follow one Hyundai through collision repair in Vacaville, from estimate and teardown to paint and pickup, and learn why estimates can change.",
    content: `Collision repair runs in five stages: a written estimate, insurance approval, teardown, body and paint work, then reassembly and final checks. Teardown matters most, because that's when a shop finds damage nobody could see from the outside.

Below, we follow one red Hyundai Accent through our shop on Peabody Road in Vacaville, so you can see what each stage looks like on a real car.

**Quick answers**

- **Why do estimates change?** The first estimate covers what's visible. Teardown can reveal more.
- **Can a shop add work without asking you?** No. In California, a shop needs your authorization before doing extra work.
- **Can you choose your own shop?** Yes. California law gives you that choice, even on an insurance claim.

## Stage 1: The written estimate

![Red Hyundai Accent with a cracked front bumper pulling away behind the wheel](/images/blog/red-hyundai-front-bumper-damage.jpg "The red Hyundai when it arrived: the front bumper is cracked and pulling away behind the wheel.")

This Hyundai came to us with its front bumper cracked and coming apart. From the outside, that's all you could say for sure.

The first estimate lists the parts and labor for the damage we can see. You can start it two ways:

- [Send photos from your phone](/estimate)
- Stop by 70 Peabody Road, Monday to Friday, 9 AM to 5 PM

In California, [a body shop must give you an itemized written estimate for parts and labor](https://bar.ca.gov/wir). Keep your copy. You'll want it when the final invoice arrives.

## Stage 2: Insurance approval

If you're using insurance, your insurer reviews the estimate before work begins. We work with your insurance company on the estimate and approvals, so you're not carrying messages back and forth.

Your insurer may suggest a shop. The choice is still yours. California's [Auto Body Repair Consumer Bill of Rights](https://www.insurance.ca.gov/01-consumers/105-type/95-guides/01-auto/upload/AutoRepairConsumerBillofRights_Final-3.pdf) says an insurance company can't require you to use a specific body shop. Our [guide to choosing your repair shop](/guides/california-choose-your-repair-shop) explains how that works.

## Stage 3: Teardown

![Red Hyundai Accent in the shop with its front bumper removed for teardown](/images/blog/red-hyundai-bumper-removed-teardown.jpg "The same Hyundai with the front bumper off, so we can check the parts behind it.")

This is the stage most people never see. We take off the damaged parts and look at what's behind them.

A bumper cover is only the outer skin. Behind it are the parts that absorb and spread an impact, along with brackets, wiring and, on many newer cars, sensors. A cover can look lightly scuffed while something behind it is bent or broken.

### What happens if we find more damage?

1. We document it with photos.
2. We update the estimate with the added parts and labor.
3. If it's an insurance claim, the insurer reviews the added work. You may hear this called a **supplement**.
4. [You authorize the added work before we do it](https://www.bar.ca.gov/arsc/newsletters/newsletter/spring-2022/the-importance-of-documentation-a-repair-authorization-case-study).

A changed estimate can be frustrating. It usually means the shop looked properly and found something before you drove on it.

## Stage 4: Body work and paint

Structural work comes first, if the car needs it. Then panels are repaired or replaced, and the new parts are painted.

Paint is more than matching a code on a sticker. Color shifts with age and sun, so painters often fade new color into the panel next to the repair. Read more on [our paint repair page](/services/paint-repair).

## Stage 5: Reassembly and final checks

![Repaired red Hyundai Accent parked outside Fix Auto Vacaville](/images/blog/red-hyundai-collision-repair-finished.jpg "The finished Hyundai outside the shop.")

Now everything goes back on: bumper, lights, trim and sensors. We check how the panels line up and whether the systems work, then clean the car before you pick it up.

If your car has cameras or radar for features like automatic braking or lane keeping, it may need calibration after the repair. Our [ADAS calibration page](/services/adas-calibration) covers when that applies.

## What should you check at pickup?

Take ten minutes and walk around the car with us, in daylight if you can.

- **Panel gaps:** even on both sides
- **Color:** compare the repaired panel with the one beside it, from a few angles
- **Lights and signals:** all working
- **Dashboard:** no new warning lights
- **Paperwork:** the invoice matches the work you approved, and you have the warranty terms in writing

If something feels off after you leave, a [post-collision inspection](/services/post-collision-diagnostics) can check for leftover problems, even if another shop did the repair.

## How long does collision repair take?

It depends on the damage, the parts and the insurance approval. Small bumper and panel repairs are usually measured in days. Structural work or back-ordered parts take longer. We give you a target date up front and update you if it moves.

## Start with a few photos

Damage to your car in Vacaville, Fairfield, Dixon or nearby? [Send us photos for a free estimate](/estimate), or call (707) 898-7313. If you want the full list of what we repair, see our [collision repair page](/services/collision-repair).

## Frequently asked questions

### Why did my repair estimate go up?

The first estimate only covers visible damage. When the shop takes the damaged area apart, it may find broken parts underneath. The shop then updates the estimate and asks for your approval.

### Can I keep the old parts from my car?

Yes, in most cases. In California, you can get replaced parts back if you ask when you authorize the estimate. Some parts are exceptions, such as those sold on an exchange basis.

### What calibrations are needed after a collision?

That depends on your car and what was damaged. Forward cameras, radar and parking sensors are the usual ones. The carmaker's repair procedures say when each needs calibration.

### Can I get a second estimate?

Yes. In California, you can get an independent estimate from a registered body shop, even while your insurance claim is open.`,
  },
  {
    slug: "paint-blending-vs-refinishing",
    title: "Paint Blending vs. Refinishing: Why We Paint the Panel Next to the Damage",
    excerpt: "Why is a door that was never hit on your estimate? See how paint blending and refinishing differ, and when your car needs each one.",
    category: "Collision Repair",
    coverImage: "/images/blog/paint-blending-booth-cover.jpg",
    coverAlt: "Illustration of a painter fading blue base coat from a front fender into the door in a spray booth",
    seoTitle: "Paint Blending vs. Refinishing | Fix Auto Vacaville",
    seoDescription: "Why is the undamaged panel on your estimate? See how paint blending and refinishing differ, and when your car needs each one.",
    content: `Refinishing means painting the panel that was repaired. Blending means fading that same color into the undamaged panel beside it, so your eye can't pick out where new paint meets old. Many repairs need both.

That's why a door that was never hit can show up on your estimate. It's there for color, not because it's damaged.

**Quick answers**

- **Why is an undamaged panel on my estimate?** It's being blended, so the repaired panel matches.
- **Does every repair need blending?** No. It depends on the color, the panel and where the damage sits.
- **Does the paint code guarantee a match?** No. Your car's color has changed since it left the factory.

## What is refinishing?

![Car hood sanded and ready for paint in the booth](/images/blog/hood-sanded-before-paint.jpg "A hood in our paint booth, sanded and ready for the next step.")

Refinishing is the full paint job on a repaired or replaced panel. In simple terms:

1. **Prep:** the surface is repaired and sanded smooth.
2. **Mask:** everything that shouldn't get paint is covered.
3. **Color:** the base color goes on in the booth.
4. **Clear coat:** a clear layer adds shine and protects the color.

![Masked car hood freshly sprayed in the paint booth](/images/blog/hood-masked-and-sprayed.jpg "Masked and sprayed in the booth.")

![Finished car hood with booth lights reflecting in the clear coat](/images/blog/hood-finished-clear-coat.jpg "A finished hood, with the booth lights reflecting in the clear coat.")

## What is blending?

When a repaired panel is painted, the painter carries the color a short way into the next panel and lets it fade out. Then clear coat goes over that panel.

Picture a new front fender on a silver car. The door behind it is fine. If only the fender is painted, even a tiny color difference shows as a hard line where the two meet. Fade the color into the door and that line disappears.

The door is called a **blend panel**. As one industry leader put it, it's painted ["for color match purposes only"](https://www.fenderbender.com/running-a-shop/operations/article/33020147/the-invisible-repair).

## Blending vs. refinishing at a glance

| | Refinishing | Blending |
|---|---|---|
| **Which panel?** | The repaired or replaced one | The undamaged one beside it |
| **Why?** | To restore color, shine and protection | To hide any color difference |
| **How much color?** | The whole panel | Part of the panel, faded out |
| **Clear coat?** | Yes | Yes |
| **On your estimate** | "Refinish" | "Blend" |

## Why doesn't the paint code give a perfect match?

The code tells the painter which color family to start with. It doesn't know what your car has been through.

- **Sun and age:** Vacaville summers are hard on paint. A car parked outside for years won't match its original color exactly.
- **Factory variation:** the same color can differ slightly between production runs.
- **Metallic and pearl flakes:** how the flakes settle changes how the color looks from each angle.

Painters use color tools and test cards to get as close as possible. Blending takes care of the small difference that's left. [Blending to a close match is the industry's standard approach](https://www.fenderbender.com/running-a-shop/operations/article/33019859/blending).

## When is blending not needed?

- The damaged panel stands apart from its neighbors, such as many bumper covers
- The scratch is only in the clear coat and can be polished out
- The repair sits far enough from the edge that the color can fade out inside the same panel
- The whole car is being repainted

If polishing will do the job, we'll tell you. You can read more on our [paint repair page](/services/paint-repair).

## What should you ask about your estimate?

1. Which panels are being refinished, and which are being blended?
2. Why does that panel need blending?
3. Is clear coat included on the full blend panel?
4. What does the paint warranty cover, in writing?

A good shop can answer all four in plain words. If blending is missing from an estimate for a metallic or pearl color, ask why.

## How do you care for new paint?

Ask the shop how long to wait before you wash or wax the car, because it depends on the products used. Until then:

- Skip automatic car washes with brushes
- Rinse off bird droppings and tree sap quickly
- Park in the shade when you can

## Want a second look at your paint?

[Send us a few photos](/estimate) in daylight, one close up and one from about ten feet away. We'll tell you whether it needs polishing, refinishing or blending. You can also call (707) 898-7313 or visit us at 70 Peabody Road in Vacaville.

## Frequently asked questions

### Will I be able to see the repair?

The goal is that you can't. Check it in daylight, from a few angles, before you leave. If you see a difference, point it out so the shop can look at it with you.

### Does insurance cover blending?

It's commonly included when blending is needed for a proper color match on a covered repair. Your insurer decides based on your policy and the estimate. We work with your insurance company on that part.

### Can you paint only the scratch?

Sometimes. A light scratch in the clear coat may polish out. A small repair can often be faded within one panel. Deeper or longer scratches usually mean refinishing the whole panel.

### Is blending the same as a full repaint?

No. Blending touches part of one neighboring panel. A full repaint covers the whole car.`,
  },
];

const publishArg = process.argv.find((a) => a.startsWith("--publish="));
const publishSlug = publishArg ? publishArg.slice("--publish=".length) : null;
if (publishSlug !== null && !posts.some((p) => p.slug === publishSlug)) {
  console.error(`Unknown slug "${publishSlug}". Use one of: ${posts.map((p) => p.slug).join(", ")}`);
  process.exit(1);
}

const prisma = new PrismaClient();

function readingMins(content) {
  return Math.max(5, Math.round(content.trim().split(/\s+/).length / 200));
}

async function main() {
  for (const post of posts) {
    const existing = await prisma.blogPost.findUnique({ where: { slug: post.slug } });
    const published = Boolean(existing?.published) || post.slug === publishSlug;
    const data = {
      ...post,
      readingMins: readingMins(post.content),
      published,
      publishedAt: published ? (existing?.publishedAt ?? new Date()) : null,
    };
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      create: { ...data, authorName: "Fix Auto Vacaville" },
      update: data,
    });
    console.log(published ? "LIVE " : "DRAFT", `/blog/${post.slug}`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
