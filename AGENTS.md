# Working in this repository

A frontend template: TanStack Start, Tailwind 4 and shadcn/ui (on Base UI), running on Cloudflare Workers. A pnpm workspace with Turborepo.

## Commands

Run them from the root. None of them asks questions, and all of them exit with an error code on failure.

| Command                | Does                                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| `pnpm install`         | Installs dependencies. Needs Node 26 and pnpm                                            |
| `pnpm setup:browser`   | Installs the Chromium that the tests use. Once per machine                               |
| `pnpm dev`             | Runs the site in the Workers runtime, on port 3000. Use another with `pnpm dev --port N` |
| `pnpm check`           | Format, lint, types, component tests and build. Run it before every commit               |
| `pnpm fix`             | Fixes formatting and what lint can fix                                                   |
| `PORT=N pnpm test:e2e` | Builds the site and tests it in Chromium. The port is 4173 if you leave it out           |

A change is done when `pnpm check` and `pnpm test:e2e` pass. CI runs the same two.

`pnpm check` skips what hasn't changed since it last passed, so running it often is cheap.

## Layout

```
apps/web/                the site
  src/routes/            pages; the file name is the address
  e2e/                   browser tests of the built site
  cloudflare.config.ts   the Worker: name, settings, bindings
packages/ui/             components and theme, used as @workspace/ui
  src/components/        one file per component, with its test beside it
  src/styles/globals.css the theme: colours, type, corners
```

## Rules

- `packages/` never imports from `apps/`. Lint checks this.
- Use the theme's names for colours (`bg-primary`, `text-muted-foreground`), never raw values. To change the look, edit `globals.css`.
- Server code runs in Workers, not in Node: there is no disk to read from while serving. Import data files, or use a binding.
- Dependencies have exact versions. A version used by more than one package goes in the catalog in `pnpm-workspace.yaml`, and its `package.json` entries say `catalog:`.
- `src/routeTree.gen.ts` is written by the dev server and the build. Never edit it, and commit it when it changes.

## How to

- **Add a page:** create `apps/web/src/routes/<address>.tsx` that exports `Route = createFileRoute("/<address>")({ component })`. Then run `pnpm build` to update the route tree.
- **Add a component from shadcn:** `pnpm --filter @workspace/ui exec shadcn add <name>`, then `pnpm fix`, then write its test. Import it as `@workspace/ui/components/<name>`.
- **Add a Cloudflare binding:** add it to `env` in `cloudflare.config.ts` and read it with `import { env } from "cloudflare:workers"`. `pnpm check` updates its types.
- **Use Cloudflare's CLI:** `pnpm --filter web exec cf`. It replaces Wrangler here; don't add a Wrangler file.
