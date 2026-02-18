import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { VmixClient } from "../vmix-client.js";

const ChannelParam = z.enum(["A", "B", "Current", ""]).optional().default("").describe("Replay channel: A, B, Current, or blank for default");

export function register(server: McpServer, client: VmixClient) {
  server.registerTool("vmix_replay_play", {
    title: "Replay Play",
    description: "Play the instant replay",
    inputSchema: { channel: ChannelParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ channel }) => {
    await client.execute("ReplayPlay", channel ? { Channel: channel } : {});
    return { content: [{ type: "text", text: `Replay playing${channel ? ` (channel ${channel})` : ""}` }] };
  });

  server.registerTool("vmix_replay_pause", {
    title: "Replay Pause",
    description: "Pause the instant replay",
    inputSchema: { channel: ChannelParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ channel }) => {
    await client.execute("ReplayPause", channel ? { Channel: channel } : {});
    return { content: [{ type: "text", text: `Replay paused${channel ? ` (channel ${channel})` : ""}` }] };
  });

  server.registerTool("vmix_replay_mark_in", {
    title: "Replay Mark In",
    description: "Set the in-point for a new replay event",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("ReplayMarkIn");
    return { content: [{ type: "text", text: "Replay mark in set" }] };
  });

  server.registerTool("vmix_replay_mark_out", {
    title: "Replay Mark Out",
    description: "Set the out-point and create a replay event",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("ReplayMarkOut");
    return { content: [{ type: "text", text: "Replay mark out set, event created" }] };
  });

  server.registerTool("vmix_replay_mark_in_out", {
    title: "Replay Quick Event",
    description: "Create a replay event from the last N seconds",
    inputSchema: {
      seconds: z.number().min(1).describe("Number of seconds to capture"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ seconds }) => {
    await client.execute("ReplayMarkInOut", { Value: seconds });
    return { content: [{ type: "text", text: `Replay event created from last ${seconds} seconds` }] };
  });

  server.registerTool("vmix_replay_play_last_event", {
    title: "Replay Play Last Event",
    description: "Play the last replay event",
    inputSchema: { channel: ChannelParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ channel }) => {
    await client.execute("ReplayPlayLastEvent", channel ? { Channel: channel } : {});
    return { content: [{ type: "text", text: "Playing last replay event" }] };
  });

  server.registerTool("vmix_replay_play_selected_event", {
    title: "Replay Play Selected Event",
    description: "Play the currently selected replay event",
    inputSchema: { channel: ChannelParam },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ channel }) => {
    await client.execute("ReplayPlaySelectedEvent", channel ? { Channel: channel } : {});
    return { content: [{ type: "text", text: "Playing selected replay event" }] };
  });

  server.registerTool("vmix_replay_set_speed", {
    title: "Replay Set Speed",
    description: "Set replay playback speed (0 to 1, where 1 is full speed)",
    inputSchema: {
      speed: z.number().min(0).max(1).describe("Playback speed 0-1"),
      channel: ChannelParam,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ speed, channel }) => {
    await client.execute("ReplaySetSpeed", { Value: speed, ...(channel ? { Channel: channel } : {}) });
    return { content: [{ type: "text", text: `Replay speed set to ${speed}` }] };
  });

  server.registerTool("vmix_replay_select_channel", {
    title: "Replay Select Channel",
    description: "Select the active replay channel",
    inputSchema: {
      channel: z.enum(["A", "B", "AB"]).describe("Channel to select"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ channel }) => {
    await client.execute(`ReplaySelectChannel${channel}`);
    return { content: [{ type: "text", text: `Replay channel ${channel} selected` }] };
  });

  server.registerTool("vmix_replay_camera", {
    title: "Replay Select Camera",
    description: "Select a camera angle for replay (1-8)",
    inputSchema: {
      camera: z.number().min(1).max(8).describe("Camera number 1-8"),
      channel: z.enum(["A", "B", ""]).optional().default("").describe("Channel: A, B, or blank for current"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async ({ camera, channel }) => {
    const prefix = channel === "A" ? "ReplayA" : channel === "B" ? "ReplayB" : "Replay";
    await client.execute(`${prefix}Camera${camera}`);
    return { content: [{ type: "text", text: `Replay camera ${camera} selected${channel ? ` (channel ${channel})` : ""}` }] };
  });

  server.registerTool("vmix_replay_live", {
    title: "Replay Go Live",
    description: "Switch replay output to live",
    inputSchema: {},
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  }, async () => {
    await client.execute("ReplayLiveToggle");
    return { content: [{ type: "text", text: "Replay toggled live" }] };
  });
}
