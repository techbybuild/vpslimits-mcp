#!/usr/bin/env node
import { parseArgs } from "node:util";

const help = `VPS Limits — compare VPS hardware and provider policies
Usage:
  vpslimits search [query] [--topic ID] [--status STATUS] [--limit N] [--offset N]
  vpslimits provider SLUG
  vpslimits compare SLUG SLUG [SLUG ...]    2–5 distinct providers
  vpslimits topics

Use --json with any command to get the complete API response.
Run vpslimits topics to see what yes and no mean for each policy.
Documentation: https://vpslimits.com/developers`;

function request(command, args, filters) {
  const valid = args.every((s) => /^[a-z0-9-]+$/.test(s));
  if (command !== "search" && Object.keys(filters).length) throw Error("Filters apply only to search.");
  switch (command) {
    case "topics":
      if (!args.length) return "topics";
      break;
    case "provider":
      if (valid && args.length === 1) return "providers/" + args[0];
      break;
    case "compare":
      if (valid && args.length >= 2 && args.length <= 5 && new Set(args).size === args.length)
        return "compare?providers=" + args.join(",");
      break;
    case "search": {
      const params = new URLSearchParams(filters);
      if (args.length) params.set("q", args.join(" "));
      return "providers" + (params.size ? "?" + params : "");
    }
  }
  throw Error("Invalid command or arguments. Run vpslimits --help.");
}

function printProvider(p) {
  console.log(`\n${p.name} (${p.slug}) · ${p.product}\n${p.url}`);
  const maxima = Object.entries(p.hardware ?? {})
    .filter(([, v]) => v?.label)
    .map(([k, v]) => k + " " + v.label);
  if (maxima.length) console.log("Maxima across plans: " + maxima.join(" · "));
  for (const [key, f] of Object.entries(p.facts)) {
    console.log(`  ${key}: ${f.label} [${f.status}]${f.checkedAt ? " · " + f.checkedAt : ""}`);
    if (f.summary) console.log("    " + f.summary);
    for (const source of f.sources ?? []) console.log("    " + source);
  }
}

async function main() {
  const {
    values,
    positionals: [command, ...args],
  } = parseArgs({
    allowPositionals: true,
    options: {
      json: { type: "boolean" },
      help: { type: "boolean", short: "h" },
      topic: { type: "string" },
      status: { type: "string" },
      limit: { type: "string" },
      offset: { type: "string" },
    },
  });
  const { json, help: showHelp, ...filters } = values;
  if (showHelp || !command || command === "help") return console.log(help);
  const path = request(command, args, filters);
  const response = await fetch("https://vpslimits.com/api/v1/" + path, {
    signal: AbortSignal.timeout(15000),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    const retry = response.headers.get("retry-after");
    throw Error(
      `HTTP ${response.status} ${detail?.detail ?? detail?.title ?? response.statusText}${retry ? " (Retry-After: " + retry + ")" : ""}`,
    );
  }
  const data = await response.json();
  if (json) return console.log(JSON.stringify(data, null, 2));
  if (data.topics) {
    for (const t of data.topics) console.log(`${t.id} · ${t.name}\n  Filter: ${t.filter}`);
    for (const [key, label] of Object.entries(data.statuses)) console.log(key + ": " + label);
  } else {
    if (command === "search")
      console.log(`${data.total} matches · ${data.providers.length} shown · offset ${data.offset}`);
    for (const p of data.provider ? [data.provider] : data.providers) printProvider(p);
  }
  console.log("\n" + data.statusMeaning + "\n" + data.methodology);
}
main().catch((error) => {
  console.error("VPS Limits: " + error.message);
  process.exitCode = 1;
});
