/**
 * Carwise (Mitchell) customer review excerpts for Fix Auto Vacaville.
 * Sourced from the public shop profile. Names and wording are not invented.
 */
export type CarwiseReview = {
  name: string;
  quote: string;
  context?: string;
  when: string;
};

export const carwiseReviews: CarwiseReview[] = [
  {
    name: "Jennifer",
    quote:
      "They finished in just 3 days! Very thorough, my car was even detailed afterwards.",
    context: "Audi owner",
    when: "Aug 2026",
  },
  {
    name: "Yukie",
    quote:
      "The body work on the car was excellent. The staff was very friendly and professional, and my car was returned to me in a timely manner. I'm very happy with the service!",
    context: "Honda owner",
    when: "Aug 2026",
  },
  {
    name: "Mary",
    quote:
      "I was treated politely and everything was explained. The finished job was amazing! You can't even tell there was damage now that it has been repaired.",
    context: "Subaru owner",
    when: "Aug 2026",
  },
  {
    name: "Lisa",
    quote:
      "The staff was so kind and caring. My car looks like a whole new car again. Thank you so much. Now I know where to go.",
    context: "Toyota owner",
    when: "Aug 2026",
  },
  {
    name: "Brady",
    quote: "Luis is very patient and helpful.",
    context: "Jeep owner",
    when: "Aug 2026",
  },
  {
    name: "Adam",
    quote: "Great work and customer service, would recommend.",
    context: "GMC owner",
    when: "Aug 2026",
  },
  {
    name: "Renee",
    quote: "Excellent job thank you Fix auto body.",
    context: "Buick owner",
    when: "Aug 2026",
  },
  {
    name: "Jay",
    quote:
      "The job took about two to complete and we were able to wait while it was completed. Nice people to work with and very pleasant.",
    context: "Toyota owner",
    when: "Aug 2026",
  },
  {
    name: "Gary",
    quote: "Great customer service.",
    context: "Dodge owner",
    when: "Sep 2026",
  },
  {
    name: "Rozeli",
    quote:
      "Luis was accommodating to my schedule and had great communication throughout the process. The team was professional and prompt. I am very grateful for the work they completed and would recommend them to anyone without hesitation.",
    context: "BMW owner",
    when: "Oct 2026",
  },
  {
    name: "Debra",
    quote: "Thank you!!",
    context: "Kia owner",
    when: "Aug 2026",
  },
  {
    name: "Customer",
    quote:
      "FixAuto did an exceptional job repairing the body and back axel damage on my truck. The truck looks as if it was brand new. The paint job matches the whole truck. The customer service was excellent. I received weekly and daily texts on the status of the job. Everyone I spoke to at the shop were very professional. I would highly recommend anyone who has vehicle body damage to come and get their vehicle fixed here.",
    context: "Truck collision repair",
    when: "2026",
  },
];
