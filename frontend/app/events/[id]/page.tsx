"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getEvent, getEventListings, type Event } from "@/lib/events-api";
import type { Listing } from "@/lib/listings-api";

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? parseInt(params.id, 10) : NaN;
  const [event, setEvent] = useState<Event | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isNaN(id)) router.replace("/events");
  }, [id, router]);

  useEffect(() => {
    if (isNaN(id)) return;
    Promise.all([getEvent(id), getEventListings(id)])
      .then(([e, r]) => {
        setEvent(e);
        setListings(r.items);
      })
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (isNaN(id)) return null;
  if (loading) return <div className="mx-auto max-w-4xl px-4 py-8">加载中…</div>;
  if (!event)
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 text-center">
        <p className="text-zinc-500">活动不存在</p>
        <Link href="/events" className="mt-4 block text-[#4A90E2] hover:underline">
          返回列表
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <Link href="/events" className="text-sm text-[#4A90E2] hover:underline">
        ← 返回活动
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">{event.title}</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        {event.startDate} ~ {event.endDate} · {event.venueName || event.city || ""}
      </p>
      {event.description && (
        <p className="mt-4 text-zinc-700 dark:text-zinc-300">{event.description}</p>
      )}

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">附近房源</h2>
        {listings.length === 0 ? (
          <p className="mt-2 text-zinc-500">该城市暂无可换房源</p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((l) => (
              <Link
                key={l.id}
                href={`/listings/${l.id}`}
                className="overflow-hidden rounded-xl border border-zinc-200 transition-shadow hover:shadow-md dark:border-zinc-700 dark:bg-zinc-800"
              >
                <div className="aspect-[4/3] bg-zinc-200 dark:bg-zinc-700">
                  {l.coverImageUrl ? (
                    <img
                      src={l.coverImageUrl}
                      alt={l.title}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="p-4">
                  <p className="font-medium text-zinc-900 dark:text-zinc-50">{l.title}</p>
                  <p className="text-sm text-zinc-500">
                    {l.city} · {l.bedroomCount} 卧
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
