import type { Service } from "./services";

export const mechanicalServices: Service[] = [
  {
    slug: "oil-change",
    name: "Oil Change",
    shortName: "Oil Change",
    navLabel: "Oil Change",
    title: "Oil Change in Vacaville, CA | Fix Auto Vacaville",
    description:
      "Full synthetic and conventional oil changes in Vacaville. Filter replacement, multi-point inspection, and a written record. Schedule at Fix Auto Vacaville on Peabody Road.",
    primaryKeyword: "oil change Vacaville",
    supportingKeywords: [
      "oil change near me Vacaville",
      "synthetic oil change Vacaville CA",
      "quick oil change Vacaville",
      "car oil change Peabody Road",
    ],
    intent: "transactional",
    h1: "Oil Change in Vacaville",
    heroKicker: "Preventive Maintenance",
    heroLede:
      "Clean oil and a fresh filter protect your engine on I-80 commutes and around town. We use the grade and volume your manufacturer specifies, reset the service reminder when applicable, and flag leaks or worn belts before they strand you.",
    heroImage: {
      src: "/images/technician-under-hood-service.jpg",
      alt: "Technician performing under-hood service during an oil change",
    },
    secondaryImage: {
      src: "/images/technician-inspecting-engine-bay.jpg",
      alt: "Technician inspecting the engine bay after fluid service",
    },
    cardSummary:
      "Oil and filter service with a quick under-hood inspection. Book a time that fits your schedule.",
    problem: {
      heading: "Skipped oil changes cost more than the service",
      body: [
        "Oil breaks down with heat and picks up metal and combustion byproducts. When it is overdue, bearings and cam surfaces wear faster. Sludge can block passages and shorten engine life.",
        "Many Vacaville drivers only notice trouble when the oil light comes on or the engine runs louder. By then you may be facing repairs that cost far more than routine changes.",
      ],
    },
    whatWeDo: {
      heading: "What our oil change includes",
      items: [
        {
          title: "Oil and filter replacement",
          body: "Drain old oil, install a quality filter, and refill to the correct level with conventional, synthetic blend, or full synthetic per your vehicle and driving habits.",
        },
        {
          title: "Fluid and belt check",
          body: "Coolant, brake fluid, power steering, and washer fluid levels checked. Serpentine belt and hoses looked over for cracks or glazing.",
        },
        {
          title: "Tire pressure and lights",
          body: "Tires set to the door-jamb specification. Exterior lights confirmed so you are not surprised at a roadside stop.",
        },
        {
          title: "Service sticker and records",
          body: "Windshield reminder and digital-friendly notes so you know when to return based on miles or months.",
        },
      ],
    },
    benefits: [
      {
        title: "Manufacturer-aligned fluids",
        body: "We follow your owner's manual for viscosity and capacity. No guesswork that voids warranty coverage.",
      },
      {
        title: "Honest interval advice",
        body: "Short trips and dusty roads mean more frequent changes. We tailor the next visit to how you actually drive in Solano County.",
      },
      {
        title: "Problems caught early",
        body: "Small leaks and worn components show up under the hood before they become breakdowns on the highway.",
      },
      {
        title: "Easy scheduling",
        body: "Call or request an estimate online. Most oil changes are completed while you wait or on the same day.",
      },
    ],
    process: [
      { step: "Check in", detail: "Pull up to 70 Peabody Road. We confirm oil type and any concerns you have." },
      { step: "Drain and inspect", detail: "Old oil comes out. We look at color and metal in the drain for warning signs." },
      { step: "Filter and fill", detail: "New filter installed. Fresh oil added to spec. We start the engine and recheck the level." },
      { step: "Walk-through", detail: "We share inspection notes and book your next service if you want a reminder." },
    ],
    localNote:
      "Fix Auto Vacaville on Peabody Road serves daily commuters on I-80 and I-505 and neighbors who want oil changes done locally with the same attention we give collision customers. Stop by when you are in Vacaville for a quick visit or schedule ahead.",
    faqs: [
      {
        q: "How often should I change my oil in Vacaville heat?",
        a: "Follow your manual first. Many modern vehicles use 5,000 to 7,500 mile intervals with synthetic oil. Hot summers and stop-and-go traffic can justify the shorter end. We will recommend a plan based on your vehicle and use.",
      },
      {
        q: "Do you use full synthetic oil?",
        a: "Yes, when your manufacturer requires it or you prefer it. We also offer conventional and synthetic blend. Tell us your model year and engine at booking.",
      },
      {
        q: "Is an oil change while I wait?",
        a: "Most passenger cars are done in under an hour. Heavy trucks or specialty filters may take longer. Call (707) 898-7313 for today's availability.",
      },
      {
        q: "Will you reset my maintenance light?",
        a: "When your vehicle has a service reminder system, we reset it after the change if the procedure is supported for your make and model.",
      },
    ],
    related: ["tires", "brakes", "batteries", "collision-repair"],
    schemaServiceType: "Oil change service",
  },
  {
    slug: "tires",
    name: "Tires",
    shortName: "Tires",
    navLabel: "Tires",
    title: "Tire Service in Vacaville | Rotation, Repair & Replacement",
    description:
      "Tire rotation, balance, flat repair, and new tire installation in Vacaville, CA. Fix Auto Vacaville helps you choose the right tires for California roads.",
    primaryKeyword: "tire service Vacaville",
    supportingKeywords: [
      "tire shop Vacaville",
      "tire rotation Vacaville CA",
      "new tires Vacaville",
      "flat tire repair Vacaville",
    ],
    intent: "commercial + informational",
    h1: "Tire Service in Vacaville",
    heroKicker: "Tires & Wheels",
    heroLede:
      "Worn or wrong tires hurt stopping distance on wet winter roads and summer heat. We measure tread depth, check for uneven wear, and recommend rotation, repair, or replacement so your car handles predictably.",
    heroImage: {
      src: "/images/stacked-tires-service.jpg",
      alt: "Stack of tires ready for installation at the service shop",
    },
    secondaryImage: {
      src: "/images/wheel-and-tire-service.jpg",
      alt: "Wheel and tire being serviced on a vehicle",
    },
    cardSummary:
      "Rotation, balance, puncture repair, and new tires. Get a clear quote before we mount anything.",
    problem: {
      heading: "Tires are your only contact with the road",
      body: [
        "Cupping, low tread, or a slow leak changes how your car tracks in rain and at highway speed. Uneven wear often points to alignment or suspension issues that will ruin a new set if you ignore them.",
        "Vacaville drivers see a mix of freeway miles and parking-lot curb hits. Both show up in the tread. Waiting until a tire fails is risky and inconvenient.",
      ],
    },
    whatWeDo: {
      heading: "Tire services we offer",
      items: [
        {
          title: "Tire inspection and tread depth",
          body: "We measure tread at multiple points, check sidewalls for damage, and note age-related cracking.",
        },
        {
          title: "Rotation and balance",
          body: "Wheels moved to the pattern your vehicle needs. We balance to reduce vibration through the steering wheel and seats.",
        },
        {
          title: "Flat repair",
          body: "Nail holes in the tread area repaired when safe per industry guidelines. We do not patch sidewall damage.",
        },
        {
          title: "Tire sales and installation",
          body: "Major brands and sizes for sedans, SUVs, and trucks. Mount, balance, and dispose of old tires responsibly.",
        },
      ],
    },
    benefits: [
      {
        title: "Straightforward recommendations",
        body: "We tell you when a tire can stay, when to rotate, and when replacement is the safe call.",
      },
      {
        title: "Balanced ride",
        body: "Proper balance cuts highway shake and helps tires wear evenly after new installation.",
      },
      {
        title: "Aligned with suspension health",
        body: "If wear looks odd, we will mention alignment or suspension so you are not buying tires twice.",
      },
      {
        title: "Written estimate",
        body: "Tire and labor pricing explained before work starts. Ask about seasonal promotions when you book.",
      },
    ],
    process: [
      { step: "Inspect", detail: "Tread depth, pressure, and wear pattern on all four corners." },
      { step: "Recommend", detail: "Options for repair, rotation, or replacement with pricing." },
      { step: "Service", detail: "Rotate, balance, patch, or mount new tires per your approval." },
      { step: "Torque and test", detail: "Lug nuts torqued to spec. A short road test when vibration was the concern." },
    ],
    localNote:
      "Our Vacaville shop on Peabody Road is easy to reach from downtown, the Nut Tree area, and highway corridors. Fix Auto Vacaville customers count on us for tires that match how they drive in Solano County, not just the cheapest label on the shelf.",
    faqs: [
      {
        q: "When should I replace my tires?",
        a: "Replace at 2/32 inch tread or if you see cords, bubbles, or sidewall damage. At 4/32 inch many drivers plan ahead, especially before wet season. We will show you the gauge reading.",
      },
      {
        q: "Can you fix a nail in my tire?",
        a: "If the puncture is in the tread and not too large, a proper plug-patch repair is often acceptable. Sidewall punctures require replacement.",
      },
      {
        q: "Do I need an alignment with new tires?",
        a: "New tires do not fix bad alignment. If your old tires wore on one edge or you hit a curb hard, ask about alignment before or after install.",
      },
      {
        q: "How long does a tire rotation take?",
        a: "Typically 30 to 45 minutes including a quick inspection. Same-day appointments are often available if you call ahead.",
      },
    ],
    related: ["brakes", "suspension", "oil-change", "collision-repair"],
    schemaServiceType: "Tire repair and replacement",
  },
  {
    slug: "brakes",
    name: "Brakes",
    shortName: "Brakes",
    navLabel: "Brakes",
    title: "Brake Repair in Vacaville | Pads, Rotors & Inspection",
    description:
      "Brake inspection, pad and rotor replacement, and fluid service in Vacaville, CA. Fix Auto Vacaville restores confident stopping for local drivers.",
    primaryKeyword: "brake repair Vacaville",
    supportingKeywords: [
      "brake shop Vacaville",
      "brake pads Vacaville CA",
      "rotor replacement Vacaville",
      "brake service near Peabody Road",
    ],
    intent: "commercial",
    h1: "Brake Repair in Vacaville",
    heroKicker: "Brake Service",
    heroLede:
      "Squeal, grind, or a soft pedal means your brakes need attention now, not after the next hill on I-80. We measure pad and rotor thickness, check fluid, and repair or replace parts to restore firm, quiet stops.",
    heroImage: {
      src: "/images/technician-hands-with-tools.jpg",
      alt: "Technician hands using tools during brake service",
    },
    secondaryImage: {
      src: "/images/technician-using-precision-tool.jpg",
      alt: "Technician using a precision tool on brake components",
    },
    cardSummary:
      "Full brake inspection with pads, rotors, and hardware. Schedule before noise turns into metal on metal.",
    problem: {
      heading: "Brake problems do not wait",
      body: [
        "Pads wear gradually. When the friction material is gone, rotors get scored and calipers overheat. Moisture in old fluid lowers boiling point and pedal feel suffers.",
        "Heavy traffic and downhill stretches around Vacaville heat up brakes fast. Small issues become safety risks when ignored.",
      ],
    },
    whatWeDo: {
      heading: "Brake services",
      items: [
        {
          title: "Brake inspection",
          body: "Pads, rotors, calipers, hoses, and parking brake checked. Measurements recorded so you see what we see.",
        },
        {
          title: "Pad and rotor replacement",
          body: "Quality friction material installed. Rotors resurfaced or replaced when below minimum thickness or warped.",
        },
        {
          title: "Caliper and hardware service",
          body: "Stuck sliders and worn clips addressed so new pads bed in evenly and last their rated life.",
        },
        {
          title: "Brake fluid exchange",
          body: "Fluid flushed or bled when contaminated or per interval. Proper DOT spec for your vehicle.",
        },
      ],
    },
    benefits: [
      {
        title: "Safety first",
        body: "We will not send you out with pads at metal or rotors under spec.",
      },
      {
        title: "Quiet, smooth stops",
        body: "Correct parts and bedding procedure reduce squeal and vibration.",
      },
      {
        title: "Clear braking report",
        body: "Percent pad life and rotor condition explained without pressure to replace what still has life.",
      },
      {
        title: "Works with your calendar",
        body: "Many brake jobs finish same day. Request an estimate online or by phone.",
      },
    ],
    process: [
      { step: "Road test and lift", detail: "Note pedal feel and noise. Wheels off for visual and measured inspection." },
      { step: "Estimate", detail: "Line-item quote for pads, rotors, fluid, or caliper work as needed." },
      { step: "Repair", detail: "Parts installed, torqued, and hardware lubricated. Rotors cleaned or replaced." },
      { step: "Bedding and final check", detail: "Burnish procedure as applicable. Pedal feel and parking brake verified before handoff." },
    ],
    localNote:
      "Drivers from Vacaville and nearby communities trust Fix Auto Vacaville at 70 Peabody Road for brakes that handle freeway speeds and neighborhood stops. We treat brake work with the same documentation habit we use on collision repairs.",
    faqs: [
      {
        q: "How do I know if I need new brake pads?",
        a: "Many vehicles have wear indicators that squeal lightly when pads are low. Grinding means metal contact. We measure pad thickness; near 3 mm or less is time to plan replacement.",
      },
      {
        q: "Must rotors be replaced with pads?",
        a: "Not always. If rotors are thick enough and smooth, they can be reused or machined. Warped or grooved rotors need replacement or resurfacing for a true pedal.",
      },
      {
        q: "Why does my steering wheel shake when I brake?",
        a: "Often that is rotor thickness variation or warping. Inspection confirms. It can also relate to suspension or tire issues, which we check.",
      },
      {
        q: "How long does a typical brake job take?",
        a: "Front or rear pad replacement is often half a day. Full axle with rotors may take longer. We give a time window when you approve the estimate.",
      },
    ],
    related: ["tires", "suspension", "oil-change", "collision-repair"],
    schemaServiceType: "Brake repair service",
  },
  {
    slug: "batteries",
    name: "Batteries",
    shortName: "Batteries",
    navLabel: "Batteries",
    title: "Car Battery Service in Vacaville | Test, Replace & Install",
    description:
      "Battery testing and replacement in Vacaville, CA. Fix Auto Vacaville installs the right group size and handles terminal corrosion so you start reliably.",
    primaryKeyword: "car battery Vacaville",
    supportingKeywords: [
      "battery replacement Vacaville",
      "auto battery test Vacaville CA",
      "dead battery service Vacaville",
      "battery install Peabody Road",
    ],
    intent: "transactional",
    h1: "Car Battery Service in Vacaville",
    heroKicker: "Electrical / Starting",
    heroLede:
      "Slow cranking on a cold morning or dim headlights often means a weak battery or bad connection. We load-test the battery and charging system, then install a replacement that matches your vehicle's cold cranking needs.",
    heroImage: {
      src: "/images/technician-under-hood-service.jpg",
      alt: "Technician servicing battery and under-hood electrical components",
    },
    secondaryImage: {
      src: "/images/technician-inspecting-engine-bay.jpg",
      alt: "Engine bay inspection including battery and cables",
    },
    cardSummary:
      "Battery test, terminal service, and on-the-spot replacement when you need to get moving again.",
    problem: {
      heading: "A dead battery stops your day",
      body: [
        "Batteries age in California heat. Corrosion on terminals adds resistance. A failing alternator can kill a new battery if nobody tests the full charging circuit.",
        "Jump starts get you going once. They do not fix a battery that will not hold a charge or cables that spark under the hood.",
      ],
    },
    whatWeDo: {
      heading: "Battery services",
      items: [
        {
          title: "Load test and system check",
          body: "Battery tested under load. Alternator output and parasitic drain considered when start issues persist.",
        },
        {
          title: "Battery replacement",
          body: "Correct group size and reserve capacity for your make. Handles and venting installed per manufacturer layout.",
        },
        {
          title: "Terminal and cable service",
          body: "Corrosion cleaned, terminals tightened, and protective spray applied to slow future buildup.",
        },
        {
          title: "Start-stop and AGM options",
          body: "Vehicles with advanced start-stop or heavy electrical load get the battery type they require, not a generic substitute.",
        },
      ],
    },
    benefits: [
      {
        title: "Right battery for your car",
        body: "Size, CCA, and type matched to spec so warranty and electronics stay happy.",
      },
      {
        title: "Charging system peace of mind",
        body: "We confirm the alternator is doing its job before you pay for a battery you did not need.",
      },
      {
        title: "Proper disposal",
        body: "Old batteries recycled according to California rules.",
      },
      {
        title: "Fast turnaround",
        body: "Most swaps take under an hour. Call if you are stranded nearby for same-day help when possible.",
      },
    ],
    process: [
      { step: "Test", detail: "Electronic tester and visual check of cables and hold-down." },
      { step: "Diagnose", detail: "Share results. If the alternator is suspect, we explain next steps." },
      { step: "Replace", detail: "Install new battery, clean posts, torque terminals, and apply protectant." },
      { step: "Verify start", detail: "Confirm strong crank and reset clock or codes if battery disconnect requires it." },
    ],
    localNote:
      "Summer heat in Vacaville shortens battery life. Fix Auto Vacaville on Peabody Road tests and replaces batteries for commuters and families who need reliable starts without a dealership trip.",
    faqs: [
      {
        q: "How long do car batteries last in California?",
        a: "Many last three to five years. Heat and short trips shorten life. We will show test results so you can replace on your schedule, not in a parking lot.",
      },
      {
        q: "Can you test my battery without replacing it?",
        a: "Yes. Testing is the first step. You only pay for a battery if you choose to install one after we explain the numbers.",
      },
      {
        q: "Will disconnecting the battery erase my settings?",
        a: "Some vehicles need radio codes or window relearn procedures. Tell us your model and we will warn you and help with basic resets when possible.",
      },
      {
        q: "Do you install batteries on hybrids?",
        a: "High-voltage hybrid systems need specialized shops. We handle conventional 12-volt starting batteries on most gas and mild hybrid layouts. Call with your VIN if unsure.",
      },
    ],
    related: ["oil-change", "transmission", "towing", "collision-repair"],
    schemaServiceType: "Automotive battery service",
  },
  {
    slug: "suspension",
    name: "Suspension",
    shortName: "Suspension",
    navLabel: "Suspension",
    title: "Suspension Repair in Vacaville | Shocks, Struts & Alignment",
    description:
      "Suspension inspection and repair in Vacaville, CA. Struts, shocks, ball joints, and control arms at Fix Auto Vacaville for a stable, comfortable ride.",
    primaryKeyword: "suspension repair Vacaville",
    supportingKeywords: [
      "strut replacement Vacaville",
      "shock repair Vacaville CA",
      "alignment after suspension Vacaville",
      "steering and suspension Vacaville",
    ],
    intent: "commercial + informational",
    h1: "Suspension Repair in Vacaville",
    heroKicker: "Steering & Suspension",
    heroLede:
      "Clunks over bumps, wandering on the freeway, or uneven tire wear point to worn shocks, struts, or bushings. We inspect the full front and rear suspension and restore control so your vehicle tracks straight.",
    heroImage: {
      src: "/images/technician-under-hood-service.jpg",
      alt: "Technician inspecting vehicle steering and suspension related components",
    },
    secondaryImage: {
      src: "/images/technician-inspecting-engine-bay.jpg",
      alt: "Under-hood and front-end inspection at the service bay",
    },
    cardSummary:
      "Struts, shocks, and worn linkage replaced with quality parts. Alignment recommended when ride height or geometry changes.",
    problem: {
      heading: "Worn suspension hurts tires and safety",
      body: [
        "Struts and shocks control weight transfer in a panic stop. When they fade, stopping distance grows and tires wear in odd patterns.",
        "Potholes on local roads and highway expansion joints hammer bushings and ball joints. Noise today can mean loose steering tomorrow.",
      ],
    },
    whatWeDo: {
      heading: "Suspension work we perform",
      items: [
        {
          title: "Shock and strut replacement",
          body: "Complete strut assemblies or shock pairs installed to restore damping and ride height.",
        },
        {
          title: "Ball joints and tie rods",
          body: "Worn joints that cause play in the steering are replaced before they fail inspection or cause tire scrub.",
        },
        {
          title: "Control arms and bushings",
          body: "Cracked bushings and bent arms addressed so alignment settings can be held.",
        },
        {
          title: "Post-repair alignment check",
          body: "We recommend alignment when suspension geometry changes. We coordinate or advise based on your tire wear goals.",
        },
      ],
    },
    benefits: [
      {
        title: "Stable highway driving",
        body: "Fresh dampers cut float and improve lane stability at speed.",
      },
      {
        title: "Longer tire life",
        body: "Fixing suspension before new tires saves money on the second set.",
      },
      {
        title: "Quiet ride",
        body: "Many clunks come from dry bushings or loose sway bar links we can isolate and fix.",
      },
      {
        title: "Documented inspection",
        body: "You see what is worn and what can wait. No blanket upsell on parts that still measure good.",
      },
    ],
    process: [
      { step: "Road test", detail: "Replicate noise and note steering pull or drift." },
      { step: "Lift inspection", detail: "Check shocks, struts, joints, and bushings for play and leaks." },
      { step: "Approve and repair", detail: "Replace agreed parts with torque-to-spec fasteners and new hardware where needed." },
      { step: "Align and verify", detail: "Alignment scheduled when required. Final road test for noise and tracking." },
    ],
    localNote:
      "Rough pavement between Vacaville neighborhoods and the interstates takes a toll on suspension. Fix Auto Vacaville customers on Peabody Road get repairs that pair with our tire and brake expertise so the whole contact patch system works together.",
    faqs: [
      {
        q: "How do I know if my struts are bad?",
        a: "Oil leaking down the strut body, cupped tire wear, nose dive when braking, or excessive bounce after a bump are common signs. We confirm with a bounce test and visual check on the lift.",
      },
      {
        q: "Should I replace shocks in pairs?",
        a: "Yes for left and right on the same axle so handling stays balanced. We will quote front, rear, or all four based on wear.",
      },
      {
        q: "Is alignment required after strut work?",
        a: "Often yes when ride height or camber changes. We will tell you when alignment is part of the job so tires wear evenly.",
      },
      {
        q: "Can suspension noise be something simple?",
        a: "Sometimes. Sway bar links and loose heat shields mimic major failures. Inspection separates quick fixes from deeper work.",
      },
    ],
    related: ["tires", "brakes", "transmission", "collision-repair"],
    schemaServiceType: "Automotive suspension repair",
  },
  {
    slug: "transmission",
    name: "Transmission",
    shortName: "Transmission",
    navLabel: "Transmission",
    title: "Transmission Service in Vacaville | Fluid, Diagnosis & Repair",
    description:
      "Transmission fluid service and repair diagnosis in Vacaville, CA. Fix Auto Vacaville helps with slips, hard shifts, and maintenance intervals.",
    primaryKeyword: "transmission service Vacaville",
    supportingKeywords: [
      "transmission repair Vacaville",
      "transmission fluid change Vacaville CA",
      "automatic transmission service Vacaville",
      "transmission shop near Vacaville",
    ],
    intent: "commercial",
    h1: "Transmission Service in Vacaville",
    heroKicker: "Drivetrain",
    heroLede:
      "Hesitation, burnt smell, or a lit transmission warning demands attention. We start with fluid condition and level, scan for codes, and recommend service or repair paths that match your vehicle's design, including CVT and conventional automatics.",
    heroImage: {
      src: "/images/technician-under-hood-service.jpg",
      alt: "Technician checking fluids and drivetrain related service points",
    },
    secondaryImage: {
      src: "/images/technician-inspecting-engine-bay.jpg",
      alt: "Technician inspecting engine bay during drivetrain diagnosis",
    },
    cardSummary:
      "Fluid exchange, filter service where applicable, and honest diagnosis when shifts feel wrong.",
    problem: {
      heading: "Transmission trouble gets expensive fast",
      body: [
        "Heat is the enemy of automatic fluid. Towing, stop-and-go, and neglected changes turn fluid dark and varnish builds on valves. Slipping follows.",
        "Some manufacturers label fluid as lifetime. In the real world, heat and miles still matter. Service at the right interval is cheaper than overhaul.",
      ],
    },
    whatWeDo: {
      heading: "Transmission services",
      items: [
        {
          title: "Fluid inspection and exchange",
          body: "Check level, color, and smell. Perform drain and fill or machine exchange per manufacturer guidance.",
        },
        {
          title: "Filter and pan service",
          body: "When accessible, filter and gasket replaced with correct fluid type and volume.",
        },
        {
          title: "Diagnostic scan and road test",
          body: "Retrieve transmission codes, monitor live data, and verify shift quality on the road.",
        },
        {
          title: "Repair coordination",
          body: "Internal repairs beyond fluid service may need specialized rebuild. We explain options and timelines clearly.",
        },
      ],
    },
    benefits: [
      {
        title: "Correct fluid spec",
        body: "ATF, CVT fluid, and dual-clutch fluids are not interchangeable. We use what your label requires.",
      },
      {
        title: "Early problem detection",
        body: "Brown fluid and metal in the pan are warnings. Addressing them early may extend transmission life.",
      },
      {
        title: "Clear shift expectations",
        body: "After service we road test so you feel the difference before you leave Peabody Road.",
      },
      {
        title: "Estimate before major work",
        body: "No teardown without your written approval on cost and scope.",
      },
    ],
    process: [
      { step: "Interview", detail: "When slips happen, any towing, and last fluid service date." },
      { step: "Scan and sample", detail: "Codes, fluid check, and visual leak search." },
      { step: "Service or plan", detail: "Fluid service completed or repair plan presented with parts and labor." },
      { step: "Verify", detail: "Road test and reset adaptations when the procedure calls for it." },
    ],
    localNote:
      "Vacaville hills and freeway merging load your transmission every day. Fix Auto Vacaville offers fluid services and diagnosis so local drivers know where they stand before a small slip becomes a major repair.",
    faqs: [
      {
        q: "How often should transmission fluid be changed?",
        a: "Follow your owner's manual. Many vehicles benefit every 30,000 to 60,000 miles under normal use. Severe use, heat, or dark fluid means sooner. We will show you the dipstick or fill port condition.",
      },
      {
        q: "Is a flush or drain-and-fill better?",
        a: "It depends on age, fluid condition, and manufacturer warnings. Some high-mileage units do better with a simple drain and fill. We recommend the method that fits your transmission, not a one-size package.",
      },
      {
        q: "My check engine light is on and shifts feel harsh. Can you help?",
        a: "Yes. We scan, road test, and inspect for leaks and external sensors first. Major internal repair is quoted separately if needed.",
      },
      {
        q: "Do you service manual transmissions?",
        a: "We can handle fluid service on many manuals. Clutch replacement scope varies by vehicle. Call with year, make, and model for guidance.",
      },
    ],
    related: ["oil-change", "suspension", "towing", "collision-repair"],
    schemaServiceType: "Transmission fluid service",
  },
  {
    slug: "towing",
    name: "Towing",
    shortName: "Towing",
    navLabel: "Towing",
    title: "Towing in Vacaville | Accident & Breakdown Tow to Fix Auto",
    description:
      "Local towing to Fix Auto Vacaville on Peabody Road. After a collision or breakdown, get your vehicle to our Vacaville shop for estimate and repair.",
    primaryKeyword: "towing Vacaville",
    supportingKeywords: [
      "tow truck Vacaville CA",
      "accident towing Vacaville",
      "breakdown tow Vacaville",
      "tow to body shop Vacaville",
    ],
    intent: "transactional",
    h1: "Towing in Vacaville",
    heroKicker: "Tow & Recovery",
    heroLede:
      "When you cannot drive it, you still need a safe place for the vehicle. We coordinate towing to Fix Auto Vacaville so your car arrives at the same shop that will estimate and repair it, cutting confusion with insurers and adjusters.",
    heroImage: {
      src: "/images/grey-sedan-front-three-quarter.jpg",
      alt: "Grey sedan ready for towing or intake at the repair facility",
    },
    secondaryImage: {
      src: "/images/repair-workshop-service-bays.jpg",
      alt: "Repair workshop service bays where towed vehicles are received",
    },
    cardSummary:
      "Arrange tow to our Vacaville location after an accident or non-start situation. We help with the next steps for repair.",
    problem: {
      heading: "The wrong tow destination delays everything",
      body: [
        "After a crash or mechanical failure, where the car lands matters. A random lot adds fees. A shop that does not handle your damage type sends you elsewhere.",
        "Insurance photos and keys need to stay with a shop that documents damage on arrival. Towing straight to Fix Auto Vacaville starts the claim path in one place.",
      ],
    },
    whatWeDo: {
      heading: "How our towing coordination works",
      items: [
        {
          title: "Tow to our Peabody Road shop",
          body: "Directed towing into our secured lot so intake and photos begin on day one.",
        },
        {
          title: "Accident and disablement intake",
          body: "We record arrival condition, mileage, and your contact details for estimate scheduling.",
        },
        {
          title: "Insurance and claim alignment",
          body: "For collision tows we align with your carrier process so the vehicle is where the adjuster expects it.",
        },
        {
          title: "Mechanical non-starts",
          body: "Vehicles that need diagnosis for engine, transmission, or electrical issues can still tow here for evaluation and referral if needed.",
        },
      ],
    },
    benefits: [
      {
        title: "One destination",
        body: "Tow, estimate, and repair under the Fix Auto Vacaville name you already trust for body work.",
      },
      {
        title: "Faster paperwork",
        body: "Keys and VIN stay with the shop writing the estimate. Less back and forth for you.",
      },
      {
        title: "Local knowledge",
        body: "We know Vacaville roads and common accident corridors. Directions to our bay are clear for tow operators.",
      },
      {
        title: "After-hours guidance",
        body: "Call (707) 898-7313 when you need instructions for where the truck should go tonight.",
      },
    ],
    process: [
      { step: "Call us", detail: "Tell us location, damage type, and insurance if applicable." },
      { step: "Dispatch tow", detail: "We share shop address and gate instructions with your tow provider or partner." },
      { step: "Arrival intake", detail: "Vehicle photographed and checked in. You get a contact for estimate timing." },
      { step: "Repair path", detail: "Collision or mechanical next steps scheduled with your approval." },
    ],
    localNote:
      "Fix Auto Vacaville at 70 Peabody Road is the logical tow-in point for Vacaville accidents and breakdowns near I-80 and I-505. Bringing the vehicle here keeps your repair story in one file at a shop you can visit in person.",
    faqs: [
      {
        q: "Can you send a tow truck right now?",
        a: "We work with towing partners and can guide dispatch to our address. Coverage and wait times depend on your location and time of day. Call for current availability.",
      },
      {
        q: "Does insurance pay for towing?",
        a: "Many policies include towing or accident recovery. Save your receipt and ask your adjuster. We help document that the vehicle came directly to our shop.",
      },
      {
        q: "My car was towed by police after a crash. Can I have it brought to you?",
        a: "Often yes once release is approved. Call us with the holding yard name and we will help coordinate the second leg to Vacaville.",
      },
      {
        q: "Do you tow motorcycles or large trucks?",
        a: "Capabilities vary. Describe the unit and we will confirm whether our partners can handle it or suggest an appropriate carrier.",
      },
    ],
    related: ["collision-repair", "batteries", "transmission", "rental"],
    schemaServiceType: "Vehicle towing service",
  },
  {
    slug: "detailing",
    name: "Detailing",
    shortName: "Detailing",
    navLabel: "Detailing",
    title: "Auto Detailing in Vacaville | Wash, Interior & Paint Care",
    description:
      "Interior and exterior detailing in Vacaville after repair or for everyday refresh. Fix Auto Vacaville restores shine and cabin cleanliness.",
    primaryKeyword: "auto detailing Vacaville",
    supportingKeywords: [
      "car detailing Vacaville CA",
      "interior detail Vacaville",
      "car wash and detail Vacaville",
      "detailing after body repair",
    ],
    intent: "commercial",
    h1: "Auto Detailing in Vacaville",
    heroKicker: "Detailing",
    heroLede:
      "Dust, road film, and coffee stains build up while you focus on driving. Our detailing packages clean the cabin, brighten paint, and leave your vehicle presentation-ready after repair or for your own pride of ownership.",
    heroImage: {
      src: "/images/vehicle-wash-and-detail-after-repair.jpg",
      alt: "Vehicle wash and detail after repair in the shop lot",
    },
    secondaryImage: {
      src: "/images/blue-sedan-gloss-paint-finish.jpg",
      alt: "Blue sedan with gloss paint finish after detailing",
    },
    cardSummary:
      "Exterior wash, interior vacuum and wipe-down, and optional paint enhancement. Book with your repair or on its own.",
    problem: {
      heading: "A clean car protects value",
      body: [
        "Road tar and bug acid etch clearcoat. UV fades plastic dash panels. Grime in carpet holds moisture and odor.",
        "After body work, polishing removes compound residue and restores uniform gloss. Skipping detail leaves a great repair looking dull.",
      ],
    },
    whatWeDo: {
      heading: "Detailing options",
      items: [
        {
          title: "Exterior wash and decontamination",
          body: "Hand wash, wheel clean, and removal of surface contaminants that stick to fresh paint.",
        },
        {
          title: "Interior vacuum and wipe",
          body: "Seats, carpets, console, and glass cleaned. Pet hair and light stains addressed within package scope.",
        },
        {
          title: "Paint enhancement",
          body: "Light polish or wax to boost gloss on daily drivers. Heavy correction quoted separately.",
        },
        {
          title: "Post-repair finish care",
          body: "Vehicles leaving collision work get wash and vacuum so you pick up a car that looks as good as it drives.",
        },
      ],
    },
    benefits: [
      {
        title: "Repair plus presentation",
        body: "Combine detail with pickup so you do not drive a clean panel next to a dusty door.",
      },
      {
        title: "Gentle on new paint",
        body: "We use methods safe for fresh clearcoat when your vehicle just left the booth.",
      },
      {
        title: "Healthier cabin",
        body: "Less dust and allergen buildup for families who log miles on Solano County roads.",
      },
      {
        title: "Flexible packages",
        body: "Ask for interior only, exterior only, or full detail. We quote before we start.",
      },
    ],
    process: [
      { step: "Choose package", detail: "Tell us if this is post-repair or maintenance detail." },
      { step: "Prep", detail: "Remove loose items if you want glove box privacy. We note existing damage." },
      { step: "Detail", detail: "Wash, interior, and paint steps performed in bay and shaded areas as weather allows." },
      { step: "Final walk", detail: "You inspect before payment. Touch-ups done if something was missed in scope." },
    ],
    localNote:
      "Customers across Vacaville know Fix Auto Vacaville for collision work that comes back washed. Our detailing service on Peabody Road is available for any driver who wants that same level of finish without body damage.",
    faqs: [
      {
        q: "Is detailing included after collision repair?",
        a: "Many repairs include a wash and vacuum at return. Ask your estimator. Standalone detail visits can be booked anytime.",
      },
      {
        q: "How long does a full detail take?",
        a: "A few hours for standard packages. Heavy pet hair or paint correction needs more time and a separate quote.",
      },
      {
        q: "Will detailing scratch my new paint?",
        a: "We avoid harsh brushes on fresh paint. Soft wash mitts and appropriate dry methods protect the finish we just repaired.",
      },
      {
        q: "Do you offer ceramic coating?",
        a: "We focus on wash, interior, and light polish. Ask about current add-ons. We will be honest if a specialist is a better fit for long ceramic warranties.",
      },
    ],
    related: ["collision-repair", "rental", "oil-change", "tires"],
    schemaServiceType: "Automotive detailing service",
  },
  {
    slug: "rental",
    name: "Rental",
    shortName: "Rental",
    navLabel: "Rental",
    title: "Rental Vehicles in Vacaville | While Your Car Is in the Shop",
    description:
      "Rental vehicle assistance while your car is repaired at Fix Auto Vacaville. Stay mobile in Vacaville during collision or mechanical service.",
    primaryKeyword: "rental car Vacaville repair",
    supportingKeywords: [
      "loaner car Vacaville body shop",
      "rental during auto repair Vacaville",
      "enterprise near Fix Auto Vacaville",
      "replacement vehicle Vacaville CA",
    ],
    intent: "commercial + informational",
    h1: "Rental Vehicles in Vacaville",
    heroKicker: "Mobility While We Work",
    heroLede:
      "Repairs take days, not minutes. We help you understand rental coverage through your insurer and coordinate with Enterprise when a replacement vehicle is needed - so work and family schedules stay on track while your car is in our bays.",
    heroImage: {
      src: "/images/white-sedan-parked-curb.jpg",
      alt: "White sedan parked at the curb representing a rental replacement vehicle",
    },
    secondaryImage: {
      src: "/images/friendly-technician-with-customer-car.jpg",
      alt: "Friendly technician with a customer by their vehicle",
    },
    cardSummary:
      "Rental coordination when your vehicle is at Fix Auto Vacaville. We explain insurance benefits and local options.",
    problem: {
      heading: "No car means missed work and errands",
      body: [
        "A collision or long mechanical job leaves you without transport. Relying on rideshare adds cost and stress.",
        "Rental terms, deductibles, and daily limits confuse people mid-claim. You need clear answers before you sign at a counter.",
      ],
    },
    whatWeDo: {
      heading: "How we help with rentals",
      items: [
        {
          title: "Insurance rental coverage review",
          body: "We explain common policy limits for replacement vehicles during covered repairs when you share adjuster details.",
        },
        {
          title: "Rental timing with repair schedule",
          body: "We align pickup and return with realistic repair milestones so you are not paying extra days without need.",
        },
        {
          title: "Local vendor guidance",
          body: "Directions to nearby rental agencies from our Peabody Road location for quick pickup.",
        },
        {
          title: "Direct repair program familiarity",
          body: "We speak the language adjusters expect so rental authorization ties to the estimate on file.",
        },
      ],
    },
    benefits: [
      {
        title: "Less downtime",
        body: "Stay on the road while body or mechanical work progresses in our shop.",
      },
      {
        title: "Fewer surprises",
        body: "Understand daily limits and upgrade costs before you commit.",
      },
      {
        title: "One point of contact",
        body: "Your repair advisor knows your target completion date for planning return.",
      },
      {
        title: "Vacaville convenience",
        body: "Pick up a rental nearby instead of trekking to a distant hub.",
      },
    ],
    process: [
      { step: "Open claim", detail: "For accident repairs, insurance rental often starts with an approved claim." },
      { step: "Authorize", detail: "Adjuster or policy provisions set daily cap and class of vehicle." },
      { step: "Reserve", detail: "Book with a local agency. Bring license and payment card for incidentals." },
      { step: "Return on completion", detail: "We notify you when your vehicle is ready so rental charges stop on time." },
    ],
    localNote:
      "Fix Auto Vacaville on Peabody Road works with Vacaville drivers every week who need a sedan or SUV while theirs is in for collision or service work. We keep you informed on repair progress so rental extensions are rare and intentional.",
    faqs: [
      {
        q: "Does insurance always pay for a rental?",
        a: "Only if your policy includes rental reimbursement or the other party is liable and their carrier approves. We cannot guarantee payment but we help you ask the right questions of your adjuster.",
      },
      {
        q: "Can I get a rental for mechanical repairs?",
        a: "Usually that is out of pocket unless your policy has broad rental benefits. We still help you plan pickup around long jobs like transmission or suspension work.",
      },
      {
        q: "Where do I pick up a rental near your shop?",
        a: "Several national brands operate within a short drive of our Vacaville address. We will give current local suggestions when you check in.",
      },
      {
        q: "What if my repair takes longer than expected?",
        a: "We update you as parts and labor progress. Contact your adjuster before your authorized rental days run out so coverage can be extended when appropriate.",
      },
    ],
    related: ["towing", "collision-repair", "detailing", "oil-change"],
    schemaServiceType: "Replacement vehicle rental assistance",
  },
];

export const mechanicalServiceNavItems = mechanicalServices.map((s) => ({
  label: s.navLabel,
  href: `/services/${s.slug}` as const,
}));