import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { VmixClient } from "../vmix-client.js";

const InputParam = z.string().describe("Input number, name, or GUID");

export function register(server: McpServer, client: VmixClient) {
  server.registerTool("vmix_snapshot", {
    title: "Snapshot",
    description: "Take a snapshot of the program output and save to a file",
    inputSchema: {
      filename: z.string().describe("Output file path for the snapshot"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ filename }) => {
    await client.execute("Snapshot", { Value: filename });
    return { content: [{ type: "text", text: `Snapshot saved to ${filename}` }] };
  });

  server.registerTool("vmix_snapshot_input", {
    title: "Snapshot Input",
    description: "Take a snapshot of a specific input",
    inputSchema: {
      input: InputParam,
      filename: z.string().describe("Output file path for the snapshot"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, filename }) => {
    await client.execute("SnapshotInput", { Input: input, Value: filename });
    return { content: [{ type: "text", text: `Input ${input} snapshot saved to ${filename}` }] };
  });

  server.registerTool("vmix_open_preset", {
    title: "Open Preset",
    description: "Load a vMix preset file (.vmix)",
    inputSchema: {
      filename: z.string().describe("Path to the .vmix preset file"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  }, async ({ filename }) => {
    await client.execute("OpenPreset", { Value: filename });
    return { content: [{ type: "text", text: `Preset loaded: ${filename}` }] };
  });

  server.registerTool("vmix_save_preset", {
    title: "Save Preset",
    description: "Save the current vMix state as a preset file (.vmix)",
    inputSchema: {
      filename: z.string().describe("Path to save the .vmix preset file"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ filename }) => {
    await client.execute("SavePreset", { Value: filename });
    return { content: [{ type: "text", text: `Preset saved: ${filename}` }] };
  });

  server.registerTool("vmix_ptz_move", {
    title: "PTZ Move",
    description: "Move a PTZ camera. Directions: Up, Down, Left, Right, UpLeft, UpRight, DownLeft, DownRight, Home, Stop",
    inputSchema: {
      input: InputParam,
      direction: z.enum(["Up", "Down", "Left", "Right", "UpLeft", "UpRight", "DownLeft", "DownRight", "Home", "Stop"]).describe("Movement direction"),
      speed: z.number().min(0).max(1).optional().describe("Movement speed 0-1"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, direction, speed }) => {
    if (direction === "Home") {
      await client.execute("PTZHome", { Input: input });
    } else if (direction === "Stop") {
      await client.execute("PTZMoveStop", { Input: input });
    } else {
      await client.execute(`PTZMove${direction}`, { Input: input, Value: speed ?? 0.5 });
    }
    return { content: [{ type: "text", text: `PTZ ${direction} on input ${input}` }] };
  });

  server.registerTool("vmix_ptz_zoom", {
    title: "PTZ Zoom",
    description: "Zoom a PTZ camera in, out, or stop zooming",
    inputSchema: {
      input: InputParam,
      direction: z.enum(["In", "Out", "Stop"]).describe("Zoom direction"),
      speed: z.number().min(0).max(1).optional().describe("Zoom speed 0-1"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, direction, speed }) => {
    await client.execute(`PTZZoom${direction}`, { Input: input, ...(direction !== "Stop" ? { Value: speed ?? 0.5 } : {}) });
    return { content: [{ type: "text", text: `PTZ zoom ${direction.toLowerCase()} on input ${input}` }] };
  });

  server.registerTool("vmix_browser_navigate", {
    title: "Browser Navigate",
    description: "Navigate a browser input to a URL",
    inputSchema: {
      input: InputParam,
      url: z.string().describe("URL to navigate to"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, url }) => {
    await client.execute("BrowserNavigate", { Input: input, Value: url });
    return { content: [{ type: "text", text: `Browser input ${input} navigated to ${url}` }] };
  });

  server.registerTool("vmix_browser_reload", {
    title: "Browser Reload",
    description: "Reload a browser input",
    inputSchema: { input: InputParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input }) => {
    await client.execute("BrowserReload", { Input: input });
    return { content: [{ type: "text", text: `Browser input ${input} reloaded` }] };
  });

  server.registerTool("vmix_ndi_select_source", {
    title: "NDI Select Source",
    description: "Select an NDI source for an input by name",
    inputSchema: {
      input: InputParam,
      name: z.string().describe("NDI source name"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ input, name }) => {
    await client.execute("NDISelectSourceByName", { Input: input, Value: name });
    return { content: [{ type: "text", text: `NDI source "${name}" selected on input ${input}` }] };
  });

  server.registerTool("vmix_fullscreen", {
    title: "Toggle Fullscreen",
    description: "Toggle fullscreen output",
    inputSchema: {
      enabled: z.boolean().optional().describe("True to enable, false to disable, omit to toggle"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ enabled }) => {
    const fn = enabled === true ? "FullscreenOn" : enabled === false ? "FullscreenOff" : "Fullscreen";
    await client.execute(fn);
    return { content: [{ type: "text", text: `Fullscreen ${enabled === true ? "enabled" : enabled === false ? "disabled" : "toggled"}` }] };
  });

  server.registerTool("vmix_execute", {
    title: "Execute vMix Function",
    description: "Execute any vMix API function directly. Use this for functions not covered by other tools. See the vMix Shortcut Function Reference for all available functions.",
    inputSchema: {
      fn: z.string().describe("Function name (e.g. 'SetText', 'OverlayInput1In')"),
      input: z.string().optional().describe("Input reference"),
      value: z.string().optional().describe("Value parameter"),
      selectedName: z.string().optional().describe("SelectedName parameter"),
      selectedIndex: z.number().optional().describe("SelectedIndex parameter"),
      duration: z.number().optional().describe("Duration in milliseconds"),
      mix: z.string().optional().describe("Mix number"),
      channel: z.string().optional().describe("Replay channel"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  }, async ({ fn, input, value, selectedName, selectedIndex, duration, mix, channel }) => {
    await client.execute(fn, {
      Input: input,
      Value: value,
      SelectedName: selectedName,
      SelectedIndex: selectedIndex,
      Duration: duration,
      Mix: mix,
      Channel: channel,
    });
    return { content: [{ type: "text", text: `Executed: ${fn}` }] };
  });
}
