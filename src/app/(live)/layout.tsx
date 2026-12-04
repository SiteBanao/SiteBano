import { Backdrop } from "@/components/brand3d/Backdrop";
import { ExperienceGate } from "@/components/brand3d/ExperienceGate";
import { threeGateScript } from "@/components/brand3d/gate";
import { Preloader } from "@/components/brand3d/Preloader";
import { Dock } from "@/components/live/Dock";
import { LiveFooter } from "@/components/live/LiveFooter";
import { siteConfig } from "@/config/site";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: siteConfig.name,
  slogan: siteConfig.tagline,
  description: siteConfig.description,
  url: siteConfig.url,
  logo: `${siteConfig.url}/icon.svg`,
  priceRange: "₹999+",
  areaServed: { "@type": "Country", name: "India" },
  serviceType: "Website design and development",
  ...(siteConfig.contact.email ? { email: siteConfig.contact.email } : {}),
  ...(siteConfig.contact.phone ? { telephone: siteConfig.contact.phone } : {}),
  ...(siteConfig.contact.address ? { address: siteConfig.contact.address } : {}),
};

/**
 * Layout for the Live Build homepage (the redesign prototype).
 * Fonts come from Fontshare (Indian Type Foundry), free for commercial use.
 */
export default function LiveLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="live flex min-h-dvh flex-col">
      {/* Decides 3D or 2D before the first paint, so neither version flashes. */}
      <script dangerouslySetInnerHTML={{ __html: threeGateScript }} />
      <Preloader />
      <link rel="preconnect" href="https://api.fontshare.com" />
      <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="" />
      <link
        rel="stylesheet"
        precedence="default"
        href="https://api.fontshare.com/v2/css?f[]=clash-grotesk@500,600&f[]=switzer@400,500,600&f[]=panchang@700,800&display=swap"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c") }}
      />
      <a
        href="#main"
        className="sr-only rounded-md bg-night px-3 py-2 text-sm text-board focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to content
      </a>
      <Backdrop />
      <ExperienceGate />
      <main id="main" className="relative z-10 flex-1">
        {children}
      </main>
      <LiveFooter />
      <Dock />
    </div>
  );
}
