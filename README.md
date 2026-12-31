# Frontend groundwork

A template for new frontends: TanStack Start, Tailwind 4 and shadcn/ui on Cloudflare Workers, in a pnpm workspace with Turborepo. Linted, formatted and type-checked with Oxc's tools.

**[See it live](https://frontend-groundwork.alexiscaposch15.workers.dev)**, or go straight to its [design system](https://frontend-groundwork.alexiscaposch15.workers.dev/design-system).

![The example page: a band browser with painted album covers, in burgundy and pink](.github/home-page.jpg)

## Start a project

You need Node 26 and pnpm. Press **Use this template** on GitHub and clone the new repository, or do both with GitHub's command:

```sh
gh repo create my-app --template Alcanjaz/frontend-groundwork --private --clone
cd my-app
pnpm install
pnpm setup:project --name my-app
```

The setup asks what to keep: the example, and the look. [AGENTS.md](AGENTS.md#set-up-a-project) lists its options. Then commit and push.

To put it online, follow [the first deploy](AGENTS.md#the-first-deploy). Until then, GitHub checks every change and deploys nothing.

## What is in it

The home page is an example: a band browser with search and genre filters. `--no-example` leaves it out of a new project.

Every pull request gets a preview, and merging to `main` deploys to Cloudflare. [AGENTS.md](AGENTS.md#deploys) explains how.

The page at `/design-system` shows the theme and every component, in light and dark.

## Work on the template

```sh
pnpm install
pnpm dev
```

The site is at http://localhost:3000. [AGENTS.md](AGENTS.md) lists the commands, the layout and how to add things, for people and for coding agents.
