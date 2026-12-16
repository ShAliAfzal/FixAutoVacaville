/**
 * Single source of truth for verified business information (NAP, hours, links).
 * Sources: fixautousa.com location page, fixauto.com shop page, Google Business Profile listings.
 * Keep this consistent with the Google Business Profile at all times.
 */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://fixautovacaville.com"
).replace(/\/$/, "");

export const business = {
  name: "Fix Auto Vacaville",
  legalName: "Fix Auto Vacaville",
  brand: "Fix Auto USA",
  formerName: "Peabody Auto Body",
  tagline: "Collision repair and auto body shop in Vacaville, California",
  phone: "(707) 898-7313",
  phoneHref: "tel:+17078987313",
  phoneE164: "+17078987313",
  /** Prefills a short message when visitors tap Text / SMS. */
  smsHref: "sms:+17078987313?body=Hi%20Fix%20Auto%20Vacaville%2C%20I%20need%20help%20with%20my%20vehicle.",
  email: "vacaville@fixautousa.com",
  emailHref: "mailto:vacaville@fixautousa.com",
  /** Local inbox used for customer review thank-you claims. */
  infoEmail: "info@fixautovacaville.com",
  address: {
    street: "70 Peabody Road",
    city: "Vacaville",
    region: "CA",
    regionLong: "California",
    postalCode: "95687",
    country: "US",
  },
  geo: { lat: 38.353679, lng: -121.976497 },
  // Mon-Fri 9am-5pm per Google Business Profile and fixautousa.com. Closed Sat/Sun.
  hours: [
    { day: "Monday", open: "9:00 AM", close: "5:00 PM" },
    { day: "Tuesday", open: "9:00 AM", close: "5:00 PM" },
    { day: "Wednesday", open: "9:00 AM", close: "5:00 PM" },
    { day: "Thursday", open: "9:00 AM", close: "5:00 PM" },
    { day: "Friday", open: "9:00 AM", close: "5:00 PM" },
    { day: "Saturday", open: null, close: null },
    { day: "Sunday", open: null, close: null },
  ] as const,
  hoursSummary: "Mon-Fri 9:00 AM - 5:00 PM · Closed Sat & Sun",
  googleRating: 4.7,
  googleReviewCount: 118,
  googleReviewCountLabel: "118",
  googleMapsUrl: "https://maps.app.goo.gl/aC1UgQa7VZQkJRTPA",
  googleDirectionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=70+Peabody+Road,+Vacaville,+CA+95687",
  googleReviewsUrl: "https://maps.app.goo.gl/aC1UgQa7VZQkJRTPA",
  /** Yelp write-a-review destination used on the customer review-rewards page. */
  yelpReviewsUrl:
    "https://www.yelp.com/writeareview/biz/z9IAgCvuE8ArYInSzGqXwQ?return_url=/biz/z9IAgCvuE8ArYInSzGqXwQ&source=biz_details_war_button",
  /** Mitchell / Carwise shop profile for post-repair reviews. */
  carwiseReviewsUrl:
    "https://www.carwise.com/auto-body-shops/fix-auto-vacaville-vacaville-ca-95687/623283",
  carwiseRating: 4.9,
  carwiseReviewCount: 219,
  carwiseReviewCountLabel: "219",
  carwiseRecommendPercent: 98,
  /**
   * California BAR Automotive Repair Dealer number (verify at search.dca.ca.gov).
   * Hidden site-wide when empty. Set BAR_LICENSE in .env (e.g. AR279951) to show.
   */
  // Bracket access so IIS can toggle via .env at runtime (not build-inlined).
  barLicense: (process.env["BAR_LICENSE"] ?? "").trim(),
  barLookupUrl: "https://search.dca.ca.gov/",
  rentalPartner: "Enterprise",
  rentalPartnerNote: "Enterprise rental coordination while your vehicle is in repair",
  brandUrl: "https://fixautousa.com/",
  brandLocationUrl:
    "https://fixautousa.com/locations/ca/vacaville/fix-auto-vacaville-24240/",
  /** Google Appointment Schedule — book a shop visit directly */
  googleCalendarBookingUrl: "https://calendar.app.google/rwadK2fBscU6p7To8",
  mapEmbedUrl:
    "https://www.google.com/maps?q=70+Peabody+Road,+Vacaville,+CA+95687&output=embed",
  social: [
    {
      label: "Facebook",
      href: "https://www.facebook.com/100493015399834",
      network: "facebook" as const,
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/fixautousa/",
      network: "instagram" as const,
    },
    {
      label: "YouTube",
      href: "https://www.youtube.com/c/FixAutoUSA",
      network: "youtube" as const,
    },
  ],
} as const;

export const fullAddress = `${business.address.street}, ${business.address.city}, ${business.address.region} ${business.address.postalCode}`;

export const nav = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Blog", href: "/blog" },
  { label: "Careers", href: "/careers" },
  { label: "About", href: "/about" },
  { label: "Reviews", href: "/reviews" },
  { label: "Contact", href: "/contact" },
] as const;

export const estimateHref = "/estimate";
