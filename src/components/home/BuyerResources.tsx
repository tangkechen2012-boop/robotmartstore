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
        <div className="rm-frame grid gap-x-8 pt-8 pb-4 @3xl:py-10 @7xl:grid-cols-4 @7xl:py-12">
          <h2 id="home-services" className="mb-2 @3xl:mb-5 @7xl:mb-0">
            Why RobotMart
          </h2>
          <div className="grid divide-y divide-white/20 @3xl:grid-cols-3 @3xl:divide-x @3xl:divide-y-0 @7xl:col-span-3 @7xl:border-l @7xl:border-white/20">
            {services.map(({ title, text, to }) => (
              <div
                key={to}
                className="py-4 @3xl:px-6 @3xl:py-0 @3xl:last:pr-0 @3xl:@max-7xl:first:pl-0 @7xl:pl-8"
              >
                <Link to={to} className="group block">
                  <h3 className="flex items-center justify-between gap-2 text-[17px] font-semibold tracking-tight underline-offset-4 group-hover:underline @5xl:text-lg">
                    {title}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-[18px] shrink-0 text-blue-200"
                    />
                  </h3>
                  <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-balance text-slate-300">
                    {text}
                  </p>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="rm-frame grid gap-8 py-10 @3xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @3xl:gap-10 @3xl:py-14 @5xl:gap-16 @7xl:gap-24">
        <section aria-labelledby="home-guides">
          <h2 id="home-guides" className="mb-5">
            Buying guides
          </h2>
          <div className="border-t border-slate-200">
            {BUYING_GUIDES.slice(0, 2).map(
              ({ slug, title, readingMinutes, category }) => (
                <Link
                  key={slug}
                  to={`/buying-guides/${slug}`}
                  className="group relative block border-b border-slate-200 py-5 pr-8 @5xl:py-6"
                >
                  <p className="flex flex-wrap items-center gap-x-3 text-xs font-medium text-slate-600">
                    <span className="font-semibold text-primary">
                      {category}
                    </span>
                    <span>{readingMinutes} min read</span>
                  </p>
                  <h3 className="mt-2 text-base leading-snug font-semibold tracking-tight text-balance group-hover:text-primary @5xl:text-xl">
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
          <Link to="/buying-guides" className="rm-link mt-2">
            All buying guides <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </section>

        <section aria-labelledby="home-faq">
          <h2 id="home-faq" className="mb-5">
            Frequently asked questions
          </h2>
          <div className="border-t border-slate-200">
            {HOME_FAQS.map(({ q, a }) => (
              <details key={q} className="border-b border-slate-200">
                <summary className="cursor-pointer list-none hover:text-primary [&::-webkit-details-marker]:hidden">
                  <h3 className="flex min-h-12 items-center justify-between gap-4 py-3 text-sm leading-relaxed font-medium @5xl:text-base">
                    {q}
                    <span className="rm-toggle" aria-hidden="true" />
                  </h3>
                </summary>
                <p className="max-w-prose pb-5 pr-4 text-sm leading-relaxed text-slate-700">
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
