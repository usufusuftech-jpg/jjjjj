import { useState, type FormEvent } from "react";

interface Props {
  onLogin: (email: string, name: string, picture: string) => void;
}

export default function Login({ onLogin }: Props) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const seedFromName = (n: string) =>
    n
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "CC";

  const makePicture = (n: string) =>
    `https://api.dicebear.com/7.x/initials/svg?seed=${seedFromName(n)}&backgroundColor=16A34A&textColor=ffffff`;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const emailTrim = email.trim();
    const nameTrim = name.trim();

    if (!emailTrim) { setError("Please enter your email."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) { setError("Enter a valid email address."); return; }
    if (!password) { setError("Password is required."); return; }
    if (password.length < 4) { setError("Password must be at least 4 characters."); return; }

    if (mode === "signup") {
      if (!nameTrim) { setError("Please enter your name."); return; }
      if (password !== confirm) { setError("Passwords do not match."); return; }
    }

    setLoading(true);

    // Simulate network delay
    setTimeout(() => {
      onLogin(emailTrim, nameTrim || emailTrim.split("@")[0], makePicture(nameTrim || emailTrim));
      setLoading(false);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-green-600 shadow-lg shadow-green-200 mb-4">
            <svg className="h-9 w-9 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 11h-2v-2h2v2zm0-4h-2V5h2v4z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">ConnectChat</h1>
          <p className="text-gray-500 mt-2 text-sm">
            Private messenger — chat with anyone, securely.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/60 p-6 border border-gray-100">
          {/* Tabs */}
          <div className="flex rounded-xl bg-gray-100 p-1 mb-5">
            <button
              onClick={() => { setMode("signin"); setError(""); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                mode === "signin" ? "bg-white text-green-700 shadow-sm" : "text-gray-500"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode("signup"); setError(""); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                mode === "signup" ? "bg-white text-green-700 shadow-sm" : "text-gray-500"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === "signup" && (
              <div>
                <label className="text-xs font-semibold text-gray-600">Full Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoFocus
                  className="mt-1 w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-100 text-sm"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-gray-600">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoFocus={mode === "signin"}
                className="mt-1 w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-100 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-100 text-sm"
              />
            </div>

            {mode === "signup" && (
              <div>
                <label className="text-xs font-semibold text-gray-600">Confirm Password</label>
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-100 text-sm"
                />
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold transition text-sm"
            >
              {loading ? "Please wait..." : mode === "signin" ? "Sign In" : "Create Account"}
            </button>
          </form>
        </div>

        <p className="text-center text-[10px] text-gray-400 mt-6">
          ConnectChat v4.0 · Private Messenger
        </p>
      </div>
    </div>
  );
}
