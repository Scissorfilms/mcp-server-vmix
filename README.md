# mcp-server-vmix

An MCP server for controlling **vMix** live video production software from any MCP client (Claude Code, the Claude API, custom agents, etc.).

Wraps the [vMix HTTP API](https://www.vmix.com/help28/DeveloperAPI.html) with typed MCP tool schemas — gives an LLM ergonomic access to ~70 vMix functions covering switching, overlays, recording, audio, playback, titles, replay, playlist, scripting, and live state inspection.

## Quick start

```bash
git clone https://github.com/Scissorfilms/mcp-server-vmix.git
cd mcp-server-vmix
npm install     # auto-runs `npm run build` via the prepare script
```

### Register with Claude Code

```bash
claude mcp add vmix -s user \
  -e VMIX_HOST=127.0.0.1 -e VMIX_PORT=8088 \
  -- node "$PWD/dist/index.js"
```

Then restart Claude Code. Tools `vmix_cut`, `vmix_fade`, `vmix_set_text`, etc. will be available.

### Use programmatically (stdio MCP)

```bash
VMIX_HOST=10.0.0.50 VMIX_PORT=8088 node dist/index.js
```

The server speaks MCP over stdio.

## Environment variables

| Var | Default | Purpose |
|---|---|---|
| `VMIX_HOST` | `127.0.0.1` | IP or hostname of the vMix machine |
| `VMIX_PORT` | `8088` | vMix Web API port (configured in vMix Settings → Web Controller) |

## Tool surface

11 modules covering the most-used parts of the vMix HTTP API. Each tool is zod-typed with MCP annotations (`readOnlyHint`, `destructiveHint`).

| Module | Representative tools |
|---|---|
| **switching** | `vmix_cut`, `vmix_fade`, `vmix_transition`, `vmix_set_preview`, `vmix_set_program`, `vmix_fade_to_black`, `vmix_set_fader`, `vmix_quick_play` |
| **overlays** | overlay 1-4 on/off/in/out |
| **recording** | start/stop/pause record |
| **audio** | per-input volume, mute, gain, bus routing |
| **playback** | play/pause/restart/loop on media inputs |
| **titles** | `SetText` for scoreboards + lower-thirds |
| **replay** | instant-replay control |
| **playlist** | playlist management |
| **inputs** | add/remove/properties |
| **scripting** | pass-through to vMix's scripting language |
| **general** | catch-all helpers |

## Resources

| Resource | Description |
|---|---|
| `status` | Live vMix state (recording, streaming, preview/program, FTB, master audio) parsed from the XML API |
| `inputs` | Full list of inputs with type, title, state, volume, text fields |

## Architecture

```
+--------------+        stdio MCP        +-------------+      HTTP       +------+
| Claude Code  | <---------------------> | this server | -------------> | vMix |
| (or any MCP  |                         |  (Node 18+) |  :8088/api/    |      |
|  client)     |                         +-------------+                +------+
+--------------+
```

- HTTP commands fire-and-return: low latency, no persistent connection
- XML state via `GET /api/` (no params), parsed with `fast-xml-parser` into typed interfaces
- Optional future addition: TCP API on port 8099 for `SUBSCRIBE TALLY` / `ACTS` push events. Not yet wired.

## Setup in vMix

1. **Settings → Web Controller** → enable; default port 8088
2. (Optional) **Settings → Web Controller → Basic Authentication** — currently unsupported by this MCP server; leave off OR fork to add HTTP Basic Auth to `VmixClient.execute()`

## Development

```bash
npm run watch   # tsc in watch mode
npm run build   # one-shot compile to dist/
```

## Use cases

- **Live show automation** — drive a vMix program output from an external event source (e.g. a Node.js leaderboard server that triggers `vmix_set_text` on score changes, `vmix_fade` on round transitions)
- **AI-assisted operator** — let an LLM operator handle switching mid-show via natural language (`"cut to camera 2 then bring up the scoreboard overlay"`)
- **State inspection from chat** — query vMix without leaving the terminal: `"what input is on program right now?"`

## Project context

Built for the [AceCombat Live Event](https://github.com/Scissorfilms/AceCombat_LiveEvent) — a 4-station Ace Combat tournament show needing automation glue between a Node.js leaderboard and vMix for stream/program output.

## License

MIT. See [LICENSE](LICENSE).
