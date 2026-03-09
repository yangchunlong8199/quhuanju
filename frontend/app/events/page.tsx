"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getEvents, type Event } from "@/lib/events-api";

const TYPE_LABELS: Record<string, string> = {
  music_festival: "音乐节",
  sports_event: "体育赛事",
  exhibition: "展览",
};

export default function EventsPage() {
  const [items, setItems] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEvents()
      .then((r) => setItems(r.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">热门活动</h1>
      {loading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-700" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-zinc-300 py-12 text-center text-zinc-500 dark:border-zinc-600 dark:text-zinc-400">
          暂无活动
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {items.map((e) => (
            <Link
              key={e.id}
              href={`/events/${e.id}`}
              className="overflow-hidden rounded-xl border border-zinc-200 bg-white transition-shadow hover:shadow-md dark:border-zinc-700 dark:bg-zinc-800"
            >
              <div className="aspect-video bg-zinc-200 dark:bg-zinc-700">
                {e.coverImageUrl ? (
                  <img src={e.coverImageUrl} alt={e.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-zinc-400">
                    暂无图片
                  </div>
                )}
              </div>
              <div className="p-4">
                <span className="text-xs text-[#4A90E2]">
                  {TYPE_LABELS[e.eventType || ""] || e.eventType}
                </span>
                <h2 className="mt-1 font-medium text-zinc-900 dark:text-zinc-50">{e.title}</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  {e.startDate} ~ {e.endDate} · {e.city || ""}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
