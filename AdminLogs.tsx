import * as store from "../../store/memoryStore";
import type { LogEntry } from "../../types";

function fmt(ts: number) {
  return new Date(ts).toLocaleString();
}

export default function AdminDashboard() {
  const stats = store.getMemoryStats();
  const logs = store.getLogs();
  const messages = store.getAllMessages();

  const cards = [
    { label: "Users", value: stats.users, color: "bg-green-600" },
    { label: "Rooms", value: stats.rooms, color: "bg-blue-600" },
    { label: "Messages", value: stats.messages, color: "bg-purple-600" },
    { label: "Sessions", value: stats.sessions, color: "bg-amber-600" },
    { label: "Admin Sessions", value: stats.adminSessions, color: "bg-red-600" },
    { label: "Log Entries", value: stats.logs, color: "bg-gray-700" },
  ];

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
          >
            <div className={`h-1.5 w-8 rounded-full ${c.color} mb-2`} />
            <div className="text-2xl font-bold text-gray-900">{c.value}</div>
            <div className="text-xs text-gray-500">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-3">System Overview</h3>
          <div className="space-y-2 text-sm">
            <Row label="Uptime" value={`${Math.floor(stats.uptime / 60000)} min`} />
            <Row label="Memory Health" value={stats.health} />
            <Row label="Total Messages" value={stats.messages} />
            <Row label="Active Users" value={stats.users} />
            <Row label="Last Message" value={messages.length ? fmt(messages[messages.length - 1].timestamp) : "—"} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-3">Recent Activity</h3>
          <div className="space-y-1 text-xs max-h-56 overflow-y-auto">
            {logs.slice(0, 15).map((l: LogEntry) => (
              <div
                key={l.id}
                className="flex items-start gap-2 py-1.5 border-b border-gray-50"
              >
                <span
                  className={`px-1.5 rounded text-[10px] font-bold leading-relaxed ${
                    l.level === "admin"
                      ? "bg-red-100 text-red-700"
                      : l.level === "warn"
                      ? "bg-amber-100 text-amber-700"
                      : l.level === "error"
                      ? "bg-red-100 text-red-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {l.level.toUpperCase()}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-gray-700 truncate">{l.message}</div>
                  <div className="text-[10px] text-gray-400">{fmt(l.timestamp)}</div>
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <div className="text-gray-400 py-4 text-center">No activity yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-gray-50">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value}</span>
    </div>
  );
}
