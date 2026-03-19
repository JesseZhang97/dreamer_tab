# Agentation Setup

This project uses Agentation in the `newtab` React entrypoint during development only.

## What's wired in

- `agentation` is installed as a dev dependency for the in-browser annotation toolbar.
- `agentation-mcp` is installed as a dev dependency for local MCP + HTTP sync.
- The toolbar is mounted in [`entrypoints/newtab/main.tsx`](/Users/daydreamer/Developer/dreamer_tab/entrypoints/newtab/main.tsx) with `endpoint="http://localhost:4747"`.
- The extension manifest allows local sync requests to:
  - `http://localhost:4747/*`
  - `http://127.0.0.1:4747/*`

## Local commands

Start the MCP + HTTP server:

```bash
pnpm agentation:mcp
```

Run diagnostics:

```bash
pnpm agentation:doctor
```

Run the extension dev server in another terminal:

```bash
pnpm dev
```

When both are running, open the new tab page, use the Agentation toolbar in the bottom-right corner, and annotations will sync to the local server on port `4747`.

## Agent setup

To connect Agentation to a local coding agent that supports MCP, use the recommended command from Agentation:

```bash
npx add-mcp "npx -y agentation-mcp server"
```

For Claude Code only, the package also provides:

```bash
npx agentation-mcp init
```

After MCP setup, restart the coding agent so it reloads the server config.

## Notes

- Agentation is only rendered in development via `import.meta.env.DEV`.
- The toolbar still works without the MCP server, but then it falls back to local annotations plus copy/paste workflows.
- If `pnpm` blocks native build scripts for `better-sqlite3` on a fresh machine, run the package manager's allowed-build flow before starting `agentation-mcp`.
