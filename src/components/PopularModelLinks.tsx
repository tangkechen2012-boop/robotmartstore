import { Link } from "@/lib/router-compat";

const POPULAR_MODELS = [
  {
    href: "/product/unitree-h1-humanoid-robot",
    title: "Unitree H1 humanoid robot",
    note: "Full-size humanoid, about 180 cm tall (per Unitree).",
  },
  {
    href: "/product/unitree-g1-humanoid-robot",
    title: "Unitree G1 humanoid robot",
    note: "Compact humanoid for research and education.",
  },
  {
    href: "/product/unitree-go2-quadruped-robot-dog",
    title: "Unitree Go2 Pro robot dog",
    note: "Quadruped robot dog with 4D LiDAR L2.",
  },
  {
    href: "/product/unitree-r1-edu-u1-humanoid-robot",
    title: "Unitree R1 EDU Standard (U1)",
    note: "R1 secondary-development configuration.",
  },
];

interface PopularModelLinksProps {
  intro?: string;
}

export const PopularModelLinks = ({ intro }: PopularModelLinksProps) => (
  <section className="max-w-7xl mx-auto px-4 py-12" aria-labelledby="popular-unitree-models">
    <h2 id="popular-unitree-models" className="text-2xl md:text-3xl font-extrabold">
      Popular Unitree models
    </h2>
    {intro && <p className="mt-2 text-sm text-muted-foreground">{intro}</p>}
    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {POPULAR_MODELS.map((model) => (
        <Link
          key={model.href}
          to={model.href}
          className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary hover:bg-secondary/30"
        >
          <span className="block font-semibold text-foreground">{model.title}</span>
          <span className="mt-2 block text-sm text-muted-foreground leading-relaxed">{model.note}</span>
        </Link>
      ))}
    </div>
  </section>
);
