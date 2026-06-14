import * as store from "../../store/memoryStore";

export default function AdminSystem() {
  const stats = store.getMemoryStats();
  const system = store.getSystemState();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Memory Stats */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-900 mb-4">Memory Statistics</h3>
        <div className="space-y-2.5 text-sm">
          <Row label="Users in memory" value={stats.users} />
          <Row label="Rooms" value={stats.rooms} />
          <Row label="Messages" value={stats.messages} />
          <Row label="Active user sessions" value={stats.sessions} />
          <Row label="Admin sessions" value={stats.adminSessions} />
          <Row label="Log entries" value={stats.logs} />
          <Row label="Uptime" value={`${Math.floor(stats.uptime / 60000)} min`} />
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-900 mb-4">System Status</h3>
        <div className="space-y-2.5 text-sm">
          <Row label="Maintenance mode" value={system.maintenance ? "🔧 ON" : "✅ OFF"} />
          <Row label="Shutdown mode" value={system.shutdown ? "⛔ ON" : "✅ OFF"} />
          <Row label="Memory health" value={stats.health} />
          <Row label="Architecture" value="Vercel Serverless" />
          <Row label="Realtime engine" value="BroadcastChannel" />
          <Row label="Started at" value={new Date(system.startedAt).toLocaleString()} />
        </div>
      </div>

      {/* Cleanup Rules */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 md:col-span-2">
        <h3 className="font-semibold text-gray-900 mb-3">
          Automatic Cleanup Rules
        </h3>
        <ul className="space-y-2 text-sm text-gray-600 list-disc pl-5">
          <li>
            <strong>Messages</strong> — Deleted after 24 hours of inactivity
          </li>
          <li>
            <strong>Sessions</strong> — Expire after 6 hours of inactivity
          </li>
          <li>
            <strong>Empty Rooms</strong> — Removed after 7 days (global room excluded)
          </li>
          <li>
            <strong>Logs</strong> — Purged after 30 days
          </li>
        </ul>
        <p className="text-xs text-gray-400 mt-3">
          These rules run automatically every 60 seconds while the system is active.
        </p>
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
