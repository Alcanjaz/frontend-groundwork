// Turns a copy of the template into a project. AGENTS.md describes the options.
//
// It has no dependencies, and works out every change before it writes the first one. When text that it
// should replace isn't there, it stops, so a change to the template can't break it unnoticed.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { parseArgs } from "node:util";

const root = new URL("../../", import.meta.url);

class SetupError extends Error {}

/** The changes to make. Nothing is written before `write`. */
class Changes {
  /** The new content of each file, or null to delete the file or folder. */
  readonly files = new Map<string, string | null>();

  read(path: string) {
    const changed = this.files.get(path);
    if (typeof changed === "string") return changed;
    if (!existsSync(new URL(path, root))) throw new SetupError(`${path} is missing.`);
    return readFileSync(new URL(path, root), "utf8");
  }

  set(path: string, content: string) {
    this.files.set(path, content);
  }

  delete(path: string) {
    if (!existsSync(new URL(path, root))) throw new SetupError(`${path} is missing.`);
    this.files.set(path, null);
  }

  /** Replaces text that is in the file exactly once. With `end`, up to and including the next `end`. */
  replace(path: string, start: string, replacement: string, end = "") {
    const content = this.read(path);
    const from = content.indexOf(start);
    const to = content.indexOf(end, from + start.length);
    if (from === -1 || to === -1 || content.includes(start, from + 1)) {
      throw new SetupError(
        `${path} isn't as the setup expects. This text should be in it once: ${JSON.stringify(start)}`,
      );
    }
    this.set(path, content.slice(0, from) + replacement + content.slice(to + end.length));
  }

  write() {
    for (const [path, content] of this.files) {
      if (content === null) rmSync(new URL(path, root), { recursive: true });
      else writeFileSync(new URL(path, root), content);
    }
  }
}

/**
 * What a project can start without. Each one gets a flag, --no-<name>, a question in the terminal, and
 * a line in template.json.
 */
const parts: Record<string, { question: string; remove: (changes: Changes) => void }> = {
  example: {
    question: "Keep the example, a band browser on the home page?",
    remove(changes) {
      changes.delete("apps/web/src/features/bands/");
      changes.delete("apps/web/e2e/bands.spec.ts");
      changes.set("apps/web/src/routes/index.tsx", changes.read("tools/setup/files/index.tsx"));
      changes.replace("AGENTS.md", "  src/features/bands/", "", "\n");
      changes.replace("AGENTS.md", "- **Remove the example:**", "", "\n");
      changes.replace("README.md", "The home page is an example:", "", "\n\n");
    },
  },
};

const usage = `Usage: pnpm setup:project --name my-app [--holder "Your Name"] ${Object.keys(parts)
  .map((part) => `[--no-${part}]`)
  .join(" ")} [--yes] [--dry-run]`;

interface Template {
  name: string;
  title: string;
  setup?: { name: string };
}

interface Answers {
  name: string;
  holder: string;
  /** Whether to keep each of `parts`. */
  keep: Record<string, boolean>;
}

function readFlags(args: string[]) {
  try {
    const { values } = parseArgs({
      args,
      options: {
        name: { type: "string" },
        holder: { type: "string" },
        yes: { type: "boolean" },
        "dry-run": { type: "boolean" },
        ...Object.fromEntries(
          Object.keys(parts).map((part) => [`no-${part}`, { type: "boolean" as const }]),
        ),
      },
    });
    return {
      name: values.name,
      holder: values.holder,
      yes: values.yes ?? false,
      dryRun: values["dry-run"] ?? false,
      without: Object.keys(parts).filter((part) => `no-${part}` in values),
    };
  } catch (error) {
    throw new SetupError(`${error instanceof Error ? error.message : String(error)}\n${usage}`);
  }
}

function git(...args: string[]) {
  const { status, stdout } = spawnSync("git", args, { cwd: root, encoding: "utf8" });
  return status === 0 ? stdout.trim() : undefined;
}

/** Without a commit to go back to, a setup with the wrong answers couldn't be undone. */
function stopUnlessCommitted() {
  // Empty in the root of a repository, and a path when the copy is a folder of another one.
  if (git("rev-parse", "--show-prefix") !== "") {
    throw new SetupError(
      "This isn't a git repository yet. Run git init and commit everything first.",
    );
  }
  if (git("status", "--porcelain", "--untracked-files=normal") !== "") {
    throw new SetupError("There are uncommitted changes. Commit them or put them away first.");
  }
}

/** The name becomes the Worker's, which is part of its address. */
function problemWithName(name: string, template: Template) {
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(name)) {
    return "use lowercase letters, digits and dashes, without a dash at the start or the end.";
  }
  // An address allows 63. A preview's starts with "pr-12345-", and a version's with 8 characters and a dash.
  if (name.length > 54) return `use at most 54 characters. It has ${name.length}.`;
  if (name === "web") return "the site in apps/web already has that name.";
  if (name.includes(template.name)) return "it contains the template's own name.";
  return undefined;
}

function problemWithHolder(holder: string) {
  return /^[^\r\n]*\S[^\r\n]*$/.test(holder) ? undefined : "use a name, on one line.";
}

