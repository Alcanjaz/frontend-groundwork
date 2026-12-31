# Frontend groundwork

A template for new frontends: TanStack Start, Tailwind 4 and shadcn/ui on Cloudflare Workers, in a pnpm workspace with Turborepo. Linted, formatted and type-checked with Oxc's tools.

To start a project, make a copy, commit it and run `pnpm setup:project --name my-app`. [AGENTS.md](AGENTS.md#set-up-a-project) lists the options.

The home page is an example: a band browser with search and genre filters. [AGENTS.md](AGENTS.md#how-to) says how to remove it.

Every pull request gets a preview, and merging to `main` deploys to Cloudflare. [AGENTS.md](AGENTS.md#deploys) explains how.

The page at `/design-system` shows the theme and every component, in light and dark.

## Start

You need Node 26 and pnpm.

```sh
pnpm install
pnpm dev
```

The site is at http://localhost:3000. [AGENTS.md](AGENTS.md) lists the commands, the layout and how to add things, for people and for coding agents.

This repository used to hold a Next.js app, which is still available under the tag [`lyrics-challenge-final`](https://github.com/Alcanjaz/frontend-groundwork/tree/lyrics-challenge-final).
