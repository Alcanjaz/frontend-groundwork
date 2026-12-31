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
| `pnpm setup:project`   | Turns a copy of the template into a project. Does ask, but only in a terminal            |
| `pnpm test:setup`      | Tries the setup in copies of the last commit. Takes a few minutes                        |
| `pnpm run deploy`      | Builds, deploys to production and requests the page. Needs a Cloudflare login            |

A change is done when `pnpm check` and `pnpm test:e2e` pass. CI runs them too.

`pnpm install` may say that two TanStack packages are awaiting approval. That is about their skills, which are notes for coding agents, and everything here works without them.

`pnpm check` skips what hasn't changed since it last passed, so running it often is cheap.

## Set up a project

In a copy of the template, with everything committed:

```sh
pnpm setup:project --name my-app
```

It gives the project its name, page title, README and licence holder, and removes what only the template needs. It runs once, and `git restore .` undoes it until you commit. `--no-theme` changes the fonts, so run `pnpm install` after it.

| Option          | Does                                                                          |
| --------------- | ----------------------------------------------------------------------------- |
| `--name my-app` | The project, its Worker and so its address. Lowercase letters, digits, dashes |
| `--holder "X"`  | Who holds the licence. Git's `user.name` if you leave it out                  |
| `--no-example`  | Deletes the band browser and its tests, and leaves a starter page             |
| `--no-theme`    | Starts with plain greys, Geist and light mode instead of the template's look  |
| `--yes`         | Asks nothing. Without a terminal it never asks                                |
| `--dry-run`     | Lists the files it would change, and changes none                             |

Leave out the example or the look with these options, not by hand: the steps under "How to" are for a project that is set up.

A change to a file that the setup edits is done when `pnpm test:setup` passes too, so commit and run it. CI runs it on every change: that's what the `setup` job is for.

## Layout

```
apps/web/                the site
  src/routes/            pages; the file name is the address
  src/features/bands/    the example: a page with filters in the URL and data from the server
  src/default-mode.ts    dark or light: the mode the site opens in
  src/template.tsx       what only the template's own site shows, which the setup deletes
  e2e/                   browser tests of the built site
  cloudflare.config.ts   the Worker: name, settings, bindings
  scripts/deploy.ts      deploys to production and to previews
packages/ui/             components and theme, used as @workspace/ui
  src/components/        one file per component, with its examples and tests beside it
  src/examples.ts        collects the examples, for the page and the tests
  src/theme.examples.tsx the theme's colours, type and corners
  src/screen.examples.tsx scenes that use the components together
  src/styles/theme.css   the look: colours, fonts, grain, shine and shadows
  src/styles/globals.css the rest of the CSS: Tailwind, the names of the colours, corners, spacing
tools/setup/             the setup command, which runs once
template.json            the template, and what was chosen at setup
```

## Deploys

- **A PR** gets a preview at a public address of its own, in one comment that is updated on each push. Closing the PR deletes the preview. If the PR has a merge conflict when it closes, the next deploy to production deletes it. This is `.github/workflows/preview.yml`, and it doesn't block merging.
- **A merge to `main` deploys to production**, once CI's other jobs pass on that commit. This is the `deploy` job in `ci.yml`.
- Both request the page afterwards and fail if it doesn't answer.
- Both need the repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Without them, and on PRs from forks and Dependabot, the deploy jobs are skipped and the checks still run.
- A copy of the template can't deploy, from GitHub or from a local machine, while its Worker is still named `frontend-groundwork`: it would replace the template's own site.
- `pnpm run deploy` skips the checks and deploys what is in the working tree. Merging is the normal way. `pnpm deploy` is a different command, built into pnpm.
- To undo a deploy, revert its PR and merge that.

### The first deploy

A new project needs this once, and until then nothing deploys. Steps 1, 3 and 4 need a person, who signs in to Cloudflare and handles the token.

