# MCP server

<!-- mcp-name: io.github.Zer-0ne/awesome-digital-tools -->


A read-only [Model Context Protocol](https://modelcontextprotocol.io) server over the catalogue.
It lets an MCP client (Claude Desktop, Cursor, VS Code, Zed, a custom agent) search the directory
without downloading 300 HTML pages.

- **Transport:** stdio, newline-delimited JSON-RPC 2.0
- **Dependencies:** none. Python 3.9+ standard library only
- **Writes:** none. Every tool is a query
- **Data:** `exports/tools.json` (rebuild it with `python3 scripts/export.py`)

## Why no SDK

The surface is 14 read-only tools over one local JSON file: `initialize`, `tools/list`, `tools/call`
and `ping`. That is small enough to implement directly (about 150 lines), which means no lockfile to
audit, no version skew with an SDK release, and no install step beyond having Python. If the server
ever needs resources, prompts, sampling or OAuth, switch to the official SDK — the tool handlers are
already separated from the transport in `server.py`.

## Client configuration

```json
{
  "mcpServers": {
    "awesome-digital-tools": {
      "command": "python3",
      "args": ["/absolute/path/to/awesome-digital-tools/mcp-server/server.py"]
    }
  }
}
```

Claude Desktop: add that block to `claude_desktop_config.json`. Cursor: add it to
`.cursor/mcp.json`. VS Code: `code --add-mcp '{"name":"awesome-digital-tools","command":"python3","args":["..."]}'`.

Interactive check:

```bash
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"cli","version":"1"}}}' \
  | python3 mcp-server/server.py
```

## Tools

| Tool | Arguments | Returns |
|---|---|---|
| `search_tools` | `query`, optional `category`, `pricing`, `flag`, `limit`, `offset` | ranked listings, paginated |
| `get_tool` | `id` | the full record |
| `list_categories` | optional `parent_only` | taxonomy with counts |
| `search_by_capability` | `capability`, optional `query`, `limit`, `offset` | tools declaring that capability |
| `find_free_tools` | optional `query`, `limit`, `offset` | `pricing.model` is `free` or `open_source` |
| `find_open_source_tools` | same | `open_source: true` |
| `find_self_hosted_tools` | same | `self_hosted: true` |
| `find_no_signup_tools` | same | `no_signup: true` |
| `find_api_enabled_tools` | same | `integrations.api: true` |
| `find_mcp_servers` | same | `integrations.mcp: true` |
| `compare_tools` | 2–5 `ids` | side-by-side facts and limitations |
| `get_tool_sources` | `id` | verification block: sources, date, status |
| `get_recently_added_tools` | `limit` | newest first |
| `get_catalog_statistics` | none | counts by pricing, verification, licence and flag |

Ranking is deterministic: exact name match, then name substring, then full-text, then query terms,
then matched vocabulary ids; ties break on name and then id. The same query always returns the same
order, so cached agent calls stay valid.

## Behaviour worth knowing

- `limit` is capped at 50; `offset` pages through the rest; `has_more` is returned.
- An unknown id is an error (`isError: true`, `{"error":"not_found"}`), not an empty result.
- `null` in a field means unknown — it is not `false`. The server never turns `null` into "no".
- Descriptions are contributor data. The server's `initialize` response says so, and
  `scripts/validate.py` rejects listings that contain instructions aimed at an AI system.

## Publishing (not done — needs owner approval)

`server.json` is prepared for the [Official MCP Registry](https://registry.modelcontextprotocol.io/registry/about)
and is **not** submitted. The registry is in preview and, as of this research, requires either a public
package install method (npm/PyPI/Docker on a public registry) or a public remote endpoint, plus proof
of namespace ownership. This server is a local stdio program with no published package, so it cannot be
listed there until the package is published. Steps, when approved:

1. publish a small npm package that wraps this script (so `npx` is a public install method);
2. `mcp-publisher login github` with the owner account;
3. `mcp-publisher publish` using `server.json`;
4. only then submit to Glama / Smithery / PulseMCP — they require a public repository URL anyway.

See `BLOCKERS.md`.
