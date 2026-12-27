import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

function run(args, expected, body = {}, status = 200) {
  const mock = `globalThis.fetch=async url=>{
 if(url!=="https://vpslimits.com/api/v1/"+${JSON.stringify(expected)})throw Error("unexpected URL "+url);
 return Response.json(${JSON.stringify(body)},{status:${status}})}`;
  return spawnSync(
    process.execPath,
    [
      "--import",
      "data:text/javascript," + encodeURIComponent(mock),
      fileURLToPath(new URL("../bin/vpslimits.mjs", import.meta.url)),
      ...args,
    ],
    { encoding: "utf8" },
  );
}
test("search encodes values and keeps JSON clean", () => {
  const data = { providers: [], total: 0 };
  const child = run(["search", "a & b", "--topic", "snapshots", "--json"], "providers?topic=snapshots&q=a+%26+b", data);
  assert.equal(child.status, 0, child.stderr);
  assert.deepEqual(JSON.parse(child.stdout), data);
});
test("provider reports sources and dates", () => {
  const child = run(["provider", "host"], "providers/host", {
    provider: {
      name: "Host",
      slug: "host",
      product: "Cloud",
      facts: {
        snapshots: { label: "Included", status: "yes", checkedAt: "2026-12-10", sources: ["https://example.org"] },
      },
    },
    statusMeaning: "See policy",
    methodology: "https://vpslimits.com/methodology",
  });
  assert.equal(child.status, 0, child.stderr);
  assert.match(child.stdout, /2026-12-10/);
  assert.match(child.stdout, /example.org/);
});
test("comparison respects order and validates slugs", () => {
  assert.equal(run(["compare", "b", "a", "--json"], "compare?providers=b,a").status, 0);
  for (const args of [
    ["compare", "a", "a"],
    ["provider", "../topics"],
    ["topics", "--limit", "3"],
  ]) {
    const child = run(args, "");
    assert.equal(child.status, 1);
    assert.equal(child.stdout, "");
    assert.doesNotMatch(child.stderr, /unexpected URL/);
  }
});
test("errors go to stderr", () => {
  const child = run(["topics", "--json"], "topics", { detail: "Slow down" }, 429);
  assert.equal(child.status, 1);
  assert.equal(child.stdout, "");
  assert.match(child.stderr, /429 Slow down/);
});
