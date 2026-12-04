import Link from "next/link";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { generalEnquiryMessage, whatsappLink } from "@/lib/whatsapp";
import { BuilderCursor } from "./Canvas";

/** The close: an empty board waiting for the visitor's business. */
export function FinalCall() {
  const wa = whatsappLink(generalEnquiryMessage);

  return (
    <section data-chapter="finale" data-anchor="finale-bg" aria-labelledby="final-title" className="chapter-3d bg-signal-deep py-28 text-board lg:py-40">
      <div className="mx-auto grid grid-cols-1 max-w-[1360px] items-center gap-14 px-5 sm:px-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="final-title" className="text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.02]">
            Ready to take your business online?
          </h2>
          <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-board/85">
            Your next customer could be searching for you online. Let&apos;s make sure they find you.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href={wa.href}
              {...(wa.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="inline-flex h-13 items-center gap-2.5 rounded-[10px] bg-board px-6 text-base font-medium text-signal-deep transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-board active:bg-canvas-deep"
            >
              <WhatsAppIcon className="size-5" />
              Start your website
            </a>
            <Link
              href="/contact"
              className="text-base font-medium text-board underline decoration-board/50 decoration-2 underline-offset-[6px] hover:decoration-board focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-board"
            >
              Contact us
            </Link>
          </div>
        </div>

        <figure className="only-2d lg:col-span-6" aria-label="An empty page waiting for your business">
          <figcaption className="mb-2 flex justify-between text-[13px] text-board/70">
            <span>Your business, home page</span>
            <span className="tabular-nums">1440 × 900</span>
          </figcaption>
          <div className="relative flex aspect-[1440/900] items-center justify-center rounded-[6px] bg-board text-night shadow-[0_30px_60px_-24px_rgb(10_6_40/0.6)]">
            <p className="caret font-clash text-[clamp(1.5rem,3.2vw,2.6rem)] font-semibold text-night/85">Your business</p>
            <BuilderCursor className="absolute right-[18%] bottom-[22%]" />
          </div>
        </figure>
        {/* 3D: eight designs settle around an empty page, drawn here by the canvas behind the page. */}
        <div data-anchor="finale" aria-hidden className="only-3d aspect-[3/2] w-full lg:col-span-6" />
      </div>
    </section>
  );
}
