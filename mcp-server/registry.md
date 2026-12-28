# MCP publication readiness — prepared, NOT submitted

State: repository **public** since 2026-12-28 · package **not published** · registry **not submitted**
· nothing here is authorised until the owner explicitly approves package/registry publication.

Requirements re-checked against the official docs on **2026-12-28**:
- <https://modelcontextprotocol.io/registry/quickstart>
- <https://modelcontextprotocol.io/registry/package-types>
- <https://github.com/modelcontextprotocol/registry/blob/main/docs/reference/server-json/official-registry-requirements.md>

## Official MCP Registry (preview)

- URL: <https://registry.modelcontextprotocol.io> · name: `io.github.Zer-0ne/awesome-digital-tools`
- Hosts **metadata only**; each version needs at least one `packages[]` entry, one `remotes[]`
  entry, or an HTTPS `websiteUrl`. `description` is limited to 100 characters.
- GitHub namespace ownership is proven by `mcp-publisher login github` (device flow).
- **PyPI package ownership** is proven by a literal `mcp-name: io.github.Zer-0ne/awesome-digital-tools`
  string in the package README (it becomes the PyPI description). That line is already in
  `mcp-server/README.md` as an HTML comment, so the published package will carry it.
- Supported package registries: npm, PyPI (`registryType: "pypi"`), NuGet, Cargo, OCI, MCPB.
  This server is stdlib-only Python, so **PyPI** is the natural route.

### What is ready

| Item | State |
|---|---|
| `mcp-server/server.json` | **validates** against schema `2025-12-11` (0 errors); 73-char description; `websiteUrl` set; `packages: []`, `remotes: []` on purpose |
| `mcp-server/pyproject.toml` | Ready: `awesome-digital-tools-mcp` 1.0.0, no dependencies, MIT, entry point `awesome-digital-tools-mcp = server:main` |
| `mcp-server/README.md` | Install + config + tool list; contains the `mcp-name:` ownership line |
| `mcp-server/glama.json` | `maintainers: ["Zer-0ne"]` for claiming the Glama listing |
| Public repository | **Yes** — https://github.com/Zer-0ne/awesome-digital-tools |
| PyPI package | **No** — needs a PyPI account/API token + owner approval |

### Exact commands once the owner approves (needs a PyPI token)

1. In `mcp-server/server.json`, replace `"packages": []` with:

```json
"packages": [{
  "registryType": "pypi",
  "identifier": "awesome-digital-tools-mcp",
  "version": "1.0.0",
  "transport": { "type": "stdio" },
  "runtimeHint": "uvx"
}]
```

2. Publish the package (from `mcp-server/`): `python -m build && twine upload dist/*` (token in
   `~/.pypirc` or `TWINE_PASSWORD`; never in the repo). PEP 639 note: the current `license = {text}`
   form is accepted by setuptools; if a newer setuptools warns, switch to `license = "MIT"` +
   `license-files = ["LICENSE"]`.
3. `mcp-publisher login github` (device flow as `Zer-0ne`) → `mcp-publisher validate` →
   `mcp-publisher publish`.

**Manual-setup alternative (no package):** omit `packages`/`remotes` and rely on `websiteUrl`
(already set) — the registry allows this for servers that need manual setup. Lower discoverability
for clients that auto-install, so the PyPI package is recommended.

## Glama

- <https://glama.ai/mcp/servers> — indexes public GitHub repositories; scores licence, quality and
  maintenance.
- Repository is now public, so the repo can be indexed. **Claiming** the listing needs a Glama
  account logged in through GitHub (owner action; not done here).
- `mcp-server/glama.json` identifies the maintainer for the claim. Reference API:
  <https://glama.ai/mcp/reference>.

## Other legitimate MCP directories (all require owner action / external submission)

| Directory | Requirement | Prepared |
|---|---|---|
| Smithery (<https://smithery.ai>) | Public repo or hosted URL; builds an image from the repo | README + stdio server ready |
| PulseMCP (<https://pulsemcp.com>) | Mirrors the official registry + manual submissions | after the registry entry exists |
| mcp.so / MCP directories that mirror the registry | Feed from `registry.modelcontextprotocol.io` | automatic once published |
| punkpeye/awesome-mcp-servers | PR adding one line | draft in `docs/community/awesome-list-submission.md`; do not send without approval |

## What is deliberately not done

- No PyPI/npm publish, no `mcp-publisher publish`, no Glama claim, no PR to any awesome list.
- `packages` and `remotes` stay empty until a real package exists — an empty entry would be rejected
  and a fake remote would be dishonest.
