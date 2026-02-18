#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./server.js";

const host = process.env.VMIX_HOST ?? "127.0.0.1";
const port = Number(process.env.VMIX_PORT ?? "8088");

const server = createServer(host, port);
const transport = new StdioServerTransport();

await server.connect(transport);
