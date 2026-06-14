import { useEffect, useState } from "react";
import Login from "./components/Login";
import ChatApp from "./components/ChatApp";
import AdminLogin from "./components/admin/AdminLogin";
import AdminLayout, { useAdminPage } from "./components/admin/AdminLayout";
import AdminDashboard from "./components/admin/AdminDashboard";
import AdminUsers from "./components/admin/AdminUsers";
import AdminRooms from "./components/admin/AdminRooms";
import AdminMessages from "./components/admin/AdminMessages";
import AdminSystem from "./components/admin/AdminSystem";
import AdminLogs from "./components/admin/AdminLogs";
import AdminAccessControl from "./components/admin/AdminAccessControl";
import AdminMasterControl from "./components/admin/AdminMasterControl";
import { useSession, useAdminSession } from "./store/hooks";
import * as store from "./store/memoryStore";

/* ------------------------------------------------------------------ */
/*  Detect if the current URL is an admin route                       */
/*  Admin routes: #/admin, #/admin/login, #/admin/dashboard, etc.    */
/* ------------------------------------------------------------------ */
function isAdminRoute(): boolean {
  if (typeof window === "undefined") return false;
  return window.location.hash.startsWith("#/admin");
}

/* ================================================================== */
/*  ROOT COMPONENT                                                    */
/* ================================================================== */
export default function App() {
  const { user, login, logout } = useSession();
  const { isAdmin, token: adminToken, setToken, clear } = useAdminSession();
  const [adminRoute, setAdminRoute] = useState(isAdminRoute());

  // Listen for hash changes
  useEffect(() => {
    const onHash = () => setAdminRoute(isAdminRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Seed initial system log
  useEffect(() => {
    if (store.getLogs().length === 0) {
      store.addLog("info", "system", "ConnectChat v4.0 booted — memory system online");
    }
  }, []);

  /* ---- ADMIN ROUTES ---- */
  if (adminRoute) {
    // Not authenticated → show hidden login
    if (!isAdmin || !adminToken) {
      return <AdminLogin onSuccess={setToken} />;
    }
    // Authenticated → show admin panel with sub-routing
    return (
      <AdminShell
        adminToken={adminToken}
        onLogout={() => {
          clear();
          window.location.hash = "";
          setAdminRoute(false);
        }}
      />
    );
  }

  /* ---- USER ROUTES ---- */
  if (!user) {
    return <Login onLogin={(email, name, picture) => login(email, name, picture)} />;
  }

  return <ChatApp user={user} onLogout={logout} />;
}

/* ================================================================== */
/*  Admin sub-router: renders the correct page based on #/admin/xxx   */
/* ================================================================== */
function AdminShell({
  adminToken,
  onLogout,
}: {
  adminToken: string;
  onLogout: () => void;
}) {
  const session = store.validateAdmin(adminToken);

  // If the admin session is somehow invalid, force logout
  useEffect(() => {
    if (!session) onLogout();
  }, [session, onLogout]);

  if (!session) return null;

  return (
    <AdminLayout adminUsername={session.username} onLogout={onLogout}>
      <AdminPageRouter />
    </AdminLayout>
  );
}

function AdminPageRouter() {
  const { page } = useAdminPage();

  switch (page) {
    case "dashboard":
      return <AdminDashboard />;
    case "users":
      return <AdminUsers />;
    case "rooms":
      return <AdminRooms />;
    case "messages":
      return <AdminMessages />;
    case "system":
      return <AdminSystem />;
    case "logs":
      return <AdminLogs />;
    case "access-control":
      return <AdminAccessControl />;
    case "master-control":
      return <AdminMasterControl />;
    default:
      return <AdminDashboard />;
  }
}
