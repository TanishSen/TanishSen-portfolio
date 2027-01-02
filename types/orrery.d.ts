// The parts of the Orrery game (github.com/TanishSen/orrery) that live play uses.
declare module "orrery/server/live.js" {
  import type { WebSocket } from "ws";
  import type { Store } from "orrery/server/redis.js";

  export interface Live {
    accept(socket: WebSocket, from: { address: string; keepAlive: (work: Promise<unknown>) => void }): void;
    board(): Promise<{ id: string; name: string; score: number; planets: number }[]>;
    readonly size: number;
    close(): Promise<void>;
  }
  export const LARGEST: number;
  export function createLive(options: { store: Store; together?: boolean; times?: { turn?: number } }): Live;
}

declare module "orrery/server/redis.js" {
  import type { Redis } from "ioredis";

  export interface Store {
    close(): Promise<void>;
  }
  export function createRedisStore(options: { redis: Redis; space: string }): Store;
}

declare module "orrery/server/sparing.js" {
  import type { Store } from "orrery/server/redis.js";

  export function createSparingStore(store: Store): Store;
}
