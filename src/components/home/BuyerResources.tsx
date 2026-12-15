import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ClipboardCheck,
  Headphones,
  MessagesSquare,
} from "lucide-react";
import { BUYING_GUIDES } from "@/content/buyingGuides";
import { HOME_FAQS } from "@/content/homeFaqs";
import { Link } from "@/lib/router-compat";

const services = [
  {
    title: "Help choosing a model",
    text: "Ask which robot and accessories fit your project before you buy.",
    to: "/contact",
    icon: MessagesSquare,
  },
  {
    title: "Purchasing for a team",
    text: "Get model, price and configuration details for a purchase order.",
    to: "/procurement",
    icon: ClipboardCheck,
  },
  {
    title: "Order support",
    text: "Find out how to track your order, start a return or contact our team.",
    to: "/support",
    icon: Headphones,
  },
];

export function BuyerResources() {
  return (
    <>
      <section
        aria-labelledby="home-services"
        className="bg-slate-950 text-white"
      >
        <div className="mx-auto max-w-7xl px-4 py-8 md:py-10">
          <h2
            id="home-services"
            className="text-2xl font-extrabold tracking-tight md:text-3xl"
          >
            Why RobotMart
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3 md:gap-8">
            {services.map(({ title, text, to, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="group flex gap-3 rounded-sm focus-visible:outline-white"
              >
                <Icon
                  aria-hidden="true"
                  className="mt-0.5 h-6 w-6 shrink-0 text-blue-300"
                />
                <div>
                  <h3 className="flex items-center gap-2 font-bold group-hover:underline">
                    {title}{" "}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0"
                    />
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {text}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[2fr_3fr] md:gap-12 md:py-14 lg:gap-20">
        <section aria-labelledby="home-guides">
          <h2
            id="home-guides"
            className="text-2xl font-extrabold tracking-tight md:text-3xl"
          >
            Buying guides
          </h2>
          <div className="mt-5 grid gap-3">
            {BUYING_GUIDES.slice(0, 2).map(
              ({ slug, title, readingMinutes, category }) => (
                <Link
                  key={slug}
                  to={`/buying-guides/${slug}`}
                  className="group relative rounded-md bg-slate-100 p-4 hover:bg-blue-100 lg:p-5"
                >
                  <p className="pr-6 text-xs font-semibold text-primary">
                    {category} · {readingMinutes} min read
                  </p>
                  <h3 className="mt-2 text-base font-bold leading-snug group-hover:underline lg:text-lg">
                    {title}
                  </h3>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="absolute right-4 top-4 h-5 w-5 text-primary"
                  />
                </Link>
              ),
            )}
          </div>
          <Link
            to="/buying-guides"
            className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-primary hover:underline"
          >
            All buying guides{" "}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </section>

        <section aria-labelledby="home-faq">
          <h2
            id="home-faq"
            className="text-2xl font-extrabold tracking-tight md:text-3xl"
          >
            Frequently asked questions
          </h2>
          <div className="mt-5 border-t border-slate-200">
            {HOME_FAQS.map(({ q, a }) => (
              <details key={q} className="group border-b border-slate-200">
                <summary className="cursor-pointer list-none hover:text-primary [&::-webkit-details-marker]:hidden">
                  <h3 className="flex min-h-12 items-center justify-between gap-4 py-3 text-sm font-semibold leading-relaxed lg:text-base">
                    {q}
                    <ChevronDown
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 text-primary group-open:rotate-180"
                    />
                  </h3>
                </summary>
                <p className="max-w-prose pb-4 pr-4 text-sm leading-relaxed text-slate-700">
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
