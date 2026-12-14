import { Link } from "@/lib/router-compat";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Seo } from "@/components/Seo";
import { BUYING_GUIDES } from "@/content/buyingGuides";

/** Only published, verified resources are listed; nothing links to an unwritten article. */
const RESOURCES = [
  ...BUYING_GUIDES.map((g) => ({
    to: `/buying-guides/${g.slug}`,
    title: g.title,
    category: "Buying Guide",
    excerpt: g.metaDescription,
  })),
  {
    to: "/resources/robotics-glossary",
    title: "Robotics Glossary",
    category: "Reference",
    excerpt: "Plain-language definitions of common robotics terms used across product pages and guides.",
  },
  {
    to: "/faq",
    title: "Frequently Asked Questions",
    category: "Help",
    excerpt: "Answers about ordering, shipping, returns, and support.",
  },
];

const BlogPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Seo
        title="Blog — RobotMart"
        description="Robotics buying guides and reference articles from RobotMart."
        path="/blog"
      />
      <h1 className="text-3xl font-bold mb-2">Blog</h1>
      <p className="text-muted-foreground mb-8">Buying guides and reference articles for robotics buyers.</p>

      <div className="grid md:grid-cols-2 gap-5">
        {RESOURCES.map((post) => (
          <Link key={post.to} to={post.to} className="block group">
            <Card className="h-full hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <Badge variant="secondary" className="text-xs mb-2">{post.category}</Badge>
                <h2 className="font-semibold text-base mb-2 leading-tight group-hover:text-primary">{post.title}</h2>
                <p className="text-sm text-muted-foreground line-clamp-3">{post.excerpt}</p>
                <span className="mt-3 inline-block text-sm font-medium text-primary">Read →</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default BlogPage;
