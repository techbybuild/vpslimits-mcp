# `@vpslimits/mcp`

Zero-dependency Model Context Protocol (MCP) stdio bridge for [VPS Limits](https://vpslimits.com). Compare VPS hardware limits and check provider policies against dated sources.

- Free, read-only tools with no API key
- Node.js 22 or later for the stdio bridge
- Requests go to the live VPS Limits server

## Connect over Streamable HTTP

Remote clients can connect directly to `https://vpslimits.com/mcp`.

```sh
claude mcp add --transport http vpslimits https://vpslimits.com/mcp
```

## Connect over stdio

For a client that launches a local command, add this configuration.

```json
{
  "mcpServers": {
    "vpslimits": {
      "command": "npx",
      "args": ["-y", "@vpslimits/mcp"]
    }
  }
}
```

## Read-only tools

| Tool | Try asking |
| :--- | :--- |
| `search_providers` | Which providers explicitly allow a custom ISO? |
| `get_provider` | How long can I keep a Contabo snapshot? Show the source. |
| `list_topics` | What does a negative bandwidth finding mean? |
| `compare_providers` | Compare Contabo and Hetzner for a backup server. Which restrictions vary by region? |

Cite the provider, product, review date and source. Keep conditional and unchecked policies separate from confirmed support. Hardware maxima can come from different plans.

## Links & open data

- [Setup and API documentation](https://vpslimits.com/developers)
- [MCP server card](https://vpslimits.com/.well-known/mcp/server-card.json)
- [Terminal CLI](https://github.com/techbybuild/vpslimits-mcp/tree/main/cli)
- [Live dataset](https://vpslimits.com/data/vps-limits.json) and [methodology](https://vpslimits.com/methodology)

## License

The package code is MIT. The downloadable verdict snapshot is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit Tech by Build, link to [VPS Limits](https://vpslimits.com) and describe any changes.

Earlier CC BY releases keep their license. Tech by Build reserves rights in new audit text, evidence collections and detailed transfer analyses outside the snapshot. See the [reuse terms](https://vpslimits.com/terms).
