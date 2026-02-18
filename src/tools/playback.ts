import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { VmixClient } from "../vmix-client.js";

const InputParam = z.string().describe("Input number, name, or GUID");

export function register(server: McpServer, client: VmixClient) {
  server.registerTool("vmix_play", {
    title: "Play",
    description: "Play an input",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("Play", { Input: input });
    return { content: [{ type: "text", text: `Playing input ${input}` }] };
  });

  server.registerTool("vmix_pause", {
    title: "Pause",
    description: "Pause an input",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("Pause", { Input: input });
    return { content: [{ type: "text", text: `Paused input ${input}` }] };
  });

  server.registerTool("vmix_restart", {
    title: "Restart",
    description: "Restart an input from the beginning",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("Restart", { Input: input });
    return { content: [{ type: "text", text: `Restarted input ${input}` }] };
  });

  server.registerTool("vmix_set_position", {
    title: "Set Position",
    description: "Seek to a position in milliseconds",
    inputSchema: {
      input: InputParam,
      position: z.number().min(0).describe("Position in milliseconds"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, position }) => {
    await client.execute("SetPosition", { Input: input, Value: position });
    return { content: [{ type: "text", text: `Input ${input} position set to ${position}ms` }] };
  });

  server.registerTool("vmix_set_rate", {
    title: "Set Playback Rate",
    description: "Set playback speed (0.1 to 4.0, where 1.0 is normal speed)",
    inputSchema: {
      input: InputParam,
      rate: z.number().min(0.1).max(4).describe("Playback rate (1.0 = normal)"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, rate }) => {
    await client.execute("SetRate", { Input: input, Value: rate });
    return { content: [{ type: "text", text: `Input ${input} playback rate set to ${rate}x` }] };
  });

  server.registerTool("vmix_loop", {
    title: "Toggle Loop",
    description: "Toggle loop mode for an input",
    inputSchema: {
      input: InputParam,
      enabled: z.boolean().optional().describe("True to enable, false to disable, omit to toggle"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, enabled }) => {
    const fn = enabled === true ? "LoopOn" : enabled === false ? "LoopOff" : "Loop";
    await client.execute(fn, { Input: input });
    return { content: [{ type: "text", text: `Input ${input} loop ${enabled === true ? "enabled" : enabled === false ? "disabled" : "toggled"}` }] };
  });
}
