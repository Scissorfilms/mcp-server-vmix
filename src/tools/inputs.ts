import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { VmixClient } from "../vmix-client.js";

const InputParam = z.string().describe("Input number, name, or GUID");

export function register(server: McpServer, client: VmixClient) {
  server.registerTool("vmix_add_input", {
    title: "Add Input",
    description: "Add a new input to vMix. Value format: Type|Filename (e.g. 'Video|C:\\video.mp4', 'Image|C:\\photo.jpg')",
    inputSchema: {
      value: z.string().describe("Input type and filename: Type|Filename"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ value }) => {
    await client.execute("AddInput", { Value: value });
    return { content: [{ type: "text", text: `Added input: ${value}` }] };
  });

  server.registerTool("vmix_remove_input", {
    title: "Remove Input",
    description: "Remove an input from vMix",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("RemoveInput", { Input: input });
    return { content: [{ type: "text", text: `Removed input ${input}` }] };
  });

  server.registerTool("vmix_rename_input", {
    title: "Rename Input",
    description: "Rename an input",
    inputSchema: {
      input: InputParam,
      name: z.string().describe("New name for the input"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, name }) => {
    await client.execute("SetInputName", { Input: input, Value: name });
    return { content: [{ type: "text", text: `Renamed input ${input} to "${name}"` }] };
  });

  server.registerTool("vmix_move_input", {
    title: "Move Input",
    description: "Move an input to a new position number",
    inputSchema: {
      input: InputParam,
      position: z.number().min(1).describe("Target position number (1-based)"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, position }) => {
    await client.execute("MoveInput", { Input: input, Value: position });
    return { content: [{ type: "text", text: `Moved input ${input} to position ${position}` }] };
  });
}
