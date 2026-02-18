import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { VmixClient } from "../vmix-client.js";

const ChannelParam = z.number().min(1).max(4).describe("Overlay channel (1-4)");
const InputParam = z.string().describe("Input number, name, or GUID");

export function register(server: McpServer, client: VmixClient) {
  server.registerTool("vmix_overlay_on", {
    title: "Overlay On",
    description: "Transition an overlay input in on a channel (1-4)",
    inputSchema: { channel: ChannelParam, input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ channel, input }) => {
    await client.execute(`OverlayInput${channel}In`, { Input: input });
    return { content: [{ type: "text", text: `Overlay ${channel} on with input ${input}` }] };
  });

  server.registerTool("vmix_overlay_off", {
    title: "Overlay Off",
    description: "Transition an overlay channel out",
    inputSchema: { channel: ChannelParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ channel }) => {
    await client.execute(`OverlayInput${channel}Out`);
    return { content: [{ type: "text", text: `Overlay ${channel} off` }] };
  });

  server.registerTool("vmix_overlay_toggle", {
    title: "Overlay Toggle",
    description: "Toggle an overlay on/off on a channel (1-4)",
    inputSchema: { channel: ChannelParam, input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ channel, input }) => {
    await client.execute(`OverlayInput${channel}`, { Input: input });
    return { content: [{ type: "text", text: `Toggled overlay ${channel} with input ${input}` }] };
  });

  server.registerTool("vmix_overlay_all_off", {
    title: "All Overlays Off",
    description: "Turn off all overlay channels immediately",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("OverlayInputAllOff");
    return { content: [{ type: "text", text: "All overlays turned off" }] };
  });
}
