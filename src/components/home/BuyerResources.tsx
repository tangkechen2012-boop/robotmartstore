import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BUYING_GUIDES } from "@/content/buyingGuides";
import { HOME_FAQS } from "@/content/homeFaqs";
import { Link } from "@/lib/router-compat";

const services = [
  {
    title: "Model selection",
    text: "Ask which robots and accessories fit your project.",
    to: "/contact",
  },
  {
    title: "Team purchases",
    text: "Get model and pricing details for a purchase order.",
    to: "/procurement",
  },
  {
    title: "Order support",
    text: "Get help with order tracking and returns.",
    to: "/support",
  },
];

export function BuyerResources() {
  return (
    <>
      <section
        aria-labelledby="home-services"
        className="bg-slate-900 text-white"
      >
        <div className="rm-frame grid gap-x-6 pt-8 pb-4 @3xl:py-10 @7xl:grid-cols-4 @7xl:py-12">
          <h2 id="home-services" className="mb-1 @3xl:mb-6 @7xl:mb-0">
            Why RobotMart
          </h2>
          <div className="grid divide-y divide-white/25 @3xl:grid-cols-3 @3xl:divide-x @3xl:divide-y-0 @7xl:col-span-3 @7xl:border-l @7xl:border-white/25">
            {services.map(({ title, text, to }) => (
              <div
                key={to}
                className="py-5 @3xl:px-5 @3xl:py-0 @3xl:last:pr-0 @3xl:@max-7xl:first:pl-0 @5xl:px-7"
              >
                <Link to={to} className="rm-service block h-full">
                  <h3 className="flex items-center justify-between gap-2 text-[17px] font-semibold tracking-[-0.015em] @5xl:text-lg">
                    {title}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-[18px] shrink-0 text-blue-200"
                    />
                  </h3>
                  <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-pretty text-slate-300 @3xl:mt-2 @3xl:text-balance">
                    {text}
                  </p>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="rm-frame grid gap-8 py-9 @3xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @3xl:gap-10 @3xl:py-14 @5xl:gap-16 @7xl:gap-20">
        <section aria-labelledby="home-guides">
          <h2 id="home-guides" className="mb-4 @3xl:mb-5">
            Buying guides
          </h2>
          <div className="border-t border-slate-300">
            {BUYING_GUIDES.slice(0, 2).map(
              ({ slug, title, readingMinutes, category }) => (
                <Link
                  key={slug}
                  to={`/buying-guides/${slug}`}
                  className="rm-story relative block border-b border-slate-300 py-5 pr-8 @5xl:py-6"
                >
                  <p className="flex flex-wrap items-center gap-x-3 text-[13px] leading-5 font-medium text-slate-600">
                    <span className="font-semibold text-primary">
                      {category}
                    </span>
                    <span>{readingMinutes} min read</span>
                  </p>
                  <h3 className="mt-2 text-base leading-snug font-semibold tracking-[-0.02em] text-balance @5xl:text-[19px]">
                    {title}
                  </h3>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="absolute top-5 right-0 size-5 text-primary @5xl:top-6"
                  />
                </Link>
              ),
            )}
          </div>
          <Link to="/buying-guides" className="rm-link mt-3">
            All buying guides <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </section>

        <section aria-labelledby="home-faq">
          <h2 id="home-faq" className="mb-4 @3xl:mb-5">
            Frequently asked questions
          </h2>
          <div className="border-t border-slate-300">
            {HOME_FAQS.map(({ q, a }) => (
              <details key={q} className="border-b border-slate-300">
                <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                  <h3 className="flex min-h-14 items-center justify-between gap-4 py-3.5 text-[15px] leading-snug font-medium text-balance @5xl:text-base">
                    {q}
                    <span className="rm-toggle" aria-hidden="true" />
                  </h3>
                </summary>
                <p className="max-w-prose pb-5 pr-8 text-sm leading-relaxed text-pretty text-slate-700 @5xl:text-[15px]">
                  {a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
