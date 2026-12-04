import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { generalEnquiryMessage, whatsappLink } from "@/lib/whatsapp";
import { BuildCanvas } from "./BuildCanvas";

/** First screen: the promise on the left, a site being built on the right. */
export function LiveHero() {
  const wa = whatsappLink(generalEnquiryMessage);

  return (
    <section data-chapter="hero" aria-labelledby="hero-title" className="chapter-3d canvas-dots relative">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
        <div className="flex h-20 items-center">
          <Link href="/" aria-label="SiteBanao home" className="rounded-md">
            <Logo animated />
          </Link>
        </div>

        <div className="grid grid-cols-1 min-h-[calc(100svh-5rem)] items-center gap-8 pt-2 pb-28 sm:gap-12 sm:pt-6 lg:grid-cols-12 lg:gap-14 lg:pt-0 lg:pb-24">
          <div className="lg:col-span-5">
            <h1
              id="hero-title"
              className="text-[clamp(2.75rem,5.4vw,5rem)] leading-[1.02] text-night"
            >
              Your business deserves to be online.
            </h1>
            <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-night-soft sm:text-xl">
              Professional websites starting at just ₹999. We design and build it for you, and it works on every phone.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a
                href={wa.href}
                {...(wa.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="inline-flex h-13 items-center gap-2.5 rounded-[10px] bg-signal px-6 text-base font-medium text-board shadow-[0_10px_24px_-10px_rgb(79_43_216/0.7)] transition-colors hover:bg-signal-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal active:bg-signal-deep"
              >
                <WhatsAppIcon className="size-5" />
                Start on WhatsApp
              </a>
              <a
                href="#build"
                className="text-base font-medium text-night underline decoration-signal decoration-2 underline-offset-[6px] hover:text-signal-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
              >
                Watch a site get built
              </a>
            </div>
            <p className="mt-8 max-w-[44ch] text-[15px] leading-relaxed text-mist">
              Domain and hosting are quoted separately and are registered in your name.
            </p>
          </div>

          <div className="only-2d lg:col-span-7">
            <BuildCanvas />
          </div>
          {/* 3D: the SiteBanao mark, drawn here by the canvas behind the page (above the headline on phones). */}
          <div
            data-anchor="hero"
            aria-hidden
            className="only-3d h-[24svh] w-full max-lg:order-first lg:col-span-7 lg:h-auto lg:aspect-[5/4] lg:max-h-[72svh]"
          />
        </div>
      </div>
    </section>
  );
}
