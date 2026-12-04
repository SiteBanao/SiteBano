import Link from "next/link";
import { LogoReel } from "@/components/brand/LogoReel";
import { SocialIcon } from "@/components/brand/SocialIcons";
import { siteConfig } from "@/config/site";

async function Year() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

const pages = [
  { label: "Our work", href: "/portfolio" },
  { label: "Services", href: "/services" },
  { label: "Pricing and calculator", href: "/pricing" },
  { label: "How it works", href: "/how-it-works" },
  { label: "About the founders", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** Footer for the Live Build homepage: the logo intro, a short page list, contact and legal. */
export function LiveFooter() {
  const { contact } = siteConfig;
  const socials = siteConfig.social.filter((s) => s.href);
  const details = [
    { label: "Phone", value: contact.phone, href: contact.phone ? `tel:${contact.phone.replace(/\s/g, "")}` : undefined },
    { label: "Email", value: contact.email, href: contact.email ? `mailto:${contact.email}` : undefined },
    { label: "Address", value: contact.address },
    { label: "Hours", value: contact.hours },
  ];

  return (
    <footer className="relative z-10 bg-night pb-32 text-board/75 sm:pb-36">
      <div className="mx-auto grid grid-cols-1 max-w-[1360px] gap-14 px-5 pt-20 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:pt-24">
        <div className="lg:col-span-5">
          <Link href="/" aria-label="SiteBanao home" className="block w-full max-w-[340px] overflow-hidden rounded-[10px] ring-1 ring-board/10">
            <LogoReel />
          </Link>
          <p className="mt-6 max-w-[38ch] text-[15px] leading-relaxed">
            Websites for cafés, clinics, salons, tutors and shops across India. Development is a one-time charge; your
            domain and hosting stay in your name.
          </p>
        </div>

        <nav aria-label="Footer" className="lg:col-span-3">
          <h2 className="font-clash text-base font-semibold text-board">Pages</h2>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            {pages.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="hover:text-board">
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-4">
          <h2 className="font-clash text-base font-semibold text-board">Talk to us</h2>
          <dl className="mt-4 space-y-2.5 text-[15px]">
            {details.map((d) => (
              <div key={d.label} className="flex gap-3">
                <dt className="w-20 shrink-0 text-board/50">{d.label}</dt>
                <dd className="min-w-0">
                  {d.value ? (
                    d.href ? (
                      <a href={d.href} className="break-words hover:text-board">
                        {d.value}
                      </a>
                    ) : (
                      d.value
                    )
                  ) : (
                    <span className="text-board/45">Coming soon</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {socials.length ? (
            <ul className="mt-6 flex gap-2" aria-label="Social media">
              {socials.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.href!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`SiteBanao on ${s.name}`}
                    className="grid grid-cols-1 size-11 place-items-center rounded-[9px] ring-1 ring-board/15 hover:bg-board/10"
                  >
                    <SocialIcon name={s.key} className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <div className="mx-auto mt-16 flex max-w-[1360px] flex-col gap-3 border-t border-board/10 px-5 pt-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <p>
          © <Year /> SiteBanao. Prices are one-time development charges; terms apply.
        </p>
        <p className="flex gap-6">
          <Link href="/privacy-policy" className="hover:text-board">
            Privacy policy
          </Link>
          <Link href="/terms" className="hover:text-board">
            Terms and conditions
          </Link>
        </p>
      </div>
    </footer>
  );
}
