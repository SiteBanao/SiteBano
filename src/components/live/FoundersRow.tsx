import Image from "next/image";
import Link from "next/link";
import { founderAlt, founders } from "@/data/team";

/** The six real founders, shown plainly. Names appear once they're added in data/team.ts. */
export function FoundersRow() {
  return (
    <section aria-labelledby="founders-title" className="bg-board py-28 lg:py-36">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="founders-title" className="text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.05] text-night lg:col-span-6">
            Six people build every site
          </h2>
          <p className="max-w-[48ch] text-lg leading-relaxed text-night-soft lg:col-span-5 lg:col-start-8">
            No call centre and no hand-offs. The founders plan, design and build each website, and they are the people
            who answer your messages.
          </p>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-6">
          {founders.map((f, i) => (
            <li key={f.id}>
              <figure>
                <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-canvas-deep">
                  <Image
                    src={f.photo}
                    alt={founderAlt(f, i)}
                    fill
                    sizes="(min-width: 1024px) 200px, (min-width: 640px) 30vw, 45vw"
                    className="object-cover object-top"
                  />
                </div>
                <figcaption className="mt-3">
                  <span className="block font-clash text-base font-semibold text-night">{f.name ?? f.role}</span>
                  {f.name ? <span className="block text-sm text-mist">{f.role}</span> : null}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <Link
          href="/about"
          className="mt-10 inline-block text-[15px] font-medium text-night underline decoration-signal decoration-2 underline-offset-[6px] hover:text-signal-deep"
        >
          Read how SiteBanao started
        </Link>
      </div>
    </section>
  );
}
