import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { VmixClient } from "../vmix-client.js";

export function register(server: McpServer, client: VmixClient) {
  server.registerTool("vmix_start_recording", {
    title: "Start Recording",
    description: "Start recording the program output",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("StartRecording");
    return { content: [{ type: "text", text: "Recording started" }] };
  });

  server.registerTool("vmix_stop_recording", {
    title: "Stop Recording",
    description: "Stop recording",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("StopRecording");
    return { content: [{ type: "text", text: "Recording stopped" }] };
  });

  server.registerTool("vmix_start_streaming", {
    title: "Start Streaming",
    description: "Start streaming. Optionally specify a stream number (0-based) for multi-stream setups.",
    inputSchema: {
      streamNumber: z.number().optional().describe("Stream number (0-based) for multi-stream"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ streamNumber }) => {
    await client.execute("StartStreaming", streamNumber !== undefined ? { Value: streamNumber } : {});
    return { content: [{ type: "text", text: streamNumber !== undefined ? `Streaming started (stream ${streamNumber})` : "Streaming started" }] };
  });

  server.registerTool("vmix_stop_streaming", {
    title: "Stop Streaming",
    description: "Stop streaming. Optionally specify a stream number.",
    inputSchema: {
      streamNumber: z.number().optional().describe("Stream number (0-based) for multi-stream"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ streamNumber }) => {
    await client.execute("StopStreaming", streamNumber !== undefined ? { Value: streamNumber } : {});
    return { content: [{ type: "text", text: streamNumber !== undefined ? `Streaming stopped (stream ${streamNumber})` : "Streaming stopped" }] };
  });

  server.registerTool("vmix_start_external", {
    title: "Start External Output",
    description: "Start the external output (e.g. NDI, SRT)",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("StartExternal");
    return { content: [{ type: "text", text: "External output started" }] };
  });

  server.registerTool("vmix_stop_external", {
    title: "Stop External Output",
    description: "Stop the external output",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("StopExternal");
    return { content: [{ type: "text", text: "External output stopped" }] };
  });

  server.registerTool("vmix_start_multicorder", {
    title: "Start MultiCorder",
    description: "Start MultiCorder recording (records individual inputs)",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("StartMultiCorder");
    return { content: [{ type: "text", text: "MultiCorder started" }] };
  });

  server.registerTool("vmix_stop_multicorder", {
    title: "Stop MultiCorder",
    description: "Stop MultiCorder recording",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("StopMultiCorder");
    return { content: [{ type: "text", text: "MultiCorder stopped" }] };
  });
}
