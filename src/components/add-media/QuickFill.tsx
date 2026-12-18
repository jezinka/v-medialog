"use client";
import { useState } from "react";
import { toast } from "../Toast";
import type { MediaForm } from "./CreateMediaForm";
import type { TmdbCandidate } from "@/lib/tmdb";
import type { TmdbInfoResult } from "@/app/api/tmdb/info/route";
import CandidatePicker from "./CandidatePicker";
import LcFill from "./LcFill";

type TmdbType = "movie" | "series";
type TypedCandidate = TmdbCandidate & { type: TmdbType };

/** Fills the new-media form from a lubimyczytac.pl or TMDB link / title. */
export default function QuickFill({ onFilled }: {
  onFilled: (update: (f: MediaForm) => MediaForm, source: "lubimyczytac" | "tmdb") => void;
}) {
  const [tmdbUrl, setTmdbUrl] = useState("");
  const [tmdbLoading, setTmdbLoading] = useState(false);
  const [tmdbCandidates, setTmdbCandidates] = useState<TypedCandidate[] | null>(null);

  const fetchTmdbDetails = async (tmdbId: number, type: TmdbType) => {
    setTmdbLoading(true);
    setTmdbCandidates(null);
    try {
      const res = await fetch(`/api/tmdb/info?tmdb_id=${tmdbId}&type=${type}`);
      const data = await res.json() as TmdbInfoResult & { error?: string };
      if (!res.ok) { toast(data.error ?? "Błąd TMDB", "error"); return; }
      onFilled((f) => ({
        ...f,
        title: data.title || f.title,
        original_title: data.original_title || f.original_title,
        author: data.director || f.author,
        cover_url: data.poster_url || f.cover_url,
        description: data.overview || f.description,
        media_type: type,
        tmdb_id: String(tmdbId),
      }), "tmdb");
      toast("Dane pobrane ✓", "success");
    } catch {
      toast("Błąd połączenia z TMDB", "error");
    } finally {
      setTmdbLoading(false);
    }
  };

  const handleTmdbFetch = async () => {
    const value = tmdbUrl.trim();
    if (!value) return;

    const match = value.match(/themoviedb\.org\/(movie|tv)\/(\d+)/);
    if (match) return fetchTmdbDetails(Number(match[2]), match[1] === "movie" ? "movie" : "series");

    setTmdbLoading(true);
    setTmdbCandidates(null);
    try {
      // Search series and movies at once; the info route answers with candidates or, for a single hit, its details
      const found = await Promise.allSettled((["series", "movie"] as const).map(async (type): Promise<TypedCandidate[]> => {
        const res = await fetch(`/api/tmdb/info?title=${encodeURIComponent(value)}&type=${type}`);
        const data = await res.json() as TmdbInfoResult & { candidates?: TmdbCandidate[]; error?: string };
        if (res.status === 404) return [];
        if (!res.ok) throw new Error(data.error ?? "Błąd TMDB");
        if (data.candidates) return data.candidates.map((c) => ({ ...c, type }));
        return [{
          tmdb_id: data.tmdb_id,
          name: data.title,
          first_air_date: data.first_air_date ?? data.release_date ?? "",
          poster_path: data.poster_url,
          type,
        }];
      }));
      // One failed search (e.g. a timeout) still shows what the other found
      const all = found.flatMap((r) => r.status === "fulfilled" ? r.value : []);
      const failed = found.find((r): r is PromiseRejectedResult => r.status === "rejected");
      if (!all.length) {
        toast(failed ? (failed.reason as Error).message || "Błąd połączenia z TMDB" : `Nie znaleziono "${value}"`, "error");
        return;
      }
      if (all.length === 1) return await fetchTmdbDetails(all[0].tmdb_id, all[0].type);
      setTmdbCandidates(all);
    } catch (e) {
      toast((e as Error).message || "Błąd połączenia z TMDB", "error");
    } finally {
      setTmdbLoading(false);
    }
  };

  return (
    <>
      {/* lubimyczytac.pl quick-fill */}
      <div className="pt-1 border-t border-gray-100">
        <p className="text-[11px] text-gray-400 mb-1.5">Uzupełnij z lubimyczytac.pl (link lub tytuł)</p>
        <LcFill
          placeholder="np. Wiedźmin lub https://lubimyczytac.pl/ksiazka/..."
          onData={(data) => onFilled((f) => ({
            ...f,
            title: data.title || f.title,
            original_title: data.original_title || f.original_title,
            author: data.author || f.author,
            cover_url: data.cover_url || f.cover_url,
            description: data.description || f.description,
            media_type: "book",
          }), "lubimyczytac")}
        />
      </div>
      {/* TMDB quick-fill */}
      <div className="pt-1 border-t border-gray-100">
        <p className="text-[11px] text-gray-400 mb-1.5">Uzupełnij z TMDB (link lub tytuł)</p>
        <div className="flex gap-2">
          <input
            type="text"
            value={tmdbUrl}
            onChange={(e) => setTmdbUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !tmdbLoading && handleTmdbFetch()}
            placeholder="np. Inception lub https://www.themoviedb.org/movie/..."
            className="input flex-1 px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={handleTmdbFetch}
            disabled={tmdbLoading || !tmdbUrl.trim()}
            className="shrink-0 bg-teal-600 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-teal-700 disabled:opacity-50"
          >
            {tmdbLoading ? "⏳" : "Pobierz"}
          </button>
        </div>
        {tmdbCandidates && (
          <CandidatePicker
            options={tmdbCandidates.map((c) => ({
              key: `${c.type}:${c.tmdb_id}`,
              label: c.name,
              sub: [c.type === "series" ? "Serial" : "Film", c.first_air_date.slice(0, 4)].filter(Boolean).join(" · "),
              img: c.poster_path,
            }))}
            onPick={(key) => {
              const c = tmdbCandidates.find((x) => `${x.type}:${x.tmdb_id}` === key);
              if (c) fetchTmdbDetails(c.tmdb_id, c.type);
            }}
            onCancel={() => setTmdbCandidates(null)}
          />
        )}
      </div>
    </>
  );
}
