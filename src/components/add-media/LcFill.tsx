"use client";
import { useState } from "react";
import { toast } from "../Toast";
import CandidatePicker from "./CandidatePicker";
import type { LubimyczytacData } from "@/app/api/scrape/lubimyczytac/route";
import type { LcCandidate } from "@/lib/lubimyczytac-search";

/** lubimyczytac.pl link or title input; a title shows the search hits to pick from. */
export default function LcFill({ onData, placeholder, buttonLabel = "Pobierz" }: {
  onData: (data: LubimyczytacData) => void;
  placeholder: string;
  buttonLabel?: string;
}) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [candidates, setCandidates] = useState<LcCandidate[] | null>(null);

  const fetchLc = async (input: string) => {
    if (!input.trim()) return;
    setLoading(true);
    setCandidates(null);
    try {
      const res = await fetch("/api/scrape/lubimyczytac", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: input.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error ?? "Błąd scrapowania", "error"); return; }
      if (data.candidates) { setCandidates(data.candidates); return; }
      onData(data as LubimyczytacData);
      toast("Dane pobrane ✓", "success");
    } catch {
      toast("Błąd połączenia", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !loading && fetchLc(value)}
          placeholder={placeholder}
          className="input flex-1 px-3 py-1.5 text-xs"
        />
        <button
          type="button"
          onClick={() => fetchLc(value)}
          disabled={loading || !value.trim()}
          className="shrink-0 bg-orange-500 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-orange-600 disabled:opacity-50"
        >
          {loading ? "⏳" : buttonLabel}
        </button>
      </div>
      {candidates && (
        <CandidatePicker
          options={candidates.map((c) => ({ key: c.url, label: c.title, sub: c.author ?? undefined, img: c.cover_url }))}
          onPick={fetchLc}
          onCancel={() => setCandidates(null)}
        />
      )}
    </div>
  );
}
