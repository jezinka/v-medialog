"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import PageContainer from "@/components/PageContainer";
import Statistics from "@/components/Statistics";
import { mapSession } from "@/lib/types";
import { sessionToCalendarItem } from "@/lib/session-items";

const toItem = (raw: unknown) => {
  const s = mapSession(raw);
  return { ...sessionToCalendarItem(s), seasonId: s.seasonId, seasonNumber: s.seasonNumber, universeId: s.universeId, universeName: s.universeName };
};

export default function StatsPage() {
  const router = useRouter();
  const [items, setItems] = useState<ReturnType<typeof toItem>[] | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/sessions?all=1");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: unknown[] = await res.json();
      setItems(data.map(toItem));
    } catch (err) {
      console.error(err);
      setItems([]);
    }
  }, []);

  useEffect(() => {
    void fetchData();
    // Coming back with the browser's back button shows the cached page: refresh it
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) void fetchData();
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [fetchData]);

  return (
    <PageContainer>
      {items == null ? (
        <div className="flex items-center justify-center py-16">
          <div className="spinner" />
        </div>
      ) : (
        <Statistics items={items} onOpen={(id) => router.push(`/media/${id}`)} />
      )}
    </PageContainer>
  );
}
