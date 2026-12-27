# `@vpslimits/cli`

Find VPS providers, compare hardware limits and check whether a plan allows snapshots, custom ISOs or nested virtual machines. The CLI uses the live [VPS Limits API](https://vpslimits.com/developers).

- Free and read-only, with no API key or sign-up
- Node.js 22 or later, zero runtime dependencies
- Human-readable results by default, structured JSON with `--json`, errors on stderr

## Install & Quickstart

```sh
npx -y https://github.com/techbybuild/vpslimits-mcp/releases/download/v1.0.0/vpslimits-cli-1.0.0.tgz compare contabo hetzner
```

Or install globally.

```sh
npm install -g https://github.com/techbybuild/vpslimits-mcp/releases/download/v1.0.0/vpslimits-cli-1.0.0.tgz
vpslimits --help
```

## Commands

| Command | What it returns |
| :--- | :--- |
| `vpslimits topics` | Topic IDs, the question each filter answers and status codes |
| `vpslimits search [query]` | Providers matching a name, slug or product |
| `vpslimits provider SLUG` | One provider’s policies, source links, dates and hardware maxima |
| `vpslimits compare SLUG SLUG ...` | Two to five distinct providers in the order you specify |

Search supports `--topic`, `--status`, `--limit` (1–50, default 20) and `--offset` (default 0). Without a topic, the status can match any policy. Use `--json` with any command to retain every response field.

## Examples

```sh
# Check the meaning of the bandwidth filter
vpslimits topics

# Find providers that explicitly support custom ISOs
vpslimits search --topic custom-iso --status yes --limit 5

# Inspect the evidence for one provider
vpslimits provider contabo --json | jq '.provider.facts.snapshots'

# Compare the plans behind the largest RAM figures
vpslimits compare contabo hetzner --json | jq '.providers[] | [.name, .hardware.ram.label, .hardware.ram.planName]'
```

Hardware maxima may come from different plans. Check the product, region and date before you order. For network transfer, a negative answer to the slowdown question can still mean extra charges.

## Links & open data

- [API documentation and sandbox](https://vpslimits.com/developers)
- [OpenAPI specification](https://vpslimits.com/openapi.json)
- [MCP server](https://github.com/techbybuild/vpslimits-mcp/tree/main/mcp)
- [Live dataset](https://vpslimits.com/data/vps-limits.json) and [methodology](https://vpslimits.com/methodology)

## License

The package code is MIT. The VPS Limits dataset is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit Tech by Build, link to [VPS Limits](https://vpslimits.com) and describe any changes.