async function getAnswers(
  args: ReturnType<typeof readFlags>,
  template: Template,
): Promise<Answers> {
  const { name, without } = args;
  const holder = args.holder ?? (git("config", "user.name") || undefined);

  const nameProblem = name === undefined ? undefined : problemWithName(name, template);
  if (nameProblem) throw new SetupError(`--name can't be "${name}": ${nameProblem}`);
  const holderProblem = args.holder === undefined ? undefined : problemWithHolder(args.holder);
  if (holderProblem) throw new SetupError(`--holder can't be "${args.holder}": ${holderProblem}`);

  const keep = Object.fromEntries(
    Object.keys(parts).map((part) => [part, !without.includes(part)]),
  );

  if (args.yes || !process.stdin.isTTY || !process.stdout.isTTY) {
    if (name === undefined) throw new SetupError(`--name is missing.\n${usage}`);
    if (holder === undefined) {
      throw new SetupError(
        `--holder is missing: who holds the licence? Git has no user.name to take it from.\n${usage}`,
      );
    }
    return { name, holder, keep };
  }

  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  // Ctrl+D closes the terminal without an answer.
  terminal.once("close", () => process.exit(1));
  const ask = async (question: string, problem: (answer: string) => string | undefined) => {
    for (;;) {
      // oxlint-disable-next-line no-await-in-loop -- one question at a time
      const answer = (await terminal.question(`${question} `)).trim();
      const wrong = problem(answer);
      if (!wrong) return answer;
      console.log(`Not possible: ${wrong}`);
    }
  };

  const answers: Answers = { name: name ?? "", holder: args.holder ?? "", keep };
  answers.name ||= await ask("Name of the project, such as my-app:", (answer) =>
    problemWithName(answer, template),
  );
  answers.holder ||=
    (await ask(`Who holds the licence?${holder ? ` (${holder})` : ""}`, (answer) =>
      answer === "" && holder ? undefined : problemWithHolder(answer),
    )) ||
    (holder ?? "");
  for (const [part, { question }] of Object.entries(parts)) {
    if (without.includes(part)) continue;
    // oxlint-disable-next-line no-await-in-loop -- one question at a time
    const answer = await ask(`${question} (Y/n)`, (text) =>
      /^(y|yes|n|no|)$/i.test(text) ? undefined : "answer y or n.",
    );
    keep[part] = !/^n/i.test(answer);
  }
  terminal.removeAllListeners("close");
  terminal.close();
  return answers;
}

function planChanges({ name, holder, keep }: Answers, template: Template) {
  const changes = new Changes();
  const words = name.replaceAll("-", " ");
  const title = words.charAt(0).toUpperCase() + words.slice(1);

  changes.replace("package.json", `"name": "${template.name}"`, `"name": "${name}"`);
  changes.replace("package.json", '  "description": ', "", "\n");
  changes.replace("apps/web/cloudflare.config.ts", `"${template.name}"`, `"${name}"`);
  const page = "apps/web/src/routes/__root.tsx";
  changes.replace(page, `{ title: "${template.title}" }`, `{ title: "${title}" }`);
  changes.replace(page, '      { name: "description", ', "", "\n");
  const year = new Date().getFullYear();
  changes.replace("LICENSE", "Copyright (c) ", `Copyright (c) ${year} ${holder.trim()}\n`, "\n");

  changes.set("README.md", changes.read("tools/setup/files/README.md"));
  changes.replace("README.md", "{{title}}", title);
  changes.replace("CLAUDE.md", "\nSpecs, tickets and decisions live at ", "", "\n");
  changes.replace("AGENTS.md", "A frontend template: ", `${title}: `);

  // The stop for copies that still have the template's Worker name.
  const deploy = "apps/web/scripts/deploy.ts";
  changes.replace(deploy, "import { spawn, spawnSync } from", "import { spawn } from");
  changes.replace(deploy, "const template = { ", "", "\n\n");
  changes.replace(deploy, "function currentRepository() {", "", "\n}\n\n");
  changes.replace(deploy, "/** A copy of the template that still has its", "", "\n}\n\n");
  changes.replace(deploy, "  stopOnTheTemplatesWorker(worker.name);\n", "");
  changes.replace("AGENTS.md", "- A copy of the template can't deploy", "", "\n");

  // What tries this command, and says how to use it.
  changes.delete("tools/setup/setup.test.ts");
  changes.delete("tools/setup/files/");
  changes.replace("package.json", '    "test:setup": ', "", "\n");
  changes.replace(".github/workflows/ci.yml", "  # Tries the setup command", "", "\n\n");
  changes.replace(
    ".github/workflows/ci.yml",
    "[check, e2e, setup, secrets]",
    "[check, e2e, secrets]",
  );
  changes.replace("AGENTS.md", "| `pnpm setup:project`", "", "\n");
  changes.replace("AGENTS.md", "| `pnpm test:setup`", "", "\n");
  changes.replace("AGENTS.md", "## Set up a project\n", "", "is for.\n\n");

  for (const [part, { remove }] of Object.entries(parts)) {
    if (!keep[part]) remove(changes);
  }

  changes.set(
    "template.json",
    `${JSON.stringify({ ...template, setup: { name, ...keep } }, null, 2)}\n`,
  );
  return changes;
}

async function main() {
  const flags = readFlags(process.argv.slice(2));
  const template: Template = JSON.parse(new Changes().read("template.json"));
  if (template.setup) {
    throw new SetupError(
      `The setup has already run: template.json names "${template.setup.name}".`,
    );
  }
  stopUnlessCommitted();
  const answers = await getAnswers(flags, template);
  const changes = planChanges(answers, template);

  for (const [path, content] of changes.files) {
    console.log(`${content === null ? "delete" : "change"}  ${path}`);
  }
  if (flags.dryRun) {
    console.log("\nNothing was written, because of --dry-run.");
    return;
  }
  changes.write();
  console.log(
    `\nThis is now ${answers.name}. Look at the changes with git diff, then commit them.`,
  );
}

try {
  await main();
} catch (error) {
  if (!(error instanceof SetupError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
