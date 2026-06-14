import { useState } from "react";
import * as store from "../../store/memoryStore";

function fmt(ts: number) {
  return new Date(ts).toLocaleString();
}

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const users = store.getAllUsers();
  const sessions = store.getAllSessions();

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="flex-1 min-w-[200px] px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-green-500 focus:outline-none"
        />
        <span className="text-xs text-gray-500 font-medium">
          {filtered.length} user{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="text-left p-3">User</th>
              <th className="text-left p-3">Email</th>
              <th className="text-left p-3">Role</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Sessions</th>
              <th className="text-left p-3">Last Seen</th>
              <th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((u) => {
              const userSessions = sessions.filter((s) => s.uid === u.uid);
              return (
                <tr key={u.uid} className="hover:bg-gray-50 transition">
                  {/* User */}
                  <td className="p-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={u.picture}
                        alt=""
                        className="h-9 w-9 rounded-full"
                      />
                      <span className="font-medium text-gray-900">{u.name}</span>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="p-3 text-gray-600 text-xs">{u.email}</td>

                  {/* Role */}
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.role === "admin"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.status === "active"
                          ? "bg-green-100 text-green-700"
                          : u.status === "banned"
                          ? "bg-red-100 text-red-600"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>

                  {/* Sessions */}
                  <td className="p-3 text-center text-gray-600">
                    {userSessions.length}
                  </td>

                  {/* Last Seen */}
                  <td className="p-3 text-xs text-gray-500 whitespace-nowrap">
                    {fmt(u.lastSeen)}
                  </td>

                  {/* Actions */}
                  <td className="p-3">
                    <div className="flex gap-1.5">
                      {u.status !== "banned" ? (
                        <button
                          onClick={() => store.banUser(u.uid)}
                          className="px-2.5 py-1 text-xs bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition font-medium"
                        >
                          Ban
                        </button>
                      ) : (
                        <button
                          onClick={() => store.unbanUser(u.uid)}
                          className="px-2.5 py-1 text-xs bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition font-medium"
                        >
                          Unban
                        </button>
                      )}
                      {userSessions.length > 0 && (
                        <button
                          onClick={() => store.deleteSession(u.uid)}
                          className="px-2.5 py-1 text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded-lg hover:bg-amber-100 transition font-medium"
                        >
                          Kill ({userSessions.length})
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && (
        <div className="p-10 text-center text-gray-400 text-sm">
          No users found.
        </div>
      )}
    </div>
  );
}
