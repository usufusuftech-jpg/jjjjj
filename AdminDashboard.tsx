import { useState } from "react";
import type { Room, User } from "../types";
import { joinByKey } from "../store/memoryStore";
import { emit } from "../store/broadcast";

interface Props {
  rooms: Room[];
  currentUser: User;
  currentRoomId: string;
  onSelect: (id: string) => void;
  onCreate: (name: string, customKey?: string) => void;
  onLogout: () => void;
  sidebarOpen: boolean;
  onCloseSidebar: () => void;
}

export default function Sidebar({
  rooms, currentUser, currentRoomId,
  onSelect, onCreate, onLogout, sidebarOpen, onCloseSidebar,
}: Props) {
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [name, setName] = useState("");
  const [customKey, setCustomKey] = useState("");
  const [joinKey, setJoinKey] = useState("");
  const [joinErr, setJoinErr] = useState("");

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate(name.trim(), customKey.trim() || undefined);
    setName("");
    setCustomKey("");
    setCreating(false);
  };

  const handleJoinByKey = () => {
    setJoinErr("");
    const trimmed = joinKey.trim();
    if (!trimmed) { setJoinErr("Enter a shared key."); return; }

    const room = joinByKey(currentUser.uid, trimmed);

    // If the room was just created (only this user is in it), broadcast it
    if (room.users.length === 1 && room.users[0] === currentUser.uid) {
      emit({ type: "room_created", room });
    } else {
      emit({ type: "user_join", roomId: room.id, userId: currentUser.uid });
    }
    emit({ type: "room_update" });

    onSelect(room.id);
    setJoinKey("");
    setJoining(false);
    onCloseSidebar();
  };

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/30 z-30 md:hidden" onClick={onCloseSidebar} />
      )}
      <aside className={`${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 fixed md:relative inset-y-0 left-0 z-40 w-72 bg-white border-r border-gray-100 flex flex-col transition-transform`}>
        {/* User */}
        <div className="p-3 border-b border-gray-100 flex items-center gap-3">
          <img src={currentUser.picture} alt="" className="h-10 w-10 rounded-full" />
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-gray-900 truncate text-sm">{currentUser.name}</div>
            <div className="text-[11px] text-gray-500 truncate">{currentUser.email}</div>
          </div>
          <button onClick={onLogout} title="Logout" className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-500 transition">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">

          {/* ── JOIN BY KEY ── */}
          <div className="mb-3">
            {joining ? (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl">
                <h4 className="text-xs font-bold text-blue-800 mb-2">🔑 Join by Key</h4>
                <input
                  autoFocus
                  value={joinKey}
                  onChange={(e) => setJoinKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8))}
                  onKeyDown={(e) => { if (e.key === "Enter") handleJoinByKey(); if (e.key === "Escape") { setJoining(false); setJoinKey(""); setJoinErr(""); } }}
                  placeholder="Enter room key..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-blue-300 focus:border-blue-500 focus:outline-none mb-1 bg-white uppercase tracking-widest text-center font-mono font-bold"
                />
                {joinErr && <div className="text-[10px] text-red-600 mb-2">{joinErr}</div>}
                <div className="flex gap-1">
                  <button onClick={handleJoinByKey} className="flex-1 py-1.5 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700">Join</button>
                  <button onClick={() => { setJoining(false); setJoinKey(""); setJoinErr(""); }} className="flex-1 py-1.5 text-xs bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">Cancel</button>
                </div>
              </div>
            ) : (
              <button onClick={() => { setJoining(true); setCreating(false); }}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-700 text-sm font-medium transition">
                <span className="text-lg">🔑</span>
                <div className="text-left"><div>Join by Key</div><div className="text-[10px] text-blue-500">Enter a shared key to connect</div></div>
              </button>
            )}
          </div>

          {/* ── ROOMS ── */}
          <div className="flex items-center justify-between px-2 py-1.5">
            <h3 className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Rooms</h3>
            {!creating && <button onClick={() => { setCreating(true); setJoining(false); }} className="h-6 w-6 rounded-md bg-green-600 hover:bg-green-700 text-white flex items-center justify-center text-sm" title="Create">+</button>}
          </div>

          {creating && (
            <div className="mb-2 p-3 bg-green-50 border border-green-200 rounded-xl">
              <h4 className="text-xs font-bold text-green-800 mb-2">Create Room</h4>
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleCreate(); if (e.key === "Escape") { setCreating(false); setName(""); setCustomKey(""); } }}
                placeholder="Room name..." className="w-full px-3 py-2 text-sm rounded-lg border border-green-300 focus:border-green-500 focus:outline-none mb-2 bg-white" />
              <label className="text-[10px] font-semibold text-green-700">Room Key (share with others)</label>
              <input value={customKey}
                onChange={(e) => setCustomKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8))}
                placeholder="Auto-generated if blank"
                className="w-full px-3 py-2 text-sm rounded-lg border border-green-300 focus:border-green-500 focus:outline-none bg-white uppercase tracking-widest text-center font-mono font-bold" />
              <div className="text-[10px] text-green-600 my-2">Anyone with this key joins your room instantly.</div>
              <div className="flex gap-1">
                <button onClick={handleCreate} className="flex-1 py-1.5 text-xs bg-green-600 text-white rounded-md hover:bg-green-700">Create</button>
                <button onClick={() => { setCreating(false); setName(""); setCustomKey(""); }} className="flex-1 py-1.5 text-xs bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">Cancel</button>
              </div>
            </div>
          )}

          <div className="space-y-0.5">
            {rooms.map((room) => {
              const active = room.id === currentRoomId;
              return (
                <button key={room.id} onClick={() => { onSelect(room.id); onCloseSidebar(); }}
                  className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl transition text-left ${active ? "bg-green-50 border border-green-200" : "hover:bg-gray-50 border border-transparent"}`}>
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${active ? "bg-green-600 text-white" : "bg-gray-100 text-gray-600"}`}>
                    {room.id === "global" ? "🌍" : "#"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-medium text-gray-900 truncate text-sm">{room.name}</span>
                      {room.locked && <span className="text-xs">🔒</span>}
                    </div>
                    <div className="text-[10px] text-gray-500 flex items-center gap-1">
                      <span className="font-mono text-green-600 font-semibold">{room.inviteKey}</span>
                      <span>· {room.users.length} member{room.users.length !== 1 ? "s" : ""}</span>
                    </div>
                  </div>
                </button>
              );
            })}
            {rooms.length === 0 && (
              <div className="p-6 text-center">
                <div className="text-3xl mb-2">💬</div>
                <p className="text-sm text-gray-600 font-medium">No rooms yet</p>
                <p className="text-xs text-gray-400 mt-1">Create one or join by key.</p>
                <button onClick={() => setCreating(true)} className="mt-3 px-4 py-2 text-xs bg-green-600 text-white rounded-lg font-medium">+ Create Room</button>
              </div>
            )}
          </div>
        </div>

        <div className="p-2 border-t border-gray-100 bg-gray-50 text-center">
          <div className="text-[10px] text-gray-400">ConnectChat v4.0</div>
        </div>
      </aside>
    </>
  );
}
