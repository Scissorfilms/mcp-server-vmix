import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { VmixClient } from "./vmix-client.js";

import * as switchingTools from "./tools/switching.js";
import * as overlayTools from "./tools/overlays.js";
import * as recordingTools from "./tools/recording.js";
import * as audioTools from "./tools/audio.js";
import * as playbackTools from "./tools/playback.js";
import * as titleTools from "./tools/titles.js";
import * as replayTools from "./tools/replay.js";
import * as playlistTools from "./tools/playlist.js";
import * as inputTools from "./tools/inputs.js";
import * as scriptingTools from "./tools/scripting.js";
import * as generalTools from "./tools/general.js";

import * as statusResource from "./resources/status.js";
import * as inputsResource from "./resources/inputs.js";

export function createServer(host: string, port: number) {
  const server = new McpServer({
    name: "mcp-server-vmix",
    version: "0.1.0",
  });

  const client = new VmixClient(host, port);

  // Register tools
  switchingTools.register(server, client);
  overlayTools.register(server, client);
  recordingTools.register(server, client);
  audioTools.register(server, client);
  playbackTools.register(server, client);
  titleTools.register(server, client);
  replayTools.register(server, client);
  playlistTools.register(server, client);
  inputTools.register(server, client);
  scriptingTools.register(server, client);
  generalTools.register(server, client);

  // Register resources
  statusResource.register(server, client);
  inputsResource.register(server, client);

  return server;
}
