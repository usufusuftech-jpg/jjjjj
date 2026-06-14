import { useState } from "react";
import * as store from "../../store/memoryStore";

function fmt(ts: number) {
  return new Date(ts).toLocaleString();
}

export default function AdminLogs() {
  const [filter, setFilter] = useState<string>("all");
  const logs = store.getLogs();

  const filtered =
    filter === "all"
      ? logs
      : logs.filter((l) => l.level === filter);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-gray-900">
            System Logs
          </h3>
          <span className="text-xs text-gray-500">({filtered.length} entries)</span>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 focus:border-green-500 focus:outline-none"
          >
            <option value="all">All levels</option>
            <option value="info">Info</option>
            <option value="warn">Warn</option>
            <option value="error">Error</option>
            <option value="admin">Admin</option>
          </select>
          <button
            onClick={() => store.clearLogs()}
            className="px-3 py-1.5 text-xs bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition font-medium"
          >
            Clear Logs
          </button>
        </div>
      </div>

      {/* Log entries */}
      <div className="max-h-[600px] overflow-y-auto font-mono text-xs">
        {filtered.map((l) => (
          <div
            key={l.id}
            className="flex items-start gap-2 p-2 border-b border-gray-50 hover:bg-gray-50 transition"
          >
            <span className="text-gray-400 whitespace-nowrap select-none">
              {fmt(l.timestamp)}
            </span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold leading-relaxed select-none ${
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
            <span className="text-blue-600 whitespace-nowrap select-none">
              [{l.category}]
            </span>
            <span className="flex-1 text-gray-700 break-all">{l.message}</span>
            {l.actor && (
              <span className="text-gray-400 select-none">
                #{l.actor.slice(0, 8)}
              </span>
            )}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="p-10 text-center text-gray-400 text-sm">
          No log entries.
        </div>
      )}
    </div>
  );
}
