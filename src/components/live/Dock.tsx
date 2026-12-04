"use client";

import Link from "next/link";
import { m } from "motion/react";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { generalEnquiryMessage, whatsappLink } from "@/lib/whatsapp";

const links = [
  { label: "Work", href: "/portfolio" },
  { label: "Process", href: "/#build" },
  { label: "Pricing", href: "/#pricing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/**
 * The page's navigation, docked at the bottom like a design tool's toolbar.
 * On phones it keeps the three most useful links and the WhatsApp action.
 */
export function Dock() {
  const wa = whatsappLink(generalEnquiryMessage);

  return (
    <m.nav
      aria-label="Main"
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.6 }}
      className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:bottom-6"
    >
      <div className="flex items-center gap-1 rounded-[14px] bg-night/95 p-1.5 text-[15px] text-board shadow-[0_18px_40px_-12px_rgb(22_19_43/0.55)] ring-1 ring-board/10 backdrop-blur">
        <ul className="flex items-center">
          {links.map((l, i) => (
            <li key={l.href} className={i === 1 || i === 3 || i === 4 ? "hidden sm:block" : undefined}>
              <Link
                href={l.href}
                className="block rounded-[9px] px-3 py-2.5 font-medium whitespace-nowrap text-board/80 transition-colors hover:bg-board/10 hover:text-board focus-visible:outline-2 focus-visible:outline-signal sm:px-3.5"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <a
          href={wa.href}
          {...(wa.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="ml-1 inline-flex h-11 items-center gap-2 rounded-[9px] bg-signal px-4 font-medium whitespace-nowrap text-board transition-colors hover:bg-signal-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-board active:bg-signal-deep"
        >
          <WhatsAppIcon className="size-4.5" />
          <span className="hidden sm:inline">Start on WhatsApp</span>
          <span className="sm:hidden">WhatsApp</span>
        </a>
      </div>
    </m.nav>
  );
}
