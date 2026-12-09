/**
 * Authentic Google review excerpts for Fix Auto Vacaville, as displayed publicly on
 * Google Business Profile syndications (fixautousa.com / fixauto.com shop pages).
 * Reviewer names are shortened to first name + initial. Nothing here is invented.
 *
 * For a live, always-current feed, connect the Google Places API (see README).
 * Review text is NOT marked up as structured data: Google treats self-serving
 * review markup on LocalBusiness pages as ineligible for rich results.
 */
export type Review = {
  name: string;
  quote: string;
  context?: string;
  when: string;
};

export const reviews: Review[] = [
  {
    name: "Shall N.",
    quote:
      "From start to finish, the team was professional, honest, and kept me informed throughout the entire process. The quality of the work was outstanding. My car looks as good as new, and the attention to detail was exceptional.",
    context: "Mercedes-Benz body repair",
    when: "2026",
  },
  {
    name: "Tomas M.",
    quote:
      "They handled all the communication with my insurance company and ensured that only high-quality parts were used. They were honest from day one and actually finished a few days early.",
    context: "Insurance collision repair",
    when: "2026",
  },
  {
    name: "Charlie L.",
    quote:
      "I am very picky about my vehicle, and I was genuinely impressed by the attention to detail. Not only was the exterior bodywork flawless, but they also returned my car exceptionally clean. They turned a frustrating situation into a positive one.",
    context: "Collision repair",
    when: "2026",
  },
  {
    name: "Lori A.",
    quote:
      "Great communication throughout the entire process. My vehicle was repaired in a timely manner, actually earlier than promised. The work looks amazing, and my car was returned clean inside and out.",
    when: "2026",
  },
  {
    name: "Ashley G.",
    quote:
      "I experienced nothing but professionalism from all of the staff I interacted with. Although I had external bodywork done, they carefully vacuumed the interior, which felt like a step above and beyond. My car was in good hands.",
    context: "Insurance bodywork",
    when: "2026",
  },
  {
    name: "Wanda M.",
    quote:
      "My first time here and they did not disappoint! Excellent service, great repair, and very hard-working and competent guys. They went above and beyond. I already recommended them to several people.",
    when: "2026",
  },
  {
    name: "James G.",
    quote: "Professional shop, caring staff, clear communication.",
    when: "2026",
  },
  {
    name: "Bilal C.",
    quote: "Great experience at Fix Auto. The team does great work and great prices. Highly recommend.",
    when: "2026",
  },
  {
    name: "Martin R.",
    quote: "Excellent service, Jas is the MVP!",
    when: "2026",
  },
  {
    name: "Mehrdad G.",
    quote: "They are professional and fast paced collision body shop store.",
    context: "Collision repair",
    when: "2026",
  },
  {
    name: "Adam",
    quote: "Great customer service. They did a great job.",
    when: "2026",
  },
  {
    name: "Natasha Y.",
    quote:
      "I’ve had the misfortune of getting hit by other drivers 3 times in the past few years and I originally found this place through my insurance and I keep going back! The staff is super friendly, they always get the job done quickly and my car always looks perfect after the work is done. They even clean the inside of the car.",
    context: "Insurance collision repair",
    when: "2026",
  },
  {
    name: "Jimmy V.",
    quote:
      "They were very accommodating for us when we needed body work done on our car. I will recommend them for any work in the future.",
    context: "Bodywork",
    when: "2026",
  },
  {
    name: "Annie H.",
    quote:
      "Best auto repair shop I’ve ever been to! This is my 4th time having my car repaired there and I couldn’t be happier. Ash and his team are amazing.",
    when: "2026",
  },
  {
    name: "Cindy B.",
    quote:
      "Absolutely wonderful job. My sunroof was replaced, no hassle, insurance everything went smoothly and timely. Recommend highly.",
    context: "Sunroof / glass",
    when: "2026",
  },
  {
    name: "Lynda D.",
    quote:
      "I have taken two vehicles here for repairs due to auto accidents and have always had a great experience. When I pick up my cars they always go over the repairs and my car is always super clean. They go above and beyond for their customers.",
    context: "Accident repair",
    when: "2026",
  },
  {
    name: "Ashley C.",
    quote:
      "The staff is truly hands down so helpful. I needed help as my car suddenly died in front of their business; the front desk and manager helped me out asap and got me back on the road.",
    when: "2026",
  },
  {
    name: "Trey E.",
    quote:
      "Bash and the staff did an incredible job. Not only were their prices significantly more affordable than their competitors, they also did an amazing job. I would highly recommend this auto body shop.",
    when: "2026",
  },
  {
    name: "David B.",
    quote: "Fantastic experience at Fix Auto in Vacaville after hitting a deer in my truck. Thanks Bash and friends… good as new!",
    context: "Deer collision",
    when: "2026",
  },
  {
    name: "Ashlee F.",
    quote:
      "The turnaround time to have my car repaired exceeded my expectations, and their communication was excellent. They made the process as easy as possible and worked alongside my insurance. After I picked up my car, they made sure to check in.",
    context: "Insurance repair",
    when: "2026",
  },
  {
    name: "Jessica T.",
    quote:
      "Bash and the team at Fix Auto were amazing. My Kia needed repairs and they were a million times more professional and thorough than the dealership. They went above and beyond with communicating and discussing options.",
    context: "Kia body repair",
    when: "2026",
  },
  {
    name: "Betty A.",
    quote:
      "I was involved in a collision and the damage was so bad the car was nearly totaled. This wonderful shop was so thorough, communicative, and excellent with their work. Bash and the entire staff really came through for me and my car.",
    context: "Major collision",
    when: "2026",
  },
];
