# {{title}}

TanStack Start, Tailwind 4 and shadcn/ui on Cloudflare Workers, in a pnpm workspace with Turborepo. Linted, formatted and type-checked with Oxc's tools.

The home page is an example: a band browser with search and genre filters. [AGENTS.md](AGENTS.md#how-to) says how to remove it.

Every pull request gets a preview, and merging to `main` deploys to Cloudflare, once [the first deploy](AGENTS.md#the-first-deploy) is done.

The page at `/design-system` shows the theme and every component, in light and dark.

## Start

You need Node 26 and pnpm.

```sh
pnpm install
pnpm dev
```

The site is at http://localhost:3000. [AGENTS.md](AGENTS.md) lists the commands, the layout and how to add things, for people and for coding agents.
