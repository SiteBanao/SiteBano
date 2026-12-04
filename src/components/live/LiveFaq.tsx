import Link from "next/link";
import { FaqJsonLd } from "@/components/shared/FaqList";
import { faqs } from "@/data/faqs";

const picked = [
  "Is the website really available for ₹999?",
  "Is domain registration included?",
  "Is hosting included?",
  "How long does development take?",
  "Can I request changes?",
  "Can you build custom websites?",
];

/** The questions people ask before they start, answered plainly. */
export function LiveFaq() {
  const items = faqs.filter((f) => picked.includes(f.question));

  return (
    <section aria-labelledby="faq-title" className="bg-canvas py-28 lg:py-36">
      <div className="mx-auto grid grid-cols-1 max-w-[1360px] gap-12 px-5 sm:px-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="faq-title" className="text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.05] text-night">
            What people ask before they start
          </h2>
          <p className="mt-5 max-w-[40ch] text-lg leading-relaxed text-night-soft">
            Something else on your mind? Ask us on WhatsApp or send an{" "}
            <Link href="/contact" className="text-night underline decoration-signal decoration-2 underline-offset-4 hover:text-signal-deep">
              enquiry
            </Link>
            .
          </p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <div className="divide-y divide-night/10 border-y border-night/10">
            {items.map((f) => (
              <details key={f.question} className="group">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 font-clash text-xl leading-snug font-semibold text-night transition-colors hover:text-signal-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal">
                  {f.question}
                  <span
                    aria-hidden
                    className="relative mt-2 size-4 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-0.5 before:-translate-y-1/2 before:bg-current after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:bg-current after:transition-transform group-open:after:scale-y-0 motion-reduce:after:transition-none"
                  />
                </summary>
                <p className="max-w-[62ch] pb-7 text-[17px] leading-relaxed text-night-soft">{f.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
      <FaqJsonLd items={items} />
    </section>
  );
}
