import { useState, type FormEvent } from "react";
import * as store from "../../store/memoryStore";

interface Props {
  onSuccess: (token: string) => void;
}

export default function AdminLogin({ onSuccess }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const s = store.authenticateAdmin(username.trim(), password);
    if (!s) {
      setError("Access denied.");
      store.addLog("warn", "auth", `Failed admin attempt: "${username.trim()}"`);
      return;
    }
    onSuccess(s.token);
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Lock icon */}
        <div className="text-center mb-6">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-800 shadow-lg mb-3">
            <svg
              className="h-7 w-7 text-gray-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-200">
            Restricted Access
          </h1>
          <p className="text-gray-500 text-xs mt-1">
            Administrator authentication required
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={submit}
          className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4"
        >
          <div>
            <label className="text-xs font-medium text-gray-400">
              Username
            </label>
            <input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:border-gray-500 focus:outline-none text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-400">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-600 focus:border-gray-500 focus:outline-none text-sm"
            />
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-800 text-red-400 text-xs p-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 font-medium transition text-sm border border-gray-700"
          >
            Authenticate
          </button>
        </form>

        <p className="text-center text-[10px] text-gray-600 mt-6">
          ConnectChat v4.0 · System Administration
        </p>
      </div>
    </div>
  );
}
