// Tries the setup in copies of the last commit: `pnpm test:setup`. The copies are never deployed.
// oxlint-disable typescript/no-floating-promises -- node:test waits for its tests
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const template: { name: string; title: string } = JSON.parse(
  readFileSync(join(root, "template.json"), "utf8"),
);
const folder = mkdtempSync(join(tmpdir(), "setup-"));
after(() => rmSync(folder, { recursive: true, force: true }));

// A free port for the projects' browser tests, so that they never meet a server that is already running.
process.env.PORT = await new Promise<string>((resolve, reject) => {
  const server = createServer().once("error", reject);
  server.listen(0, () => {
    const address = server.address();
    server.close(() => resolve(String(typeof address === "object" ? address?.port : address)));
  });
});

function run(cwd: string, command: string, ...args: string[]) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (result.error) throw result.error;
  return { status: result.status, output: result.stdout + result.stderr };
}

function succeed(cwd: string, command: string, ...args: string[]) {
  const { status, output } = run(cwd, command, ...args);
  assert.equal(status, 0, `${command} ${args.join(" ")} failed:\n${output}`);
  return output;
}

function copy(name: string) {
  const path = join(folder, name);
  succeed(folder, "git", "clone", "--quiet", root, path);
  succeed(path, "git", "config", "user.name", "Ada Example");
  succeed(path, "git", "config", "user.email", "ada@example.com");
  return path;
}

const setup = (cwd: string, ...args: string[]) => run(cwd, "node", "tools/setup/setup.ts", ...args);
const status = (cwd: string) => succeed(cwd, "git", "status", "--porcelain");

const untouched = copy("untouched");

/** Runs the setup in a copy where it has to stop, and checks that it says why and changes nothing. */
function refuses(cwd: string, args: string[], reason: RegExp) {
  const before = status(cwd) + succeed(cwd, "git", "diff");
  const result = setup(cwd, ...args);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, reason);
  assert.equal(status(cwd) + succeed(cwd, "git", "diff"), before);
}

test("without a terminal, a missing answer is an error that names the flag", () => {
  refuses(untouched, [], /--name is missing/);
  refuses(untouched, ["--yes"], /--name is missing/);

  succeed(untouched, "git", "config", "user.name", "");
  refuses(untouched, ["--name", "my-app"], /--holder is missing/);
  succeed(untouched, "git", "config", "user.name", "Ada Example");
});

