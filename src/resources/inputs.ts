import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VmixClient } from "../vmix-client.js";

export function register(server: McpServer, client: VmixClient) {
  server.registerResource(
    "vmix-input",
    new ResourceTemplate("vmix://input/{number}", {
      list: async () => {
        const state = await client.getState();
        return {
          resources: state.inputs.map((input) => ({
            uri: `vmix://input/${input.number}`,
            name: `Input ${input.number}: ${input.title}`,
            description: `${input.type} input - ${input.state}`,
            mimeType: "application/json",
          })),
        };
      },
    }),
    {
      title: "vMix Input",
      description: "Detailed information about a specific vMix input",
      mimeType: "application/json",
    },
    async (uri, { number }) => {
      const state = await client.getState();
      const input = state.inputs.find((i) => i.number === Number(number));
      if (!input) {
        return {
          contents: [{
            uri: uri.href,
            text: JSON.stringify({ error: `Input ${number} not found` }),
            mimeType: "application/json",
          }],
        };
      }
      return {
        contents: [{
          uri: uri.href,
          text: JSON.stringify(input, null, 2),
          mimeType: "application/json",
        }],
      };
    }
  );
}
