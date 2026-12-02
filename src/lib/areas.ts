export type ServiceArea = {
  slug: string;
  name: string;
  regionLabel: string;
  driveNote: string;
  title: string;
  description: string;
  h1: string;
  lede: string;
  highlights: string[];
  faqs: { q: string; a: string }[];
};

export const serviceAreas: ServiceArea[] = [
  {
    slug: "fairfield",
    name: "Fairfield",
    regionLabel: "Solano County",
    driveNote: "About 15 minutes from 70 Peabody Road via I-80",
    title: "Collision & Auto Body Repair Near Fairfield, CA | Fix Auto Vacaville",
    description:
      "Collision repair and auto body shop near Fairfield, CA. Fix Auto Vacaville at 70 Peabody Road - free photo estimates, insurance help, and factory-quality repairs. Call (707) 898-7313.",
    h1: "Collision Repair Near Fairfield, CA",
    lede:
      "Fairfield drivers choose Fix Auto Vacaville for clear estimates, insurance coordination, and repairs backed by a nationwide limited lifetime warranty - without a long trip across Solano County.",
    highlights: [
      "Free photo estimates before you drive over",
      "Insurance claims coordinated for you",
      "Collision, paint, dent, glass, and post-collision diagnostics",
      "Text updates while your vehicle is in the bay",
    ],
    faqs: [
      {
        q: "Do you serve Fairfield collision customers?",
        a: "Yes. Many Fairfield drivers bring vehicles to our Vacaville shop at 70 Peabody Road for collision and body repairs. Photo estimates help you start before the drive.",
      },
      {
        q: "How far is Fix Auto Vacaville from Fairfield?",
        a: "We are roughly a short I-80 drive from central Fairfield. Call (707) 898-7313 for directions or a photo estimate first.",
      },
    ],
  },
  {
    slug: "dixon",
    name: "Dixon",
    regionLabel: "Solano County",
    driveNote: "Convenient from Dixon via I-80 / local connectors to Peabody Road",
    title: "Collision & Auto Body Repair Near Dixon, CA | Fix Auto Vacaville",
    description:
      "Auto body and collision repair near Dixon, CA. Fix Auto Vacaville offers free photo estimates, insurance help, paint and dent repair. Call (707) 898-7313.",
    h1: "Collision Repair Near Dixon, CA",
    lede:
      "If you need a trusted body shop near Dixon, Fix Auto Vacaville delivers honest estimates, insurance support, and factory-minded repairs at 70 Peabody Road.",
    highlights: [
      "Photo estimate option so you know next steps fast",
      "All major insurers welcome",
      "Structural, cosmetic, paint, and glass services",
      "Maintenance services available under the same roof",
    ],
    faqs: [
      {
        q: "Can Dixon drivers get a photo estimate?",
        a: "Yes. Upload photos on our estimate page or call (707) 898-7313. We will review damage and advise whether to drive in or arrange towing.",
      },
      {
        q: "Do you handle insurance claims for Dixon customers?",
        a: "Yes. We work with insurers every day and help document the repair so your claim can move forward.",
      },
    ],
  },
  {
    slug: "winters",
    name: "Winters",
    regionLabel: "Yolo / Solano corridor",
    driveNote: "Easy drive to Vacaville for estimate and repair drop-off",
    title: "Collision & Auto Body Repair Near Winters, CA | Fix Auto Vacaville",
    description:
      "Collision and auto body repair near Winters, CA. Free photo estimates, insurance coordination, and warranty-backed work at Fix Auto Vacaville.",
    h1: "Collision Repair Near Winters, CA",
    lede:
      "Winters drivers use Fix Auto Vacaville for accident repairs, paint matching, and insurance-friendly bodywork with clear communication from estimate to pickup.",
    highlights: [
      "Start with photos - no obligation",
      "Peabody Road shop with easy parking",
      "Paint, dent, glass, and full collision repair",
      "Nationwide limited lifetime warranty on qualifying repairs",
    ],
    faqs: [
      {
        q: "Is Fix Auto Vacaville a good option from Winters?",
        a: "Yes. We regularly help drivers from surrounding communities who want a transparent estimate and a shop that coordinates with insurance.",
      },
    ],
  },
];

export function getServiceArea(slug: string) {
  return serviceAreas.find((a) => a.slug === slug);
}
