export interface VmixInput {
  key: string;
  number: number;
  type: string;
  title: string;
  shortTitle: string;
  state: string;
  position: number;
  duration: number;
  loop: boolean;
  muted: boolean;
  volume: number;
  balance: number;
  solo: boolean;
  audiobusses: string;
  meterF1: number;
  meterF2: number;
  gainDb: number;
  selectedIndex: number;
  text: Record<string, string>;
}

export interface VmixOverlay {
  number: number;
  input?: number;
}

export interface VmixTransition {
  number: number;
  effect: string;
  duration: number;
}

export interface VmixAudio {
  volume: number;
  muted: boolean;
  meterF1: number;
  meterF2: number;
  headphonesVolume: number;
}

export interface VmixState {
  version: string;
  edition: string;
  preset: string;
  inputs: VmixInput[];
  overlays: VmixOverlay[];
  transitions: VmixTransition[];
  preview: number;
  active: number;
  fadeToBlack: boolean;
  recording: boolean;
  external: boolean;
  streaming: boolean;
  playList: boolean;
  multiCorder: boolean;
  fullscreen: boolean;
  audio: VmixAudio;
}
