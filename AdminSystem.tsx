import { useState } from "react";
import * as store from "../../store/memoryStore";

export default function AdminMasterControl() {
  const [confirmAction, setConfirmAction] = useState<string | null>(null);

  const execute = (label: string, fn: () => void) => {
    if (confirmAction === label) {
      fn();
      setConfirmAction(null);
    } else {
      setConfirmAction(label);
    }
  };

  const ActionBtn = ({
    label,
    tone = "danger",
    fn,
  }: {
    label: string;
    tone?: "danger" | "warn" | "normal";
    fn: () => void;
  }) => {
    const confirmed = confirmAction === label;
    const base =
      tone === "danger"
        ? "bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
        : tone === "warn"
        ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
        : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100";

    const confirmedStyle =
      tone === "danger"
        ? "bg-red-600 text-white border-red-600"
        : tone === "warn"
        ? "bg-amber-600 text-white border-amber-600"
        : "bg-gray-700 text-white border-gray-700";

    return (
      <button
        onClick={() => execute(label, fn)}
        className={`w-full px-4 py-3 rounded-lg border font-medium text-sm transition text-left ${
          confirmed ? confirmedStyle : base
        }`}
      >
        <div className="flex items-center justify-between">
          <span>{label}</span>
          {confirmed && (
            <span className="text-[10px] font-bold tracking-wide animate-pulse">
              CLICK TO CONFIRM
            </span>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-5">
      {/* Warning banner */}
      <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
        <h3 className="font-bold text-red-900 flex items-center gap-2 text-base">
          ☢️ Master Control — Destructive Operations
        </h3>
        <p className="text-sm text-red-700 mt-1">
          These actions affect the entire system and cannot be undone. All
          operations are permanently logged with admin attribution.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Destructive */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide">
            Destructive Actions
          </h4>
          <ActionBtn
            label="Reset entire system memory"
            fn={() => store.resetMemory()}
          />
          <ActionBtn
            label="Wipe all messages globally"
            fn={() => store.wipeAllMessages()}
          />
          <ActionBtn
            label="Destroy all user sessions"
            fn={() => {
              store.getAllSessions().forEach((s) => store.deleteSessionByToken(s.token));
              store.addLog("admin", "system", "All user sessions destroyed");
            }}
          />
          <ActionBtn
            label="Delete all non-global rooms"
            fn={() => {
              store.getAllRooms().forEach((r) => {
                if (r.id !== "global") store.deleteRoomDirect(r.id);
              });
              store.addLog("admin", "system", "All non-global rooms deleted");
            }}
          />
          <ActionBtn
            label="Purge all logs"
            fn={() => store.clearLogs()}
            tone="warn"
          />
        </div>

        {/* System Modes & Export */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide">
            System Modes
          </h4>
          <ActionBtn
            label={`${store.getSystemState().maintenance ? "Disable" : "Enable"} maintenance mode`}
            fn={() =>
              store.setMaintenance(!store.getSystemState().maintenance)
            }
            tone="warn"
          />
          <ActionBtn
            label={`${store.getSystemState().shutdown ? "Disable" : "Enable"} force shutdown`}
            fn={() =>
              store.setShutdown(!store.getSystemState().shutdown)
            }
          />

          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide mt-5">
            Diagnostics &amp; Export
          </h4>

          <button
            onClick={() => {
              const data = {
                users: store.getAllUsers(),
                rooms: store.getAllRooms(),
                logs: store.getLogs(),
                stats: store.getMemoryStats(),
                system: store.getSystemState(),
                exportedAt: new Date().toISOString(),
              };
              const blob = new Blob([JSON.stringify(data, null, 2)], {
                type: "application/json",
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `connectchat-backup-${Date.now()}.json`;
              a.click();
              URL.revokeObjectURL(url);
              store.addLog("admin", "system", "Backup exported");
            }}
            className="w-full px-4 py-3 rounded-lg border border-green-200 bg-green-50 text-green-700 hover:bg-green-100 font-medium text-sm text-left transition"
          >
            📦 Export system snapshot (JSON)
          </button>

          <button
            onClick={() => {
              const diag = {
                ...store.getMemoryStats(),
                system: store.getSystemState(),
                timestamp: new Date().toISOString(),
              };
              alert(JSON.stringify(diag, null, 2));
            }}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 font-medium text-sm text-left transition"
          >
            🔍 Run system diagnostics
          </button>
        </div>
      </div>
    </div>
  );
}
