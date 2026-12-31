import { Link } from "@tanstack/react-router";

// What only the template's own site shows. The setup deletes this file, and the lines that use it.

const site = "https://frontend-groundwork.alexiscaposch15.workers.dev";
const link =
  "inline-flex min-h-11 items-center font-semibold text-chart-5 underline underline-offset-4 hover:decoration-2";

/** What a link to the site looks like in a chat or a post. The image needs its full address. */
export const linkPreview = [
  { property: "og:type", content: "website" },
  { property: "og:title", content: "Frontend groundwork" },
  { property: "og:description", content: "A frontend template, ready to deploy." },
  { property: "og:image", content: `${site}/share.png` },
  { property: "og:image:width", content: "1200" },
  { property: "og:image:height", content: "630" },
  { property: "og:image:alt", content: "Frontend groundwork, over the five colours of its theme" },
  { name: "twitter:card", content: "summary_large_image" },
];

export function AboutTheTemplate() {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-5 text-sm text-chart-5/85">
      <p className="text-pretty">This is the example page of a frontend template.</p>
      <a href="https://github.com/Alcanjaz/frontend-groundwork" className={link}>
        Code on GitHub
      </a>
      <Link to="/design-system" className={link}>
        Design system
      </Link>
    </div>
  );
}
