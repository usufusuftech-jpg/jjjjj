import { useState } from "react";
import * as store from "../../store/memoryStore";

function fmt(ts: number) {
  return new Date(ts).toLocaleString();
}

export default function AdminMessages() {
  const [search, setSearch] = useState("");
  const [roomFilter, setRoomFilter] = useState("");

  const allMessages = store.getAllMessages();
  const rooms = store.getAllRooms();
  const users = store.getAllUsers();

  const filtered = allMessages
    .filter((m) => {
      if (roomFilter && m.roomId !== roomFilter) return false;
      if (!search) return true;
      const sender = users.find((u) => u.uid === m.senderId);
      return (
        sender?.name.toLowerCase().includes(search.toLowerCase()) ||
        (m.type === "emoji" && m.value.includes(search))
      );
    })
    .slice(-100)
    .reverse();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Filters */}
      <div className="p-4 border-b border-gray-100 flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by sender..."
          className="flex-1 min-w-[180px] px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-green-500 focus:outline-none"
        />
        <select
          value={roomFilter}
          onChange={(e) => setRoomFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-green-500 focus:outline-none"
        >
          <option value="">All rooms</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <span className="text-xs text-gray-500 font-medium">
          {filtered.length} message{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* List */}
      <div className="max-h-[600px] overflow-y-auto divide-y divide-gray-50">
        {filtered.map((m) => {
          const sender = users.find((u) => u.uid === m.senderId);
          const room = rooms.find((r) => r.id === m.roomId);
          return (
            <div key={m.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 transition">
              <img
                src={sender?.picture}
                alt=""
                className="h-9 w-9 rounded-full mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-medium text-sm text-gray-900">
                    {sender?.name || "Unknown"}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    in <span className="text-gray-500">{room?.name || "?"}</span>
                  </span>
                </div>
                <div className="text-[10px] text-gray-400 mb-1">
                  {fmt(m.timestamp)}
                </div>
                <div>
                  {m.type === "text" ? (
                    <div className="px-3 py-1.5 bg-gray-50 rounded-lg text-sm text-gray-800 break-words">{m.content}</div>
                  ) : m.type === "emoji" ? (
                    <span className="text-3xl">{m.value}</span>
                  ) : (
                    <img src={m.url} alt="gif" className="max-h-20 rounded-lg border border-gray-100" />
                  )}
                </div>
              </div>
              <button
                onClick={() => store.deleteMessage(m.id)}
                className="px-2 py-1 text-xs bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition font-medium mt-1"
              >
                Delete
              </button>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="p-10 text-center text-gray-400 text-sm">
          No messages found.
        </div>
      )}
    </div>
  );
}
