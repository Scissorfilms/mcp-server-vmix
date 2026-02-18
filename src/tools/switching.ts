import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { VmixClient } from "../vmix-client.js";

const InputParam = z.string().describe("Input number, name, or GUID");

export function register(server: McpServer, client: VmixClient) {
  server.registerTool("vmix_cut", {
    title: "Cut",
    description: "Instant cut transition to an input",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("Cut", { Input: input });
    return { content: [{ type: "text", text: `Cut to input ${input}` }] };
  });

  server.registerTool("vmix_fade", {
    title: "Fade",
    description: "Fade transition to an input over a duration",
    inputSchema: {
      input: InputParam,
      duration: z.number().optional().default(1000).describe("Duration in milliseconds"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, duration }) => {
    await client.execute("Fade", { Input: input, Duration: duration });
    return { content: [{ type: "text", text: `Fading to input ${input} over ${duration}ms` }] };
  });

  server.registerTool("vmix_transition", {
    title: "Transition",
    description: "Perform any transition effect to an input. Effects: Cut, Fade, Zoom, Wipe, Slide, Fly, CrossZoom, FlyRotate, Cube, CubeZoom, Merge, VerticalWipe, VerticalSlide, Stinger1-4",
    inputSchema: {
      effect: z.string().describe("Transition effect name (e.g. Fade, Zoom, Wipe, Slide, Cube)"),
      input: InputParam,
      duration: z.number().optional().default(1000).describe("Duration in milliseconds"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ effect, input, duration }) => {
    await client.execute(effect, { Input: input, Duration: duration });
    return { content: [{ type: "text", text: `${effect} transition to input ${input} over ${duration}ms` }] };
  });

  server.registerTool("vmix_set_preview", {
    title: "Set Preview",
    description: "Send an input to the preview output",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("PreviewInput", { Input: input });
    return { content: [{ type: "text", text: `Preview set to input ${input}` }] };
  });

  server.registerTool("vmix_set_program", {
    title: "Set Program",
    description: "Send an input directly to the program (active) output",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("ActiveInput", { Input: input });
    return { content: [{ type: "text", text: `Program set to input ${input}` }] };
  });

  server.registerTool("vmix_fade_to_black", {
    title: "Fade to Black",
    description: "Toggle fade to black on the program output",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("FadeToBlack");
    return { content: [{ type: "text", text: "Toggled fade to black" }] };
  });

  server.registerTool("vmix_set_fader", {
    title: "Set T-Bar Fader",
    description: "Set the T-Bar fader position (0 = preview side, 255 = program side / cuts to preview)",
    inputSchema: {
      value: z.number().min(0).max(255).describe("Fader position 0-255"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ value }) => {
    await client.execute("SetFader", { Value: value });
    return { content: [{ type: "text", text: `T-Bar set to ${value}` }] };
  });

  server.registerTool("vmix_quick_play", {
    title: "Quick Play",
    description: "Quick play an input to program output",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("QuickPlay", { Input: input });
    return { content: [{ type: "text", text: `Quick play input ${input}` }] };
  });
}
