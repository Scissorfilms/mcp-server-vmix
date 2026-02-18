import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { VmixClient } from "../vmix-client.js";

export function register(server: McpServer, client: VmixClient) {
  server.registerTool("vmix_script_start", {
    title: "Start Script",
    description: "Start a named vMix script",
    inputSchema: {
      name: z.string().describe("Script name"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ name }) => {
    await client.execute("ScriptStart", { Value: name });
    return { content: [{ type: "text", text: `Script "${name}" started` }] };
  });

  server.registerTool("vmix_script_stop", {
    title: "Stop Script",
    description: "Stop a named vMix script",
    inputSchema: {
      name: z.string().describe("Script name"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ name }) => {
    await client.execute("ScriptStop", { Value: name });
    return { content: [{ type: "text", text: `Script "${name}" stopped` }] };
  });

  server.registerTool("vmix_script_stop_all", {
    title: "Stop All Scripts",
    description: "Stop all running vMix scripts",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("ScriptStopAll");
    return { content: [{ type: "text", text: "All scripts stopped" }] };
  });

  server.registerTool("vmix_script_dynamic", {
    title: "Execute Dynamic Script",
    description: "Execute inline vMix script code (VB.NET). Use with caution.",
    inputSchema: {
      code: z.string().describe("VB.NET script code to execute"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  }, async ({ code }) => {
    await client.execute("ScriptStartDynamic", { Value: code });
    return { content: [{ type: "text", text: "Dynamic script executed" }] };
  });
}