1. **Sign in to Cloudflare:** `pnpm --filter web exec cf auth login`. It opens a browser. Where there is none, set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the environment instead, with a token that has the role `Admin` for all Workers: `Editor` can't create one.
2. **Deploy from this machine:** `pnpm run deploy`. It creates the Worker and prints the site's address. This comes before the token, because Cloudflare can only limit a token to a Worker that exists.
3. **Create a token:** in Cloudflare's dashboard, open [Account API tokens](https://dash.cloudflare.com/?to=/:account/api-tokens) and create a token with the role `Editor`, for this Worker only. That is enough for production and for previews. Cloudflare explains the [roles](https://developers.cloudflare.com/workers/authorization/workers/).
4. **Give both secrets to GitHub:** `gh secret set CLOUDFLARE_API_TOKEN` and `gh secret set CLOUDFLARE_ACCOUNT_ID`. Each asks for its value in a terminal. Without one, give it a file, as in `gh secret set CLOUDFLARE_API_TOKEN < token.txt`, because with no input it saves an empty secret and reports no error. The account's ID is in the output of `pnpm --filter web exec cf auth whoami`. On GitHub's site they are under Settings, Secrets and variables, Actions.

From then on, PRs get previews and merges to `main` deploy.

Nothing stops a merge when a check fails until the owner protects `main` in the repository's settings: require a PR, and the jobs `check` and `e2e`. In a private repository, GitHub needs a paid plan for this.

## Rules

- `packages/` never imports from `apps/`. Lint checks this.
- Use the theme's names for colours (`bg-primary`, `text-muted-foreground`), never raw values. To change the look, edit `theme.css`.
- Server code runs in Workers, not in Node: there is no disk to read from while serving. Import data files, or use a binding.
- Dependencies have exact versions. A version used by more than one package goes in the catalog in `pnpm-workspace.yaml`, and its `package.json` entries say `catalog:`.
- `src/routeTree.gen.ts` is written by the dev server and the build. Never edit it, and commit it when it changes.

## How to

- **Add a page:** create `apps/web/src/routes/<address>.tsx` that exports `Route = createFileRoute("/<address>")({ component })`. Then run `pnpm build` to update the route tree.
- **Add a component from shadcn:** `pnpm --filter @workspace/ui exec shadcn add <name>`, then `pnpm fix`, then write its examples. Import it as `@workspace/ui/components/<name>`.
- **Match the shapes:** anything you press or type in is a pill (`rounded-full`), 44px high by default, and at least that on a touch screen (`pointer-coarse:min-h-11 pointer-coarse:min-w-11`). Text in a field is 16px on a touch screen, or iOS zooms in. Cards have no outline: their colour and `shadow-card` set them apart. A component fresh from shadcn has none of this, so change it after adding it.
- **Write a component's examples:** create `<name>.examples.tsx` beside it and export one function per example, showing its variants and states with realistic content. `Default` or `Variants` is shown first, `Disabled` last, and the others in order of name. They appear on `/design-system` by themselves, and `pnpm check` renders each one in light and dark and looks for accessibility problems with axe. A component without examples fails. axe sees them at rest, so if its colours change under the pointer, add it to `src/states.test.tsx` too. If it has behaviour of its own, write `<name>.test.tsx` too.
- **Change the look:** edit `packages/ui/src/styles/theme.css`. It holds all of it: the colours in light and dark, the fonts, the main button's shine, the cards' shadow, and the grain on the page's background (`--grain`, from 0 to 100, where 0 turns it off). A new colour also gets its name in `globals.css`, and goes in `theme.examples.tsx`, so that its contrast is checked.
- **Make light the default:** change `"dark"` to `"light"` at the end of the line in `apps/web/src/default-mode.ts`. The tests in `e2e/` that expect dark change with it. The site opens in this mode whatever the visitor's system prefers.
- **Describe the site:** search engines and chats show the `description` in `meta`, in `apps/web/src/routes/__root.tsx`. A new project has none yet: add `{ name: "description", content: "…" }` below the title.
- **Write a title:** use `h1`, `h2` or `h3` with a size of `text-lg` or more, and no weight. They get the title font by themselves; `font-heading` gives it to anything else. The font has one weight, so never add `font-bold` or `font-semibold`.
- **Remove the example:** delete `apps/web/src/features/bands/` and `apps/web/e2e/bands.spec.ts`, and put your own page in `apps/web/src/routes/index.tsx`. Nothing else uses it.
- **Remove the design system page:** delete `apps/web/src/routes/design-system.tsx` and `apps/web/e2e/design-system.spec.ts`, then run `pnpm build`. The examples keep working as tests.
- **Add a Cloudflare binding:** add it to `env` in `cloudflare.config.ts` and read it with `import { env } from "cloudflare:workers"`. `pnpm check` updates its types.
- **Use Cloudflare's CLI:** `pnpm --filter web exec cf`. It replaces Wrangler here; don't add a Wrangler file.
