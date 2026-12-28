"use client";
import { useState } from "react";
import { toast } from "../Toast";
import { formatDate } from "@/lib/utils";
import { addPodcastSessions } from "@/lib/session-actions";
import type { SessionApiRow } from "./types";

type Episode = { title: string; date: string };

/** Episodes from an Apple Podcasts URL, importable as sessions on their release dates. */
export default function PodcastEpisodesPanel({ mediaId, sessions, onImported }: {
  mediaId: number;
  sessions: SessionApiRow[];
  onImported: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  // Logged by title, or as an untitled session on the release date (imports used to add only dates)
  const titles = new Set(sessions.map((s) => s.episode_title));
  const untitledDays = new Set(sessions.filter((s) => !s.episode_title).map((s) => s.start_date));
  const isLogged = (e: Episode) => titles.has(e.title) || untitledDays.has(e.date);
  const newEpisodes = episodes.filter((e) => !isLogged(e));

  const fetchEpisodes = async () => {
    setLoading(true);
    setError(null);
    setEpisodes([]);
    try {
      const res = await fetch(`/api/podcast/episodes?url=${encodeURIComponent(url)}`);
      const data = await res.json() as { episodes?: Episode[]; error?: string };
      if (!res.ok || data.error) { setError(data.error ?? "Błąd"); return; }
      setEpisodes(data.episodes ?? []);
    } catch {
      setError("Błąd sieci");
    } finally {
      setLoading(false);
    }
  };

  const importEpisodes = async (list: Episode[]) => {
    setImporting(true);
    try {
      const added = await addPodcastSessions(mediaId, list);
      toast(`Dodano ${added} z ${list.length} odcinków`, added === list.length ? "success" : "error");
      await onImported();
    } catch {
      toast("Błąd dodawania odcinków", "error");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          onClick={() => setOpen((v) => !v)}
          className={`text-xs flex items-center gap-1 px-2 py-1 rounded border transition-colors ${
            open
              ? "border-cyan-400 bg-cyan-50 text-cyan-700"
              : "border-gray-200 text-gray-500 hover:text-gray-700 hover:bg-gray-50"
          }`}
        >
          🎙️ {open ? "Ukryj odcinki" : "Odcinki z Apple Podcasts"}
        </button>
      </div>

      {open && (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border-b border-gray-100">
            <input
              type="url"
              placeholder="https://podcasts.apple.com/…"
              aria-label="Link do podcastu w Apple Podcasts"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && url) void fetchEpisodes(); }}
              className="input flex-1 text-xs px-2 py-1"
            />
            <button
              onClick={() => void fetchEpisodes()}
              disabled={!url || loading}
              className="text-xs px-3 py-1 bg-cyan-600 text-white rounded hover:bg-cyan-700 disabled:opacity-40"
            >
              {loading ? "⏳" : "Pobierz"}
            </button>
            {newEpisodes.length > 0 && (
              <button
                onClick={() => void importEpisodes(newEpisodes)}
                disabled={importing}
                className="text-xs px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-40"
              >
                + Dodaj wszystkie nowe ({newEpisodes.length})
              </button>
            )}
          </div>

          {error && <p className="px-3 py-2 text-xs text-red-500">{error}</p>}

          {episodes.length > 0 && (
            <div className="p-3">
              <p className="text-[10px] text-gray-400 mb-2">
                {episodes.length} odcinków · {newEpisodes.length} nowych · kliknięcie dodaje odcinek z datą premiery
              </p>
              <ul className="max-h-80 overflow-y-auto space-y-0.5">
                {episodes.map((e, i) => (
                  <li key={i}>
                    <button
                      onClick={() => void importEpisodes([e])}
                      disabled={isLogged(e) || importing}
                      className="w-full flex gap-2 text-left text-xs px-2 py-1 rounded text-gray-700 hover:bg-cyan-50 disabled:text-gray-400 disabled:hover:bg-transparent"
                    >
                      <span className="shrink-0 tabular-nums">{formatDate(e.date)}</span>
                      <span className="flex-1 truncate" title={e.title}>{e.title}</span>
                      {isLogged(e) && <span className="shrink-0 text-green-700">✓ dodany</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
