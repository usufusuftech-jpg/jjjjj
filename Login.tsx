import { useState } from "react";

const CATEGORIES: { name: string; emojis: string[] }[] = [
  {
    name: "Smileys",
    emojis: [
      "😀","😃","😄","😁","😆","😅","🤣","😂","🙂","🙃","😉","😊","😇","🥰","😍","🤩",
      "😘","😗","😚","😙","😋","😛","😜","🤪","😝","🤑","🤗","🤭","🤫","🤔","🤐","🤨",
      "😐","😑","😶","😏","😒","🙄","😬","🤥","😌","😔","😪","🤤","😴","😷","🤒","🤕",
      "🥳","🥺","😢","😭","😤","😠","😡","🤬","😈","👿","💀","☠️","💩","🤡","👹","👺",
    ],
  },
  {
    name: "Hearts",
    emojis: ["❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💔","❣️","💕","💞","💓","💗","💖","💘","💝","💟","♥️"],
  },
  {
    name: "Gestures",
    emojis: ["👍","👎","👌","🤌","🤏","✌️","🤞","🤟","🤘","🤙","👈","👉","👆","🖕","👇","☝️","👋","🤚","🖐️","✋","🖖","👏","🙌","🤲","🤝","🙏","💪","🦾","🦵","🦶","👂","🦻","👃","🧠","👀","👁️","👅","👄"],
  },
  {
    name: "Objects",
    emojis: ["🎉","🎊","🎁","🎈","🎂","🍰","🧁","🍕","🍔","🍟","🌭","🍿","🍩","🍪","☕","🍵","🍺","🍷","🥤","🍾","🎮","🎯","🎲","🎸","🎹","🎺","🎻","🥁","📱","💻","⌚","📷","📸","🎥","📺","🔥","⚡","✨","💫","🌟"],
  },
  {
    name: "Nature",
    emojis: ["🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼","🐨","🐯","🦁","🐮","🐷","🐸","🐵","🐔","🐧","🐦","🦆","🦅","🦉","🦇","🐺","🐗","🐴","🦄","🐝","🐛","🦋","🐌","🌸","🌹","🌺","🌻","🌼","🌷","🌱","🌲","🌳","🍀","🌈","☀️","🌙","⭐","⛅","🌧️","⚡","❄️","🌊"],
  },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onPick: (emoji: string) => void;
}

export default function EmojiPicker({ open, onClose, onPick }: Props) {
  const [cat, setCat] = useState(0);
  const [query, setQuery] = useState("");

  if (!open) return null;

  const filtered = CATEGORIES[cat].emojis.filter((e) =>
    !query || e.includes(query)
  );

  return (
    <div className="absolute bottom-16 right-0 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-20">
      <div className="flex items-center justify-between p-3 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700">Emojis</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-lg">
          ✕
        </button>
      </div>
      <div className="flex gap-1 p-2 border-b border-gray-100 bg-gray-50 overflow-x-auto">
        {CATEGORIES.map((c, i) => (
          <button
            key={c.name}
            onClick={() => setCat(i)}
            className={`px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap ${
              cat === i ? "bg-green-600 text-white" : "text-gray-600 hover:bg-gray-200"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="p-2 max-h-64 overflow-y-auto">
        <div className="grid grid-cols-8 gap-1">
          {filtered.map((e, i) => (
            <button
              key={`${e}-${i}`}
              onClick={() => {
                onPick(e);
                onClose();
              }}
              className="h-9 w-9 flex items-center justify-center text-xl hover:bg-green-50 rounded-lg transition"
            >
              {e}
            </button>
          ))}
        </div>
      </div>
      <div className="p-2 border-t border-gray-100 bg-gray-50">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search emoji..."
          className="w-full px-2 py-1 text-xs rounded-lg border border-gray-200 focus:border-green-500 focus:outline-none"
        />
      </div>
    </div>
  );
}
