import type { Metadata } from "next";
import { chatbotServices } from "@/lib/chatbot";
import { SERVICE_PRICES } from "@/data/servicePrices";
import { formatListedPrice } from "@/lib/priceLookup";
import { services } from "@/lib/services";
import { business } from "@/lib/site";

export const metadata: Metadata = {
  title: "Chat and pricing review",
  description: "Private review sheet for Fix Auto Vacaville website services, chatbot questions, and prices.",
  robots: { index: false, follow: false },
};

const postedByService: Record<string, string> = {
  "oil-change": "Regular $65 / Synthetic $85",
  tires: "Balance from $15, mount and balance from $25, rotation $35/25",
  detailing: "From $225",
};

const chatbotLabels = new Set(chatbotServices.map((service) => service.label));

function Field({ label, placeholder }: { label: string; placeholder: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-navy-900">{label}</span>
      <textarea
        rows={2}
        placeholder={placeholder}
        className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-navy-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15"
      />
    </label>
  );
}

export default function ClientReviewPage() {
  return (
    <div className="min-h-full bg-mist">
      <header className="border-b border-line bg-navy-950 text-white">
        <div className="container-x py-10 sm:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-400">Private review sheet</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            Help us improve the website chat
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">
            This page lists the services and questions customers already see. Please confirm prices,
            correct anything that is wrong, and tell us how the chat should talk to customers.
          </p>
          <p className="mt-4 text-sm text-white/60">
            You can type in the boxes, then print this page or send screenshots. Shop phone: {business.phone}
          </p>
        </div>
      </header>

      <main className="container-x space-y-8 py-10 sm:py-14">
        <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-extrabold text-navy-900">How the chat handles prices today</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
            <li>If a customer asks for a price and that service is on your General Price list, the chat shows that posted price.</li>
            <li>If the service is not on the price list, the chat says pricing depends on the vehicle, offers to take the request, or gives {business.phone}.</li>
            <li>The chat does not show the full price list all at once.</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-extrabold text-navy-900">1. Prices already on your General Price list</h2>
          <p className="mt-2 text-slate-600">
            These are the amounts the chat can quote. Please write “OK” or the correct price next to each line.
          </p>
          <div className="mt-6 grid gap-4">
            {SERVICE_PRICES.map((item) => (
              <div key={item.id} className="grid gap-3 rounded-xl border border-line bg-mist/60 p-4 sm:grid-cols-[1.2fr_1fr]">
                <div>
                  <p className="font-bold text-navy-900">{formatListedPrice(item)}</p>
                  <p className="mt-1 text-sm text-slate-500">Listed as: {item.service} {item.price}{item.unit ? ` ${item.unit}` : ""}</p>
                </div>
                <Field label="Your correction, if any" placeholder="OK, or write the correct price" />
              </div>
            ))}
          </div>
          <div className="mt-6">
            <Field
              label="Anything else about fees, tax, or storage?"
              placeholder="Example: keep the $85 minimum, mention tax, or stop quoting labor rates in chat."
            />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-extrabold text-navy-900">2. Services on the website</h2>
          <p className="mt-2 text-slate-600">
            These 16 services appear on the website. If a service has no posted price, please write one or write “estimate only”.
          </p>
          <div className="mt-6 grid gap-4">
            {services.map((service) => {
              const posted = postedByService[service.slug];
              const inChat = chatbotLabels.has(service.name) || chatbotLabels.has(service.shortName) || service.slug === "rental";
              return (
                <article key={service.slug} className="rounded-xl border border-line p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-extrabold text-navy-900">{service.name}</h3>
                      <p className="mt-1 text-sm text-slate-600">{service.cardSummary}</p>
                    </div>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600">
                      {inChat ? "Shown in chat" : "Website only"}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-navy-900">
                    Chat price today: {posted || "No posted price. Chat asks them to leave a request or call."}
                  </p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Field label="Price the chat should use" placeholder="Example: $85, from $120, or estimate only" />
                    <Field label="Notes for this service" placeholder="What should the chat say or ask?" />
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-extrabold text-navy-900">3. Questions the chat asks now</h2>
          <p className="mt-2 text-slate-600">
            After a customer picks a service, the chat asks these three questions, then name, email, and phone.
            Write Keep, Change, or Remove. If you want new wording, write it in.
          </p>
          <div className="mt-6 grid gap-5">
            {chatbotServices.map((service) => (
              <article key={service.id} className="rounded-xl border border-line p-4 sm:p-5">
                <h3 className="text-lg font-extrabold text-navy-900">{service.label}</h3>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
                  {service.questions.map((question) => (
                    <li key={question.id}>{question.prompt}</li>
                  ))}
                </ol>
                <div className="mt-4">
                  <Field
                    label="Keep, change, or add questions"
                    placeholder="Example: Keep 1 and 2. Change 3 to: Do you want conventional or synthetic oil?"
                  />
                </div>
              </article>
            ))}
          </div>
          <div className="mt-6">
            <Field
              label="Website services that are not chat buttons yet"
              placeholder="Paintless dent repair, paint, glass, diagnostics, and ADAS are on the website but not chat buttons. Should we add them?"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-extrabold text-navy-900">4. Questions already on the website</h2>
          <p className="mt-2 text-slate-600">
            These are the FAQ questions customers see. Mark any answer you want changed.
          </p>
          <div className="mt-6 grid gap-5">
            {services.map((service) => (
              <article key={service.slug} className="rounded-xl border border-line p-4 sm:p-5">
                <h3 className="text-lg font-extrabold text-navy-900">{service.name}</h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                  {service.faqs.map((faq) => (
                    <li key={faq.q}>{faq.q}</li>
                  ))}
                </ul>
                <div className="mt-4">
                  <Field label="Changes for these answers" placeholder="Leave blank if the current answers are fine." />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-extrabold text-navy-900">5. Anything else</h2>
          <div className="mt-5 grid gap-4">
            <Field
              label="What do you not like about the current chat answers?"
              placeholder="Tell us what feels wrong, too long, or too sales-focused."
            />
            <Field
              label="What should the chat never say?"
              placeholder="Example: never guess a collision price."
            />
            <Field
              label="Other notes"
              placeholder="Hours, insurance, towing, rentals, or anything else we should change."
            />
          </div>
        </section>
      </main>
    </div>
  );
}
