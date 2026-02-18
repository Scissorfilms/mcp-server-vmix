import { XMLParser } from "fast-xml-parser";
import type { VmixState, VmixInput, VmixOverlay, VmixTransition, VmixAudio } from "./types.js";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  isArray: (name) => name === "input" || name === "overlay" || name === "transition" || name === "text" || name === "image",
});

export class VmixClient {
  private baseUrl: string;

  constructor(host: string = "127.0.0.1", port: number = 8088) {
    this.baseUrl = `http://${host}:${port}/api/`;
  }

  async execute(fn: string, params: Record<string, string | number | undefined> = {}): Promise<string> {
    const url = new URL(this.baseUrl);
    url.searchParams.set("Function", fn);
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }

    const response = await fetch(url.toString());
    if (!response.ok) {
      const body = await response.text();
      throw new Error(`vMix API error (${response.status}): ${body}`);
    }
    return response.text();
  }

  async getRawXml(): Promise<string> {
    const response = await fetch(this.baseUrl);
    if (!response.ok) {
      throw new Error(`vMix API error (${response.status}): ${await response.text()}`);
    }
    return response.text();
  }

  async getState(): Promise<VmixState> {
    const xml = await this.getRawXml();
    const parsed = parser.parse(xml);
    const vmix = parsed.vmix;

    const inputs: VmixInput[] = (vmix.inputs?.input ?? []).map((inp: any) => ({
      key: inp["@_key"] ?? "",
      number: Number(inp["@_number"] ?? 0),
      type: inp["@_type"] ?? "",
      title: inp["@_title"] ?? "",
      shortTitle: inp["@_shortTitle"] ?? "",
      state: inp["@_state"] ?? "",
      position: Number(inp["@_position"] ?? 0),
      duration: Number(inp["@_duration"] ?? 0),
      loop: inp["@_loop"] === "True",
      muted: inp["@_muted"] === "True",
      volume: Number(inp["@_volume"] ?? 100),
      balance: Number(inp["@_balance"] ?? 0),
      solo: inp["@_solo"] === "True",
      audiobusses: inp["@_audiobusses"] ?? "",
      meterF1: Number(inp["@_meterF1"] ?? 0),
      meterF2: Number(inp["@_meterF2"] ?? 0),
      gainDb: Number(inp["@_gainDb"] ?? 0),
      selectedIndex: Number(inp["@_selectedIndex"] ?? 0),
      text: parseTextFields(inp.text),
    }));

    const overlays: VmixOverlay[] = (vmix.overlays?.overlay ?? []).map((o: any) => ({
      number: Number(o["@_number"] ?? 0),
      input: o["@_input"] ? Number(o["@_input"]) : undefined,
    }));

    const transitions: VmixTransition[] = (vmix.transitions?.transition ?? []).map((t: any) => ({
      number: Number(t["@_number"] ?? 0),
      effect: t["@_effect"] ?? "",
      duration: Number(t["@_duration"] ?? 0),
    }));

    const audioData = vmix.audio?.master ?? {};
    const audio: VmixAudio = {
      volume: Number(audioData["@_volume"] ?? 100),
      muted: audioData["@_muted"] === "True",
      meterF1: Number(audioData["@_meterF1"] ?? 0),
      meterF2: Number(audioData["@_meterF2"] ?? 0),
      headphonesVolume: Number(audioData["@_headphonesVolume"] ?? 100),
    };

    return {
      version: vmix.version ?? "",
      edition: vmix.edition ?? "",
      preset: vmix.preset ?? "",
      inputs,
      overlays,
      transitions,
      preview: Number(vmix.preview ?? 0),
      active: Number(vmix.active ?? 0),
      fadeToBlack: vmix.fadeToBlack === "True",
      recording: vmix.recording === "True",
      external: vmix.external === "True",
      streaming: vmix.streaming === "True",
      playList: vmix.playList === "True",
      multiCorder: vmix.multiCorder === "True",
      fullscreen: vmix.fullscreen === "True",
      audio,
    };
  }
}

function parseTextFields(textNodes: any): Record<string, string> {
  const result: Record<string, string> = {};
  if (!textNodes) return result;
  const nodes = Array.isArray(textNodes) ? textNodes : [textNodes];
  for (const node of nodes) {
    const name = node["@_name"];
    const value = node["#text"] ?? "";
    if (name) {
      result[name] = String(value);
    }
  }
  return result;
}
