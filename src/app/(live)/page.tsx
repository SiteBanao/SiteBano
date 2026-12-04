import { BuildStory } from "@/components/live/BuildStory";
import { DemosChapter } from "@/components/live/chapters/DemosChapter";
import { RouteChapter } from "@/components/live/chapters/RouteChapter";
import { Teardown } from "@/components/live/chapters/Teardown";
import { FinalCall } from "@/components/live/FinalCall";
import { FoundersRow } from "@/components/live/FoundersRow";
import { LiveFaq } from "@/components/live/LiveFaq";
import { LiveHero } from "@/components/live/LiveHero";
import { PricingSheet } from "@/components/live/PricingSheet";
import { ScreensShowcase } from "@/components/live/ScreensShowcase";
import { TemplateRail } from "@/components/live/TemplateRail";
import { demoProjects } from "@/data/portfolio";

/**
 * Homepage, "Live Build" direction, with an immersive 3D layer on capable devices.
 *
 * Sections marked `only-3d` exist for the 3D version; `only-2d` sections are the
 * flat version shown to phones and laptops that skip 3D (reduced motion, data
 * saver, low memory, no WebGL2). Every word is real HTML in both versions.
 */
export default function HomePage() {
  const demos = demoProjects.map(({ slug, name, industry, packageId }) => ({ slug, name, industry, packageId }));

  return (
    <>
      <LiveHero />
      <Teardown />
      <div id="build">
        <RouteChapter />
        <BuildStory />
      </div>
      <ScreensShowcase />
      <PricingSheet />
      <DemosChapter demos={demos} />
      <TemplateRail demos={demos} />
      <FoundersRow />
      <LiveFaq />
      <FinalCall />
    </>
  );
}
