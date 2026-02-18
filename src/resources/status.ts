import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VmixClient } from "../vmix-client.js";

export function register(server: McpServer, client: VmixClient) {
  server.registerResource(
    "vmix-status",
    "vmix://status",
    {
      title: "vMix Status",
      description: "Current vMix instance status including active/preview inputs, recording, streaming, overlays, transitions, and audio levels",
      mimeType: "application/json",
    },
    async (uri) => {
      const state = await client.getState();
      return {
        contents: [{
          uri: uri.href,
          text: JSON.stringify(state, null, 2),
          mimeType: "application/json",
        }],
      };
    }
  );
}
