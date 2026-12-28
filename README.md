# VPS Limits MCP Server & Public API

Can you boot a custom ISO, run nested virtual machines or restore yesterday’s files? [VPS Limits](https://vpslimits.com) compares VPS provider policies and hardware limits through a **free, read-only MCP server, command-line tool and JSON REST API**. No account or API key is required.

- [Provider directory](https://vpslimits.com/providers) and [plan finder](https://vpslimits.com/plans)
- [Developer documentation and sandbox](https://vpslimits.com/developers) and [OpenAPI specification](https://vpslimits.com/openapi.json)
- **Remote MCP server** (Streamable HTTP) `https://vpslimits.com/mcp`
- [MCP server card](https://vpslimits.com/.well-known/mcp/server-card.json) and [LLM guide](https://vpslimits.com/llms.txt)
- [Live JSON](https://vpslimits.com/data/vps-limits.json) · [JSON snapshot](data/vps-limits.json) · [Methodology](https://vpslimits.com/methodology)

Built and maintained by [Tech by Build](https://techbybuild.com) in the Netherlands. Sister projects include [What Can I Host](https://github.com/techbybuild/whatcanihost-mcp) and [VPS Scouter](https://vpsscouter.com).

---

## Install the VPS Limits CLI

The [CLI](https://www.npmjs.com/package/@vpslimits/cli) and [MCP bridge](https://www.npmjs.com/package/@vpslimits/mcp) are available on npm. You can also install the archives from the [GitHub release](https://github.com/techbybuild/vpslimits-mcp/releases/tag/v1.0.0).

Run the [CLI](cli/README.md) with Node.js 22 or later. Both packages have zero runtime dependencies.

```sh
npx -y @vpslimits/cli compare contabo hetzner
npm install -g @vpslimits/cli
vpslimits topics
vpslimits search --topic custom-iso --status yes
vpslimits provider contabo --json | jq '.provider.facts.snapshots'
```

From a clone of this repository, run `node cli/bin/vpslimits.mjs topics` without installing anything.

---

## Connect the Remote MCP Server

### Streamable HTTP

```sh
claude mcp add --transport http vpslimits https://vpslimits.com/mcp
```

### Local stdio via npm

For clients that launch a process, use the [stdio bridge](mcp/README.md). It forwards requests to the same live server.

```json
{
  "mcpServers": {
    "vpslimits": { "command": "npx", "args": ["-y", "@vpslimits/mcp"] }
  }
}
```

From a clone, launch `node mcp/bin/vpslimits-mcp.mjs` instead.

## Available MCP Tools

| Tool | Example arguments |
| :--- | :--- |
| `list_topics` | `{}` |
| `search_providers` | `{"topic":"snapshots","status":"yes","limit":5}` |
| `get_provider` | `{"slug":"contabo"}` |
| `compare_providers` | `{"providers":["contabo","hetzner"]}` |

## Public JSON REST API (`/api/v1/*`)

```sh
curl -fsS https://vpslimits.com/api/v1/topics
curl -fsS 'https://vpslimits.com/api/v1/providers?topic=custom-iso&status=yes&limit=5'
curl -fsS https://vpslimits.com/api/v1/providers/contabo
curl -fsS 'https://vpslimits.com/api/v1/compare?providers=contabo,hetzner'
```

Search by name, slug or product with `q`. Page through results with `limit` (default 20, maximum 50) and `offset` (default 0). Compare two to five distinct providers at a time. Each interface allows 60 requests per minute per client. On HTTP 429, wait for the interval in `Retry-After`.

## Open Dataset — VPS Limits

The [snapshot](data/vps-limits.json) includes hardware maxima, policy verdicts, review dates and links to individual findings. Use the provider endpoint for the analysis and sources. Run `node refresh-data.mjs` to replace it with a fresh export. See [policy changes](https://vpslimits.com/changes) and the [RSS feed](https://vpslimits.com/changes/feed.xml).

## Usage Guidelines for AI Assistants

- Cite the specific product and region, source link and check date.
- Read each topic’s predicate. A provider with no documented slowdown can still charge overage fees.
- Distinguish unchecked policies from exclusions. Mention conditions and expired reviews.
- Check one actual plan against all requirements. The highest RAM and CPU figures may come from different offers.

## License

Code is [MIT](LICENSE). The verdict snapshot is [CC BY 4.0](data/LICENSE.md). Credit Tech by Build and link to [VPS Limits](https://vpslimits.com).

Earlier CC BY releases keep their license. Tech by Build reserves rights in new audit text, evidence collections and detailed transfer analyses outside the snapshot. See the [reuse terms](https://vpslimits.com/terms).
