import { Section, SectionHeading } from "@/components/ui/Section";
import { FaqList } from "@/components/shared/FaqList";

const homeFaqs = [
  {
    q: "How do I get a collision or auto body estimate?",
    a: "Call (707) 898-7313, stop by 70 Peabody Road during business hours, or use our free photo estimate page. Photos of the damage help us prepare a preliminary estimate; an in-person look confirms the final plan.",
  },
  {
    q: "Do I have to use the body shop my insurance company recommends?",
    a: "No. In California you may choose your repair shop. Tell your insurer you are using Fix Auto Vacaville and we will work with them on the claim. Read our guide on choosing your repair shop for step-by-step wording.",
  },
  {
    q: "Do you calibrate ADAS cameras and sensors after a repair?",
    a: "When your vehicle needs camera, radar or sensor calibration after collision or glass work, we identify it in the estimate and coordinate the required procedures before delivery.",
  },
  {
    q: "How long does collision repair take?",
    a: "It depends on the damage, parts availability and insurance approval. Minor bumper and panel work is often measured in days; structural repairs or back-ordered parts take longer. We give a realistic target and update you as work progresses.",
  },
  {
    q: "What should I do right after an accident?",
    a: "Confirm everyone is safe, move out of traffic if you can, exchange information, photograph the scene and damage, and notify your insurer. Then call us - we can advise whether the vehicle is safe to drive and help start the claim.",
  },
  {
    q: "Do you offer oil changes or general mechanical repair?",
    a: "Yes. Along with collision and auto body repair, we offer maintenance services including oil changes, tires, brakes, batteries, suspension, transmission care, towing coordination, detailing and rental support. Call (707) 898-7313 or use the chat assistant to book.",
  },
  {
    q: "What are your hours and where are you located?",
    a: "We are at 70 Peabody Road, Vacaville, CA 95687. Hours are Monday-Friday, 9:00 AM - 5:00 PM. Closed Saturday and Sunday.",
  },
];

export function FaqSection() {
  return (
    <Section tone="mist" labelledBy="faq-heading">
      <div className="container-x grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <SectionHeading
          id="faq-heading"
          eyebrow="FAQ"
          title="Answers before you pick up the phone"
          lede="Straight answers to the questions Vacaville drivers ask most after an accident or body damage."
        />
        <div data-reveal>
          <FaqList faqs={homeFaqs} />
        </div>
      </div>
    </Section>
  );
}
