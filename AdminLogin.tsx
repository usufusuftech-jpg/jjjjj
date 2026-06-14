import * as store from "../../store/memoryStore";

function fmt(ts: number) {
  return new Date(ts).toLocaleString();
}

export default function AdminAccessControl() {
  const sessions = store.getAllSessions();
  const adminSessions = store.getAllAdminSessions();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Admin Sessions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            Admin Sessions
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Active privileged sessions ({adminSessions.length})
          </p>
        </div>
        <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
          {adminSessions.map((s) => (
            <div key={s.token} className="p-4 flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <div className="font-medium text-sm text-gray-900">
                  {s.username}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  IP: {s.ip}
                </div>
                <div className="text-[10px] text-gray-400">
                  Created: {fmt(s.createdAt)}
                </div>
                <div className="text-[10px] font-mono text-gray-400 break-all mt-0.5">
                  Token: {s.token.slice(0, 32)}...
                </div>
              </div>
              <button
                onClick={() => store.logoutAdmin(s.token)}
                className="ml-3 px-3 py-1.5 text-xs bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition font-medium"
              >
                Terminate
              </button>
            </div>
          ))}
          {adminSessions.length === 0 && (
            <div className="p-6 text-center text-gray-400 text-sm">
              No active admin sessions.
            </div>
          )}
        </div>
      </div>

      {/* User Sessions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            User Sessions
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Active user tokens ({sessions.length})
          </p>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {sessions.map((s) => (
            <div
              key={s.token}
              className="p-3 border-b border-gray-50 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="min-w-0 flex-1 text-xs">
                <div className="font-mono text-gray-700 truncate">
                  {s.token.slice(0, 28)}...
                </div>
                <div className="text-gray-400 mt-0.5">
                  UID: {s.uid.slice(0, 10)} &middot; {fmt(s.createdAt)}
                </div>
              </div>
              <button
                onClick={() => store.deleteSessionByToken(s.token)}
                className="ml-3 px-2.5 py-1 text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded-lg hover:bg-amber-100 transition font-medium"
              >
                Revoke
              </button>
            </div>
          ))}
          {sessions.length === 0 && (
            <div className="p-6 text-center text-gray-400 text-sm">
              No active user sessions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
