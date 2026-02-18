import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { VmixClient } from "../vmix-client.js";

export function register(server: McpServer, client: VmixClient) {
  server.registerTool("vmix_playlist_start", {
    title: "Start Playlist",
    description: "Start the playlist",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("StartPlayList");
    return { content: [{ type: "text", text: "Playlist started" }] };
  });

  server.registerTool("vmix_playlist_stop", {
    title: "Stop Playlist",
    description: "Stop the playlist",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("StopPlayList");
    return { content: [{ type: "text", text: "Playlist stopped" }] };
  });

  server.registerTool("vmix_playlist_next", {
    title: "Next Playlist Entry",
    description: "Skip to the next playlist entry",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("NextPlayListEntry");
    return { content: [{ type: "text", text: "Skipped to next playlist entry" }] };
  });

  server.registerTool("vmix_playlist_previous", {
    title: "Previous Playlist Entry",
    description: "Go to the previous playlist entry",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("PreviousPlayListEntry");
    return { content: [{ type: "text", text: "Went to previous playlist entry" }] };
  });

  server.registerTool("vmix_playlist_select", {
    title: "Select Playlist",
    description: "Open/select a playlist by name",
    inputSchema: {
      name: z.string().describe("Playlist name"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ name }) => {
    await client.execute("SelectPlayList", { Value: name });
    return { content: [{ type: "text", text: `Selected playlist: ${name}` }] };
  });
}
