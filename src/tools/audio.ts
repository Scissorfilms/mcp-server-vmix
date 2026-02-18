import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { VmixClient } from "../vmix-client.js";

const InputParam = z.string().describe("Input number, name, or GUID");

export function register(server: McpServer, client: VmixClient) {
  server.registerTool("vmix_set_volume", {
    title: "Set Volume",
    description: "Set the volume of an input (0-100)",
    inputSchema: {
      input: InputParam,
      volume: z.number().min(0).max(100).describe("Volume level 0-100"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, volume }) => {
    await client.execute("SetVolume", { Input: input, Value: volume });
    return { content: [{ type: "text", text: `Volume of input ${input} set to ${volume}` }] };
  });

  server.registerTool("vmix_mute", {
    title: "Mute",
    description: "Mute an input's audio",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("AudioOff", { Input: input });
    return { content: [{ type: "text", text: `Input ${input} muted` }] };
  });

  server.registerTool("vmix_unmute", {
    title: "Unmute",
    description: "Unmute an input's audio",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("AudioOn", { Input: input });
    return { content: [{ type: "text", text: `Input ${input} unmuted` }] };
  });

  server.registerTool("vmix_set_master_volume", {
    title: "Set Master Volume",
    description: "Set the master output volume (0-100)",
    inputSchema: {
      volume: z.number().min(0).max(100).describe("Master volume 0-100"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ volume }) => {
    await client.execute("SetMasterVolume", { Value: volume });
    return { content: [{ type: "text", text: `Master volume set to ${volume}` }] };
  });

  server.registerTool("vmix_set_bus_volume", {
    title: "Set Bus Volume",
    description: "Set the volume of an audio bus (A-G)",
    inputSchema: {
      bus: z.enum(["A", "B", "C", "D", "E", "F", "G"]).describe("Audio bus letter"),
      volume: z.number().min(0).max(100).describe("Bus volume 0-100"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ bus, volume }) => {
    await client.execute(`SetBus${bus}Volume`, { Value: volume });
    return { content: [{ type: "text", text: `Bus ${bus} volume set to ${volume}` }] };
  });

  server.registerTool("vmix_audio_bus", {
    title: "Route to Audio Bus",
    description: "Toggle routing of an input to an audio bus (M=Master, A-G)",
    inputSchema: {
      input: InputParam,
      bus: z.enum(["M", "A", "B", "C", "D", "E", "F", "G"]).describe("Audio bus"),
      enabled: z.boolean().optional().describe("True to enable, false to disable, omit to toggle"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, bus, enabled }) => {
    const fn = enabled === true ? "AudioBusOn" : enabled === false ? "AudioBusOff" : "AudioBus";
    await client.execute(fn, { Input: input, Value: bus });
    return { content: [{ type: "text", text: `Input ${input} audio bus ${bus} ${enabled === true ? "enabled" : enabled === false ? "disabled" : "toggled"}` }] };
  });

  server.registerTool("vmix_solo", {
    title: "Solo",
    description: "Toggle solo mode for an input",
    inputSchema: {
      input: InputParam,
      enabled: z.boolean().optional().describe("True to enable, false to disable, omit to toggle"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, enabled }) => {
    const fn = enabled === true ? "SoloOn" : enabled === false ? "SoloOff" : "Solo";
    await client.execute(fn, { Input: input });
    return { content: [{ type: "text", text: `Input ${input} solo ${enabled === true ? "enabled" : enabled === false ? "disabled" : "toggled"}` }] };
  });
}
