// BroadcastChannel-based realtime sync across tabs (simulates Socket.IO)
import type { Message, Room } from "../types";
import * as store from "./memoryStore";

const CHANNEL = "connectchat-rt";

export type BroadcastEvent =
  | { type: "message"; payload: Message }
  | { type: "room_update" }
  | { type: "user_join"; roomId: string; userId: string }
  | { type: "user_leave"; roomId: string; userId: string }
  | { type: "room_created"; room: Room }
  | { type: "room_deleted"; roomId: string }
  | { type: "system"; payload: { maintenance?: boolean; shutdown?: boolean } };

type Handler = (e: BroadcastEvent) => void;

let channel: BroadcastChannel | null = null;
const handlers: Set<Handler> = new Set();

// Sync incoming events into the local memory store
function syncStore(e: BroadcastEvent) {
  switch (e.type) {
    case "message":
      store.addForeignMessage(e.payload);
      break;
    case "user_join":
      store.addUserToRoomSync(e.roomId, e.userId);
      break;
    case "user_leave":
      store.leaveRoomSync(e.roomId, e.userId);
      break;
    case "room_created":
      store.addRoomSync(e.room);
      break;
    case "room_deleted":
      store.deleteRoomSync(e.roomId);
      break;
    case "system":
      if (e.payload.maintenance !== undefined) store.setMaintenanceSync(e.payload.maintenance);
      if (e.payload.shutdown !== undefined) store.setShutdownSync(e.payload.shutdown);
      break;
  }
}

function getChannel(): BroadcastChannel {
  if (!channel) {
    channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (ev) => {
      const event = ev.data as BroadcastEvent;
      syncStore(event);                // apply to local store first
      handlers.forEach((h) => h(event)); // then notify React subscribers
    };
  }
  return channel;
}

export function emit(event: BroadcastEvent) {
  try {
    getChannel().postMessage(event);
    syncStore(event);
    handlers.forEach((h) => h(event));
  } catch {
    // ignore
  }
}

export function subscribe(h: Handler) {
  getChannel();
  handlers.add(h);
  return () => { handlers.delete(h); };
}
