import { useEffect, useRef, useState } from "react";
import type { User, Message, TextMessage, GifMessage, EmojiMessage } from "../types";
import EmojiPicker from "./EmojiPicker";
import GifPicker from "./GifPicker";
import { addMessage } from "../store/memoryStore";
import { emit } from "../store/broadcast";

interface Props {
  room: { id: string; name: string; locked: boolean; users: string[]; ownerId?: string; description?: string; inviteKey?: string } | null;
  messages: Message[];
  currentUser: User;
  users: User[];
  onToggleSidebar: () => void;
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function ChatPanel({
  room, messages, currentUser, users, onToggleSidebar,
}: Props) {
  const [showEmoji, setShowEmoji] = useState(false);
  const [showGif, setShowGif] = useState(false);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, room?.id]);

  if (!room) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-500">
          <div className="text-5xl mb-3">💬</div>
          <h2 className="text-lg font-semibold text-gray-700">No conversation selected</h2>
          <p className="text-sm mt-1">Select a room or start a DM to begin chatting.</p>
        </div>
      </div>
    );
  }

  const isMuted = !!(currentUser as any).muted;

  const sendText = () => {
    if (isMuted) return;
    const trimmed = text.trim();
    if (!trimmed) return;
    const m = addMessage({
      type: "text",
      roomId: room.id,
      senderId: currentUser.uid,
      content: trimmed,
    } as Omit<TextMessage, "id" | "timestamp">);
    emit({ type: "message", payload: m });
    setText("");
    inputRef.current?.focus();
  };

  const sendEmoji = (emoji: string) => {
    if (isMuted) return;
    const m = addMessage({
      type: "emoji",
      roomId: room.id,
      senderId: currentUser.uid,
      value: emoji,
    } as Omit<EmojiMessage, "id" | "timestamp">);
    emit({ type: "message", payload: m });
  };

  const sendGif = (url: string) => {
    if (isMuted) return;
    const m = addMessage({
      type: "gif",
      roomId: room.id,
      senderId: currentUser.uid,
      url,
    } as Omit<GifMessage, "id" | "timestamp">);
    emit({ type: "message", payload: m });
  };

  const getUserById = (id: string) => users.find((u) => u.uid === id);

  const lockedBanner = room.locked && (
    <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-700 text-center">
      🔒 This room is locked by an administrator.
    </div>
  );

  const grouped: { sender: User | undefined; items: Message[] }[] = [];
  messages.forEach((m) => {
    const sender = getUserById(m.senderId);
    const last = grouped[grouped.length - 1];
    if (last && last.sender?.uid === m.senderId) {
      last.items.push(m);
    } else {
      grouped.push({ sender, items: [m] });
    }
  });

  const memberUsers = room.users.map((uid) => getUserById(uid)).filter((u): u is User => !!u);

  return (
    <div className="flex-1 flex flex-col bg-white min-w-0">
      {/* Header */}
      <div className="h-16 border-b border-gray-100 flex items-center gap-3 px-4 bg-white">
        <button onClick={onToggleSidebar} className="md:hidden p-2 rounded-lg hover:bg-gray-100">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div className="h-10 w-10 rounded-full bg-green-600 flex items-center justify-center text-white text-lg">
          {room.id === "global" ? "🌍" : "#"}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-gray-900 truncate">{room.name}</h2>
          <p className="text-xs text-gray-500 flex items-center gap-1">
            {memberUsers.length} member{memberUsers.length !== 1 ? "s" : ""}
            {room.inviteKey && (
              <>
                <span className="text-gray-300">·</span>
                <span className="font-mono text-green-600 font-semibold">{room.inviteKey}</span>
                <button
                  onClick={() => { navigator.clipboard.writeText(room.inviteKey || ""); }}
                  className="text-[10px] text-green-500 hover:text-green-700 underline ml-0.5"
                  title="Copy key to share"
                >
                  copy
                </button>
              </>
            )}
          </p>
        </div>
        <div className="hidden md:flex -space-x-2">
          {memberUsers.slice(0, 4).map((u) => (
            <img key={u.uid} src={u.picture} alt={u.name} title={u.name} className="h-8 w-8 rounded-full border-2 border-white" />
          ))}
        </div>
      </div>

      {lockedBanner}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-gray-50 to-white">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center text-gray-400">
            <div>
              <div className="text-6xl mb-3">💬</div>
              <p className="text-sm font-medium text-gray-500">No messages yet</p>
              <p className="text-xs mt-1">Send a message, emoji or GIF to start!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {grouped.map((group, gi) => {
              const mine = group.sender?.uid === currentUser.uid;
              return (
                <div key={gi} className={`flex gap-2 ${mine ? "flex-row-reverse" : "flex-row"}`}>
                  <img src={group.sender?.picture || ""} alt="" className="h-8 w-8 rounded-full mt-1 flex-shrink-0" />
                  <div className={`flex flex-col gap-1 max-w-[75%] ${mine ? "items-end" : "items-start"}`}>
                    <div className="text-xs text-gray-500 px-1">
                      {mine ? "You" : group.sender?.name || "Unknown"}
                    </div>
                    <div className="flex flex-col gap-1">
                      {group.items.map((m) => {
                        if (m.type === "text") {
                          return (
                            <div
                              key={m.id}
                              className={`px-4 py-2 rounded-2xl text-sm break-words max-w-md ${
                                mine
                                  ? "bg-green-600 text-white rounded-br-sm"
                                  : "bg-white border border-gray-200 text-gray-900 rounded-bl-sm"
                              }`}
                              title={formatTime(m.timestamp)}
                            >
                              {m.content}
                            </div>
                          );
                        }
                        if (m.type === "emoji") {
                          return (
                            <div
                              key={m.id}
                              className={`px-3 py-2 rounded-2xl bg-white border border-gray-200 text-4xl ${
                                mine ? "rounded-br-sm" : "rounded-bl-sm"
                              }`}
                              title={formatTime(m.timestamp)}
                            >
                              {m.value}
                            </div>
                          );
                        }
                        return (
                          <div
                            key={m.id}
                            className={`rounded-2xl overflow-hidden bg-white border border-gray-200 ${
                              mine ? "rounded-br-sm" : "rounded-bl-sm"
                            }`}
                            title={formatTime(m.timestamp)}
                          >
                            <img src={m.url} alt="gif" className="max-w-[240px] max-h-[180px] object-contain" loading="lazy" />
                          </div>
                        );
                      })}
                    </div>
                    <div className="text-[10px] text-gray-400 px-1">
                      {formatTime(group.items[group.items.length - 1].timestamp)}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Composer — WITH TEXT INPUT */}
      <div className="border-t border-gray-100 bg-white p-3 relative">
        {isMuted && (
          <div className="mb-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-center">
            🔇 You have been muted by an administrator. You cannot send messages.
          </div>
        )}
        <div className={`flex items-center gap-2 ${isMuted ? "opacity-40 pointer-events-none" : ""}`}>
          <div className="relative">
            <button
              onClick={() => { setShowEmoji((v) => !v); setShowGif(false); }}
              className="h-10 w-10 rounded-full bg-gray-100 hover:bg-green-50 hover:text-green-600 text-gray-600 flex items-center justify-center text-xl transition"
              title="Emoji"
            >
              😊
            </button>
            <EmojiPicker open={showEmoji} onClose={() => setShowEmoji(false)} onPick={sendEmoji} />
          </div>
          <div className="relative">
            <button
              onClick={() => { setShowGif((v) => !v); setShowEmoji(false); }}
              className="h-10 px-4 rounded-full bg-gray-100 hover:bg-green-50 hover:text-green-600 text-gray-600 font-semibold text-sm transition"
            >
              GIF
            </button>
            <GifPicker open={showGif} onClose={() => setShowGif(false)} onPick={sendGif} />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendText();
              }
            }}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2.5 rounded-full bg-gray-50 border border-gray-200 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-100 text-sm"
          />
          <button
            onClick={sendText}
            disabled={!text.trim()}
            className="h-10 w-10 rounded-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white flex items-center justify-center transition"
            title="Send"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>

        {/* Quick emoji row */}
        <div className="mt-2 flex gap-1 overflow-x-auto pb-1">
          {["❤️","😂","😮","😢","😡","👍","🎉","🔥","✨","👏","🙏","💯","😎","🤔","🥳","😴"].map((e) => (
            <button
              key={e}
              onClick={() => sendEmoji(e)}
              className="h-8 w-8 flex-shrink-0 rounded-full hover:bg-green-50 flex items-center justify-center text-lg transition"
            >
              {e}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
