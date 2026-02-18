import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { VmixClient } from "../vmix-client.js";

const InputParam = z.string().describe("Input number, name, or GUID");

export function register(server: McpServer, client: VmixClient) {
  server.registerTool("vmix_set_text", {
    title: "Set Title Text",
    description: "Set a text field on a title/XAML/GT input. Use selectedName for named fields (e.g. 'Headline.Text') or selectedIndex for index-based fields.",
    inputSchema: {
      input: InputParam,
      value: z.string().describe("The text to set"),
      selectedName: z.string().optional().describe("Name of the text field (e.g. 'Headline.Text')"),
      selectedIndex: z.number().optional().describe("Index of the text field (0-based)"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, value, selectedName, selectedIndex }) => {
    await client.execute("SetText", {
      Input: input,
      Value: value,
      SelectedName: selectedName,
      SelectedIndex: selectedIndex,
    });
    return { content: [{ type: "text", text: `Set text on input ${input}: "${value}"` }] };
  });

  server.registerTool("vmix_set_image", {
    title: "Set Title Image",
    description: "Set an image on a title input by field name. Pass empty value to clear.",
    inputSchema: {
      input: InputParam,
      selectedName: z.string().describe("Name of the image field"),
      value: z.string().describe("File path of the image, or empty string to clear"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, selectedName, value }) => {
    await client.execute("SetImage", { Input: input, SelectedName: selectedName, Value: value });
    return { content: [{ type: "text", text: `Set image on input ${input} field ${selectedName}` }] };
  });

  server.registerTool("vmix_set_color", {
    title: "Set Title Color",
    description: "Set a color on a title input by field name. Color format: #AARRGGBB",
    inputSchema: {
      input: InputParam,
      selectedName: z.string().describe("Name of the color field"),
      value: z.string().describe("Color in #AARRGGBB format"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, selectedName, value }) => {
    await client.execute("SetColor", { Input: input, SelectedName: selectedName, Value: value });
    return { content: [{ type: "text", text: `Set color on input ${input} field ${selectedName} to ${value}` }] };
  });

  server.registerTool("vmix_set_countdown", {
    title: "Set Countdown",
    description: "Set the countdown duration on a title input (format: hh:mm:ss)",
    inputSchema: {
      input: InputParam,
      value: z.string().describe("Countdown duration in hh:mm:ss format"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, value }) => {
    await client.execute("SetCountdown", { Input: input, Value: value });
    return { content: [{ type: "text", text: `Countdown set to ${value} on input ${input}` }] };
  });

  server.registerTool("vmix_start_countdown", {
    title: "Start Countdown",
    description: "Start the countdown timer on a title input",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("StartCountdown", { Input: input });
    return { content: [{ type: "text", text: `Countdown started on input ${input}` }] };
  });

  server.registerTool("vmix_stop_countdown", {
    title: "Stop Countdown",
    description: "Stop and reset the countdown timer on a title input",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("StopCountdown", { Input: input });
    return { content: [{ type: "text", text: `Countdown stopped on input ${input}` }] };
  });
}
