import { rename, writeFile } from "node:fs/promises";

const response = await fetch("https://vpslimits.com/data/vps-limits.json", { signal: AbortSignal.timeout(30000) });
if (!response.ok) throw new Error(`Dataset request failed with HTTP ${response.status}`);
const data = await response.json();
if (
  !data.providers?.length ||
  !data.topics?.length ||
  data.policySource?.bundled ||
  data.providers.some((p) => !p.slug || !p.facts || !p.hardware)
)
  throw new Error("Missing or fallback data");
const file = new URL("./data/vps-limits.json", import.meta.url);
const temp = new URL(file.href + ".tmp");
await writeFile(temp, JSON.stringify(data, null, 2) + "\n");
await rename(temp, file);
console.log(`Saved ${data.providers.length} providers and ${data.topics.length} policy topics.`);
