import { useState, useEffect } from "react";

// Tenor public API (no key required for limited usage; using beta key "AIzaSy..." is optional)
// We use Tenor's anonymous search endpoint. Falls back to curated GIFs if unavailable.
const TENOR_KEY = "AIzaSyAQGvTXwRjTr-Fwt7DZq9k4xOvJdW0YF3g"; // public demo key
const TENOR_URL = "https://tenor.googleapis.com/v2/search";

interface Gif {
  id: string;
  url: string;
  preview: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onPick: (url: string) => void;
}

const FALLBACK_GIFS: Gif[] = [
  { id: "1", url: "https://media.tenor.com/x8v1oNUOmg4AAAAC/rickroll-roll.gif", preview: "https://media.tenor.com/x8v1oNUOmg4AAAAC/rickroll-roll.gif" },
  { id: "2", url: "https://media.tenor.com/0AVbKGY6xH0AAAAM/cat-cute.gif", preview: "https://media.tenor.com/0AVbKGY6xH0AAAAM/cat-cute.gif" },
  { id: "3", url: "https://media.tenor.com/bL1ZVHVvW0QAAAAM/happy-dance.gif", preview: "https://media.tenor.com/bL1ZVHVvW0QAAAAM/happy-dance.gif" },
  { id: "4", url: "https://media.tenor.com/M8r74gIFkYMAAAAM/thumbs-up-ok.gif", preview: "https://media.tenor.com/M8r74gIFkYMAAAAM/thumbs-up-ok.gif" },
  { id: "5", url: "https://media.tenor.com/Ws6Dm1ZW_vMAAAAM/giggle-laugh.gif", preview: "https://media.tenor.com/Ws6Dm1ZW_vMAAAAM/giggle-laugh.gif" },
  { id: "6", url: "https://media.tenor.com/KycXKl11Z9gAAAAM/applause-clap.gif", preview: "https://media.tenor.com/KycXKl11Z9gAAAAM/applause-clap.gif" },
];

export default function GifPicker({ open, onClose, onPick }: Props) {
  const [query, setQuery] = useState("");
  const [gifs, setGifs] = useState<Gif[]>(FALLBACK_GIFS);
  const [loading, setLoading] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query.trim()), 400);
    return () => clearTimeout(id);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    if (!debouncedQuery) {
      setGifs(FALLBACK_GIFS);
      return;
    }
    setLoading(true);
    fetch(
      `${TENOR_URL}?q=${encodeURIComponent(debouncedQuery)}&key=${TENOR_KEY}&client_key=connectchat&limit=24&media_filter=tinygif,gif`
    )
      .then((r) => r.json())
      .then((data) => {
        const results: Gif[] = (data.results || []).map((r: any) => {
          const gif = r.media_formats?.gif?.url || r.media_formats?.tinygif?.url;
          const tiny = r.media_formats?.tinygif?.url || gif;
          return { id: r.id, url: gif, preview: tiny };
        }).filter((g: Gif) => g.url);
        if (results.length > 0) setGifs(results);
        else setGifs(FALLBACK_GIFS);
      })
      .catch(() => setGifs(FALLBACK_GIFS))
      .finally(() => setLoading(false));
  }, [debouncedQuery, open]);

  if (!open) return null;

  return (
    <div className="absolute bottom-16 right-0 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-20">
      <div className="flex items-center justify-between p-3 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700">GIFs</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-lg">
          ✕
        </button>
      </div>
      <div className="p-2 border-b border-gray-100">
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search GIFs..."
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-100"
        />
      </div>
      <div className="p-2 max-h-72 overflow-y-auto bg-gray-50">
        {loading ? (
          <div className="text-center text-xs text-gray-500 py-8">Loading...</div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {gifs.map((g) => (
              <button
                key={g.id}
                onClick={() => {
                  onPick(g.url);
                  onClose();
                }}
                className="relative aspect-video rounded-lg overflow-hidden bg-gray-200 hover:ring-2 hover:ring-green-500 transition"
              >
                <img
                  src={g.preview}
                  alt=""
                  loading="lazy"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="p-2 border-t border-gray-100 bg-white text-center">
        <span className="text-[10px] text-gray-400">Powered by Tenor</span>
      </div>
    </div>
  );
}
