import { useEffect, useState, useCallback } from "react";
import type { User, Message } from "../types";
import * as store from "./memoryStore";
import { subscribe } from "./broadcast";

/** Subscribe to reactive store changes. Re-renders on any relevant change. */
export function useStore() {
  const [, setTick] = useState(0);
  const bump = useCallback(() => setTick((t) => (t + 1) % 1_000_000), []);
  useEffect(() => {
    const unsub = subscribe(() => bump());
    const id = window.setInterval(bump, 1500); // heartbeat for timestamps
    return () => {
      unsub();
      window.clearInterval(id);
    };
  }, [bump]);
  return store;
}

function readSession(): { user: User | null; token: string | null } {
  if (typeof window === "undefined") return { user: null, token: null };
  const tok = sessionStorage.getItem("cc_token");
  if (!tok) return { user: null, token: null };
  const u = store.validateSession(tok);
  if (!u) {
    sessionStorage.removeItem("cc_token");
    return { user: null, token: null };
  }
  return { user: u, token: tok };
}

export function useSession(): {
  user: User | null;
  token: string | null;
  login: (email: string, name: string, picture: string) => void;
  logout: () => void;
} {
  const [session, setSession] = useState<{ user: User | null; token: string | null }>(
    readSession
  );

  // Re-check session periodically (e.g. if banned mid-session)
  useEffect(() => {
    const id = window.setInterval(() => {
      const current = readSession();
      setSession((prev) => {
        if (prev.user?.uid !== current.user?.uid || prev.token !== current.token) {
          return current;
        }
        return prev;
      });
    }, 2000);
    return () => window.clearInterval(id);
  }, []);

  const login = useCallback((email: string, name: string, picture: string) => {
    const u = store.createUser({
      uid: store.uid(),
      email,
      name,
      picture,
      role: "user",
    });
    const s = store.createSession(u.uid);
    sessionStorage.setItem("cc_token", s.token);
    setSession({ user: u, token: s.token });
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem("cc_token");
    if (session.user) {
      const u = store.getUser(session.user.uid);
      if (u) u.status = "offline";
    }
    setSession({ user: null, token: null });
  }, [session.user]);

  return { user: session.user, token: session.token, login, logout };
}

export function useAdminSession(): {
  isAdmin: boolean;
  token: string | null;
  setToken: (t: string) => void;
  clear: () => void;
} {
  const [token, setTokenState] = useState<string | null>(() =>
    typeof window === "undefined" ? null : sessionStorage.getItem("cc_admin")
  );
  const isAdmin = token ? !!store.validateAdmin(token) : false;
  const setToken = (t: string) => {
    sessionStorage.setItem("cc_admin", t);
    setTokenState(t);
  };
  const clear = () => {
    if (token) store.logoutAdmin(token);
    sessionStorage.removeItem("cc_admin");
    setTokenState(null);
  };
  return { isAdmin, token, setToken, clear };
}

export function useMessages(roomId: string): Message[] {
  useStore();
  return store.getRoomMessages(roomId);
}

export function useRooms() {
  useStore();
  return store.getAllRooms();
}

export function useUsers() {
  useStore();
  return store.getAllUsers();
}