test("a name that can't be a Worker's, or an unknown option, is refused", () => {
  const names = ["My-App", "my_app", "my app", "my.app", "-my-app", "my-app-", "", "a".repeat(55)];
  for (const name of [...names, "web", template.name, `my-${template.name}`]) {
    refuses(untouched, [`--name=${name}`], /--name can't be/);
  }
  refuses(untouched, ["--name", "my-app", "--holder", "Ada\nExample"], /--holder can't be/);
  refuses(untouched, ["--name", "my-app", "--no-exmaple"], /--no-exmaple[^]*Usage/);
});

test("--dry-run lists the changes and makes none", () => {
  const { status: code, output } = setup(
    untouched,
    "--name",
    "my-app",
    "--no-example",
    "--dry-run",
  );
  assert.equal(code, 0, output);
  assert.match(output, /change {2}package\.json/);
  assert.match(output, /delete {2}apps\/web\/src\/features\/bands\//);
  assert.equal(status(untouched), "");
});

test("uncommitted changes stop it", () => {
  const path = copy("uncommitted");
  appendFileSync(join(path, "notes.txt"), "new\n");
  refuses(path, ["--name", "my-app"], /uncommitted changes/);
  rmSync(join(path, "notes.txt"));
  appendFileSync(join(path, "README.md"), "changed\n");
  refuses(path, ["--name", "my-app"], /uncommitted changes/);
});

test("a copy without git, or inside another repository, stops it", () => {
  const path = copy("no-git");
  rmSync(join(path, ".git"), { recursive: true });
  const outside = setup(path, "--name", "my-app");
  assert.equal(outside.status, 1);
  assert.match(outside.output, /isn't a git repository/);

  succeed(folder, "git", "init", "--quiet");
  const inside = setup(path, "--name", "my-app");
  rmSync(join(folder, ".git"), { recursive: true });
  assert.equal(inside.status, 1);
  assert.match(inside.output, /isn't a git repository/);
  assert.match(readFileSync(join(path, "package.json"), "utf8"), new RegExp(`"${template.name}"`));
});

test("text that isn't where it should be stops it before it writes anything", () => {
  const path = copy("changed");
  succeed(path, "git", "rm", "--quiet", "CLAUDE.md");
  succeed(path, "git", "commit", "--quiet", "--message", "Remove a file that the setup edits");
  refuses(path, ["--name", "my-app"], /CLAUDE\.md is missing/);

  appendFileSync(join(path, "apps/web/cloudflare.config.ts"), `// "${template.name}"\n`);
  succeed(path, "git", "commit", "--quiet", "--all", "--message", "Name the template twice");
  refuses(path, ["--name", "my-app"], /cloudflare\.config\.ts isn't as the setup expects/);
});

/** Searches the files that git knows, so add the changes first. */
function hasNoTraceOfTheLook(path: string) {
  const search = ["grep", "--ignore-case", "--extended-regexp"];
  const mentions = run(path, "git", ...search, "burgund|lipstick|chonburi|figtree");
  assert.equal(mentions.status, 1, `The look is still in:\n${mentions.output}`);
  // The example's covers may have code for a grain of their own, which this theme leaves off.
  const example = [":!apps/web/src/features/bands", ":!apps/web/e2e/bands.spec.ts"];
  const grain = run(path, "git", ...search, "grain", "--", ".", ...example);
  assert.equal(grain.status, 1, `The grain is still in:\n${grain.output}`);

  // Colours are grey when their second number is 0. Only the one for errors isn't.
  const colours = succeed(path, "git", "grep", "oklch([0-9]").trim().split("\n");
  const coloured = colours.filter((line) => !/--destructive:|oklch\([\d.]+ 0 0/.test(line));
  assert.deepEqual(coloured, []);
}

// The longest name there can be shows that no changed line gets too long for the formatter.
const longest = `my-app-${"x".repeat(47)}`;

const long = {
  name: longest,
  title: longest.replaceAll("-", " ").replace("my", "My"),
  holder: "Grace $& Example",
};
const short = { name: "my-app", title: "My app", holder: "Ada Example" };

for (const { name, title, holder, example, theme } of [
  { ...short, example: true, theme: true },
  { ...long, example: false, theme: true },
  { ...long, example: true, theme: false },
  { ...short, example: false, theme: false },
]) {
  const flags = [...(example ? [] : ["--no-example"]), ...(theme ? [] : ["--no-theme"])];
  test(`a project made with ${flags.join(" and ") || "neither option"} passes its checks`, () => {
    const path = copy(["project", ...flags].join(""));
    const args = holder === "Ada Example" ? flags : [...flags, "--holder", holder];
    const read = (file: string) => readFileSync(join(path, file), "utf8");
    // Through pnpm, as the documentation says.
    succeed(path, "pnpm", "install", "--frozen-lockfile", "--prefer-offline");
    succeed(path, "pnpm", "setup:project", "--name", name, ...args);

    assert.equal(JSON.parse(read("package.json")).name, name);
    assert.match(read("apps/web/cloudflare.config.ts"), new RegExp(`name: "${name}"`));
    assert.ok(read("apps/web/src/routes/__root.tsx").includes(`{ title: "${title}" }`));
    assert.ok(read("README.md").startsWith(`# ${title}\n`));
    assert.ok(read("LICENSE").includes(`Copyright (c) ${new Date().getFullYear()} ${holder}\n`));
    assert.equal(read("CLAUDE.md"), "@AGENTS.md\n");
    assert.deepEqual(JSON.parse(read("template.json")).setup, { name, example, theme });

    for (const file of ["apps/web/public/share.png", ".github/home-page.jpg"]) {
      assert.equal(existsSync(join(path, file)), false, `${file} shows the template`);
    }
    assert.equal(existsSync(join(path, "apps/web/src/features/bands")), example);
    assert.equal(existsSync(join(path, "apps/web/e2e/bands.spec.ts")), example);
    for (const file of ["README.md", "AGENTS.md", "apps/web/src/routes/index.tsx"]) {
      assert.equal(/\bbands?\b/i.test(read(file)), example, `${file} and the example`);
    }

    succeed(path, "git", "add", "--all");
    // Exits with 1 when it finds nothing. "." also finds the name with a space or nothing between its words.
    const pattern = template.name.replaceAll("-", ".?");
    const search = ["grep", "--ignore-case", "--extended-regexp", pattern];
    const mentions = run(path, "git", ...search, "--", ".", ":!template.json");
    assert.equal(mentions.status, 1, `The template's name is still in:\n${mentions.output}`);

    if (!theme) hasNoTraceOfTheLook(path);

    refuses(path, ["--name", "another-app"], /already run/);
    succeed(path, "git", "commit", "--quiet", "--message", "Set up the project");
    refuses(path, ["--name", "another-app"], /already run/);

    succeed(path, "pnpm", "install", "--frozen-lockfile", "--prefer-offline");
    succeed(path, "pnpm", "check", "--continue");
    succeed(path, "pnpm", "test:e2e");
    assert.equal(status(path), "", "the checks changed a committed file");
  });
}
