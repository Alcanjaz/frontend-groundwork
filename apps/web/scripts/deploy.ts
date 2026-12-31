// Deploys the site and checks that the page answers. AGENTS.md lists the commands that run this.
//
//   node scripts/deploy.ts production
//   node scripts/deploy.ts preview <name>
//   node scripts/deploy.ts delete-preview <name>
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { stripVTControlCharacters } from "node:util";

import config from "../cloudflare.config.ts";

const template = { worker: "frontend-groundwork", repository: "Alcanjaz/frontend-groundwork" };

/** Longer than the previous version was seen answering after a deploy, which was about a minute. */
const previousVersionSeconds = 90;

/** A new custom domain takes a few seconds to appear in DNS. */
const newDomainSeconds = 30;

class DeployError extends Error {}

function currentRepository() {
  if (process.env.GITHUB_REPOSITORY) return process.env.GITHUB_REPOSITORY;
  const remote = spawnSync("git", ["remote", "get-url", "origin"], { encoding: "utf8" }).stdout;
  return /github\.com[:/](.+?)(?:\.git)?\/?\s*$/.exec(remote ?? "")?.[1];
}

/** A copy of the template that still has its Worker name would replace the template's own site. */
function stopOnTheTemplatesWorker(worker: string) {
  if (worker !== template.worker) return;
  if (currentRepository()?.toLowerCase() === template.repository.toLowerCase()) return;
  throw new DeployError(
    `The Worker is still named "${template.worker}", the name of the template's own site. ` +
      "Give this project its own name first: pnpm setup:project --name <your-app>",
  );
}

/** Runs cf, showing its output while it runs. Throws when it fails, unless `allow` accepts it. */
async function cf(args: string[], allow?: (output: string) => boolean) {
  const child = spawn("cf", args, { stdio: ["inherit", "pipe", "pipe"] });
  let stdout = "";
  let stderr = "";
  child.stdout.setEncoding("utf8").on("data", (text: string) => {
    stdout += text;
    process.stdout.write(text);
  });
  child.stderr.setEncoding("utf8").on("data", (text: string) => {
    stderr += text;
    process.stderr.write(text);
  });
  const code = await new Promise<number | null>((resolve, reject) => {
    child.on("error", reject).on("close", resolve);
  });
  if (code !== 0 && !allow?.(stdout + stderr)) {
    throw new DeployError(`cf ${args.slice(0, 2).join(" ")} failed.`);
  }
  return { stdout, stderr };
}

/** A new address can take a few seconds to work everywhere, so this tries for about a minute. */
async function requestPage(url: string) {
  let problem = "";
  for (let attempt = 1; attempt <= 12; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (response.ok) return;
      problem = `status ${response.status}`;
    } catch (error) {
      problem = String(error);
    }
    await sleep(5000);
  }
  throw new DeployError(`Deployed, but ${url} doesn't answer: ${problem}`);
}

/** The addresses that only ever answer with this version. */
async function versionAddresses(worker: string, version: string) {
  const { stdout } = await cf(["workers", "versions", "get", version, "--worker", worker]);
  const { urls = [] }: { urls?: string[] } = JSON.parse(stdout);
  return urls;
}

async function deployProduction(worker: string) {
  const deploy = await cf(["deploy"]);
  const output = stripVTControlCharacters(deploy.stderr);
  // cf has no JSON result for this command. It lists the addresses below "Deployed <name> triggers",
  // and leaves out https:// for custom domains.
  const host = /Deployed .+ triggers.*\n\W*(?:https:\/\/)?([\w-]+(?:\.[\w-]+)+)/.exec(output)?.[1];
  if (!host) throw new DeployError("Deployed, but cf printed no address to check.");
  const version = /Current Version ID:\s*([\da-f-]{36})/.exec(output)?.[1];
  if (!version) throw new DeployError("Deployed, but cf printed no version ID to check.");

  // For up to about a minute, the site can still answer with the previous version. The new version's
  // own address can't.
  const [address] = await versionAddresses(worker, version);
  if (address) {
    await requestPage(address);
    // Asking for a new domain too early makes DNS servers remember for up to 30 minutes that it
    // doesn't exist, and then trying again doesn't help.
    if (!host.endsWith(".workers.dev")) await sleep(newDomainSeconds * 1000);
  } else {
    // Cloudflare turns these addresses off by default for a Worker with a custom domain.
    console.log(
      `The new version has no address of its own. Waiting ${previousVersionSeconds} seconds, ` +
        "until the site has stopped answering with the previous version.",
    );
    await sleep(previousVersionSeconds * 1000);
  }
  await requestPage(`https://${host}`);
  return `https://${host}`;
}

async function deployPreview(name: string) {
  const { stdout } = await cf(["previews", "deploy", "--preview-name", name]);
  const result: { preview_urls?: string[]; deployment_urls?: string[] } = JSON.parse(stdout);
  const url = result.preview_urls?.[0];
  if (!url) throw new DeployError("Deployed, but cf returned no address for the preview.");
  // The preview keeps its address between deploys, so it could still be answering with the last one.
  // This deployment's own address can't.
  if (result.deployment_urls?.[0]) await requestPage(result.deployment_urls[0]);
  await requestPage(url);
  return url;
}

async function main([command, name]: string[]) {
  const { worker } = config;
  stopOnTheTemplatesWorker(worker.name);

  if (command === "delete-preview" && name) {
    // A PR has no preview when its deploy failed, or when it was opened without the secrets.
    await cf(["previews", "delete", name, "--worker", worker.name, "--force"], (output) =>
      output.includes("Preview not found"),
    );
    return;
  }

  let url: string;
  if (command === "production") url = await deployProduction(worker.name);
  else if (command === "preview" && name) url = await deployPreview(name);
  else
    throw new DeployError("Usage: deploy.ts production | preview <name> | delete-preview <name>");

  console.log(`The page answers at ${url}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `url=${url}\n`);
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof DeployError)) throw error;
  // GitHub shows lines that start with ::error:: on the run's page.
  console.error(`${process.env.GITHUB_ACTIONS ? "::error::" : ""}${error.message}`);
  process.exitCode = 1;
}
