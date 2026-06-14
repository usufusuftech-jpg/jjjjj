import { useState, useEffect, type ReactNode } from "react";
import * as store from "../../store/memoryStore";

interface Props {
  children: ReactNode;
  adminUsername: string;
  onLogout: () => void;
}

type AdminPage =
  | "dashboard"
  | "users"
  | "rooms"
  | "messages"
  | "system"
  | "logs"
  | "access-control"
  | "master-control";

const NAV: { id: AdminPage; label: string; icon: string; danger?: boolean }[] = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "users", label: "Users", icon: "👥" },
  { id: "rooms", label: "Rooms", icon: "💬" },
  { id: "messages", label: "Messages", icon: "📨" },
  { id: "system", label: "System", icon: "⚙️" },
  { id: "logs", label: "Logs", icon: "📜" },
  { id: "access-control", label: "Access Control", icon: "🔐" },
  { id: "master-control", label: "Master Control", icon: "☢️", danger: true },
];

export function useAdminPage() {
  const [page, setPage] = useState<AdminPage>(() => {
    if (typeof window === "undefined") return "dashboard";
    const hash = window.location.hash.replace("#/admin", "").replace("/", "");
    const valid = NAV.find((n) => n.id === hash);
    return valid ? valid.id : "dashboard";
  });

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.replace("#/admin", "").replace("/", "");
      const valid = NAV.find((n) => n.id === hash);
      if (valid) setPage(valid.id);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = (p: AdminPage) => {
    window.location.hash = `#/admin/${p}`;
  };

  return { page, navigate };
}

export default function AdminLayout({ children, adminUsername, onLogout }: Props) {
  const { page, navigate } = useAdminPage();
  const system = store.getSystemState();
  const stats = store.getMemoryStats();

  const [mobileNav, setMobileNav] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside
        className={`${
          mobileNav ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 fixed lg:relative z-50 w-64 bg-gray-900 text-white flex flex-col min-h-screen transition-transform`}
      >
        {/* Brand */}
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-green-600 flex items-center justify-center text-lg">
              🔒
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm truncate">ConnectChat</div>
              <div className="text-[10px] text-gray-400">Admin Console</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => {
                navigate(n.id);
                setMobileNav(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                page === n.id
                  ? n.danger
                    ? "bg-red-600 text-white"
                    : "bg-green-600 text-white"
                  : "text-gray-300 hover:bg-gray-800"
              }`}
            >
              <span className="text-base">{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-gray-800 space-y-2">
          <div className="text-xs text-gray-400 truncate">
            Signed in as{" "}
            <span className="text-green-400 font-semibold">{adminUsername}</span>
          </div>
          <button
            onClick={onLogout}
            className="w-full py-2 rounded-lg bg-gray-800 hover:bg-red-600 text-sm transition text-gray-300 hover:text-white"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {mobileNav && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileNav(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 flex items-center gap-4 sticky top-0 z-10">
          <button
            onClick={() => setMobileNav(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-gray-900 capitalize">
              {NAV.find((n) => n.id === page)?.label}
            </h1>
            <p className="text-[10px] text-gray-500">
              Real-time admin control · All actions logged
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="hidden sm:flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  system.shutdown
                    ? "bg-red-500"
                    : system.maintenance
                    ? "bg-amber-500"
                    : "bg-green-500"
                } animate-pulse`}
              />
              <span className="text-gray-600">
                {system.shutdown
                  ? "SHUTDOWN"
                  : system.maintenance
                  ? "MAINT"
                  : "LIVE"}
              </span>
            </div>
            <span className="hidden sm:inline text-gray-400">
              {stats.users} users · {stats.messages} msgs
            </span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
