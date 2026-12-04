import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { calculatorDefaults } from "@/data/addons";
import { comparisonRows, packages } from "@/data/packages";
import { cn, formatINR } from "@/lib/utils";

/**
 * Pricing as a build sheet (one table, not three look-alike cards) and a receipt
 * that separates what SiteBanao charges from what other providers charge.
 */

function Cell({ value }: { value: boolean | string }) {
  if (value === true)
    return (
      <>
        <Check className="mx-auto size-5 text-signal-deep" strokeWidth={2.4} aria-hidden />
        <span className="sr-only">Included</span>
      </>
    );
  if (value === false)
    return (
      <>
        <Minus className="mx-auto size-5 text-night/25" aria-hidden />
        <span className="sr-only">Not included</span>
      </>
    );
  return <span>{value}</span>;
}

export function PricingSheet() {
  const rows = comparisonRows.filter((r) => r.label !== "Typical timeline*");
  const starter = packages[0];

  return (
    <section id="pricing" data-chapter="stacks" aria-labelledby="pricing-title" className="chapter-3d bg-board py-28 lg:py-40">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="pricing-title" className="text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.05] text-night lg:col-span-7">
            Three packages, every price written down
          </h2>
          <p className="max-w-[48ch] text-lg leading-relaxed text-night-soft lg:col-span-5">
            Each is a one-time development charge with a fixed list of what you get. Anything outside it is quoted
            before we start.
          </p>
        </div>

        {/* 3D: each package as a stack of pages, standing over its column. */}
        <div aria-hidden className="only-3d mt-10">
          <div data-anchor="stacks" className="h-[clamp(170px,28svh,300px)]" />
          <div className="mt-2 grid grid-cols-3 text-center text-[14px] text-night-soft lg:grid-cols-[31%_repeat(3,minmax(0,1fr))] lg:text-[15px]">
            <span className="hidden lg:block" />
            {packages.map((p) => (
              <span key={p.id}>{p.pages}</span>
            ))}
          </div>
        </div>

        {/* Desktop: one comparison sheet */}
        <div className="relative mt-14 hidden overflow-hidden rounded-[10px] bg-board ring-1 ring-night/10 lg:block">
          <table className="w-full border-collapse text-left text-[15px]">
            <caption className="sr-only">SiteBanao website packages compared</caption>
            <thead>
              <tr>
                <th scope="col" className="w-[31%] bg-canvas p-6 align-bottom font-normal text-mist">
                  Development, one-time
                </th>
                {packages.map((p) => (
                  <th
                    key={p.id}
                    scope="col"
                    className={cn("p-6 align-bottom", p.recommended ? "bg-signal-deep text-board" : "bg-canvas text-night")}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-clash text-xl font-semibold">{p.name}</span>
                      {p.recommended ? <span className="text-sm font-normal text-board/80">Recommended</span> : null}
                    </span>
                    <span className="mt-3 block font-panchang text-[2.5rem] leading-none font-extrabold tabular-nums">
                      {formatINR(p.price)}
                    </span>
                    <span className={cn("mt-3 block text-sm font-normal", p.recommended ? "text-board/75" : "text-mist")}>
                      {p.pages}, usually {p.timeline}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-t border-night/10">
                  <th scope="row" className="px-6 py-4 font-normal text-night-soft">
                    {r.label}
                  </th>
                  {packages.map((p) => (
                    <td key={p.id} className={cn("px-6 py-4 text-center text-night", p.recommended && "bg-signal-wash")}>
                      <Cell value={r.values[p.id]} />
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-night/10">
                <td className="p-6" />
                {packages.map((p) => (
                  <td key={p.id} className={cn("p-6", p.recommended && "bg-signal-wash")}>
                    <Link
                      href={`/contact?package=${p.id}`}
                      className={cn(
                        "flex h-12 items-center justify-center rounded-[9px] text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                        p.recommended
                          ? "bg-signal-deep text-board hover:bg-night active:bg-night"
                          : "text-night ring-1 ring-night/20 ring-inset hover:bg-canvas active:bg-canvas-deep",
                      )}
                    >
                      Choose {p.name}
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Phones and tablets: one block per package */}
        <ul className="mt-12 space-y-5 lg:hidden">
          {packages.map((p) => (
            <li
              key={p.id}
              className={cn("rounded-[10px] p-6 ring-1", p.recommended ? "bg-signal-deep text-board ring-signal-deep" : "bg-canvas ring-night/10")}
            >
              <p className="flex items-baseline justify-between">
                <span className="font-clash text-xl font-semibold">{p.name}</span>
                {p.recommended ? <span className="text-sm text-board/80">Recommended</span> : null}
              </p>
              <p className="mt-2 font-panchang text-4xl font-extrabold tabular-nums">{formatINR(p.price)}</p>
              <p className={cn("mt-2 text-sm", p.recommended ? "text-board/75" : "text-mist")}>
                {p.pages}, usually {p.timeline}
              </p>
              <ul className={cn("mt-5 space-y-2 text-[15px]", p.recommended ? "text-board/90" : "text-night-soft")}>
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <Check className={cn("mt-0.5 size-4 shrink-0", p.recommended ? "text-board" : "text-signal-deep")} aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={`/contact?package=${p.id}`}
                className={cn(
                  "mt-6 flex h-12 items-center justify-center rounded-[9px] font-medium",
                  p.recommended ? "bg-board text-signal-deep" : "bg-night text-board",
                )}
              >
                Choose {p.name}
              </Link>
            </li>
          ))}
        </ul>

        {/* The receipt */}
        <div className="mt-20 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <h3 className="text-[clamp(1.6rem,2.3vw,2.1rem)] leading-tight text-night">What you pay, and to whom</h3>
            <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-night-soft">
              We charge once, for building the site. Your domain and hosting are bought in your name and paid to those
              providers, so you always own them. The figures below are typical estimates; the calculator lets you
              change them.
            </p>
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[15px] font-medium">
              <Link href="/pricing#calculator" className="text-night underline decoration-signal decoration-2 underline-offset-[6px] hover:text-signal-deep">
                Work out your total
              </Link>
              <Link href="/terms" className="text-night-soft underline decoration-night/25 underline-offset-[6px] hover:text-night">
                Terms apply
              </Link>
            </p>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <div className="mx-auto max-w-[440px] rotate-[-1deg] rounded-[4px] bg-canvas px-7 py-8 text-[15px] text-night shadow-[0_18px_40px_-20px_rgb(22_19_43/0.35)] ring-1 ring-night/10 motion-reduce:rotate-0">
              <p className="text-center font-clash text-lg font-semibold">A Starter site, first year</p>
              <p className="mt-1 text-center text-sm text-mist">Example estimate</p>
              <dl className="mt-6 space-y-4 border-t border-dashed border-night/25 pt-5">
                {[
                  { k: "Website development", note: "to SiteBanao, once", v: formatINR(starter.price) },
                  { k: "Domain name", note: "to the registrar, in your name", v: `about ${formatINR(calculatorDefaults.domainEstimate)}` },
                  { k: "Hosting", note: "to the provider, in your name", v: `about ${formatINR(calculatorDefaults.hostingEstimate)}` },
                  { k: "Maintenance", note: "optional, per month", v: `from ${formatINR(calculatorDefaults.maintenancePerMonth)}` },
                ].map((row) => (
                  <div key={row.k} className="flex items-start justify-between gap-6">
                    <dt>
                      <span className="block font-medium">{row.k}</span>
                      <span className="block text-sm text-mist">{row.note}</span>
                    </dt>
                    <dd className="shrink-0 tabular-nums">{row.v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 border-t border-dashed border-night/25 pt-5 text-sm leading-relaxed text-mist">
                Domain and hosting prices depend on the provider and plan you choose, and renew every year.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
