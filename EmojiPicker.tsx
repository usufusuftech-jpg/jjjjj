import { useState, useEffect, useMemo } from "react";
import type { User } from "../types";
import {
  getAllRooms, createRoom, joinRoom, getUser, getSystemState,
} from "../store/memoryStore";
import { useStore, useMessages } from "../store/hooks";
import { emit } from "../store/broadcast";
import Sidebar from "./Sidebar";
import ChatPanel from "./ChatPanel";

interface Props {
  user: User;
  onLogout: () => void;
}

export default function ChatApp({ user, onLogout }: Props) {
  useStore();
  const allRooms = getAllRooms();

  // Only show rooms the current user has joined
  const myRooms = useMemo(
    () => allRooms.filter((r) => r.users.includes(user.uid)),
    [allRooms, user.uid]
  );

  const usersMap = new Map<string, User>();
  allRooms.forEach((r) =>
    r.users.forEach((uid) => {
      const u = getUser(uid);
      if (u) usersMap.set(uid, u);
    })
  );
  const users = Array.from(usersMap.values());

  const [currentRoomId, setCurrentRoomId] = useState("global");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    joinRoom(user.uid, "global");
  }, [user.uid]);

  const system = getSystemState();
  const currentRoom = allRooms.find((r) => r.id === currentRoomId) || null;

  const handleCreateRoom = (name: string, customKey?: string) => {
    const r = createRoom(name, user.uid, customKey);
    emit({ type: "room_created", room: r });
    emit({ type: "room_update" });
    setCurrentRoomId(r.id);
  };

  const handleSelectRoom = (id: string) => {
    joinRoom(user.uid, id);
    emit({ type: "room_update" });
    setCurrentRoomId(id);
  };

  if (system.shutdown) {
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-6xl mb-4">⛔</div>
          <h1 className="text-2xl font-bold text-red-900">System Shutdown</h1>
          <p className="text-red-700 mt-2">
            ConnectChat is currently shut down by an administrator.
          </p>
        </div>
      </div>
    );
  }

  if (system.maintenance) {
    return (
      <div className="min-h-screen bg-amber-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🛠️</div>
          <h1 className="text-2xl font-bold text-amber-900">Under Maintenance</h1>
          <p className="text-amber-700 mt-2">
            ConnectChat is temporarily offline for maintenance.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-white overflow-hidden">
      <Sidebar
        rooms={myRooms}
        currentUser={user}
        currentRoomId={currentRoomId}
        onSelect={handleSelectRoom}
        onCreate={handleCreateRoom}
        onLogout={onLogout}
        sidebarOpen={sidebarOpen}
        onCloseSidebar={() => setSidebarOpen(false)}
      />
      <RoomView
        roomId={currentRoom?.id || ""}
        currentRoom={currentRoom}
        currentUser={user}
        users={users}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />
    </div>
  );
}

function RoomView({ roomId, currentRoom, currentUser, users, onToggleSidebar }: any) {
  const messages = useMessages(roomId);
  return (
    <ChatPanel
      room={currentRoom}
      messages={messages}
      currentUser={currentUser}
      users={users}
      onToggleSidebar={onToggleSidebar}
    />
  );
}
