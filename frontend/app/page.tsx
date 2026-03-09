"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getListings, type Listing } from "@/lib/listings-api";

function SearchBar() {
  const router = useRouter();
  const [city, setCity] = useState("");
  const [checkin, setCheckin] = useState("");
  const [checkout, setCheckout] = useState("");
  const [guests, setGuests] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (city.trim()) q.set("city", city.trim());
    if (checkin) q.set("checkin", checkin);
    if (checkout) q.set("checkout", checkout);
    if (parseInt(guests, 10) > 0) q.set("guests", guests);
    router.push(`/listings${q.toString() ? `?${q.toString()}` : ""}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="flex w-full max-w-3xl flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 sm:flex-row sm:items-center"
    >
      <input
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="想去哪里？"
        className="flex-1 rounded-lg border border-zinc-200 px-4 py-2.5 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
      />
      <input
        type="date"
        value={checkin}
        onChange={(e) => setCheckin(e.target.value)}
        className="rounded-lg border border-zinc-200 px-4 py-2.5 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
      />
      <input
        type="date"
        value={checkout}
        onChange={(e) => setCheckout(e.target.value)}
        className="rounded-lg border border-zinc-200 px-4 py-2.5 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
      />
      <input
        type="number"
        min={1}
        value={guests}
        onChange={(e) => setGuests(e.target.value)}
        placeholder="人数"
        className="w-20 rounded-lg border border-zinc-200 px-4 py-2.5 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
      />
      <button
        type="submit"
        className="rounded-lg bg-[#4A90E2] px-6 py-2.5 font-medium text-white hover:bg-[#3a7bc8]"
      >
        搜索
      </button>
    </form>
  );
}

function ListingCard({ l }: { l: Listing }) {
  return (
    <Link
      href={`/listings/${l.id}`}
      className="overflow-hidden rounded-xl border border-zinc-200 bg-white transition-shadow hover:shadow-md dark:border-zinc-700 dark:bg-zinc-800"
    >
      <div className="aspect-[4/3] bg-zinc-200 dark:bg-zinc-700">
        {l.coverImageUrl ? (
          <img src={l.coverImageUrl} alt={l.title} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-zinc-400">暂无图片</div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-medium text-zinc-900 dark:text-zinc-50 line-clamp-1">{l.title}</h3>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {l.city}
          {l.district ? ` · ${l.district}` : ""}
        </p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
          {l.bedroomCount} 卧 · {l.maxGuests} 人
        </p>
      </div>
    </Link>
  );
}

export default function Home() {
  const [data, setData] = useState<{ items: Listing[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getListings({ limit: 6, sort: "view_count" })
      .then(setData)
      .catch(() => setData({ items: [] }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-1 flex-col">
      <section className="flex flex-col items-center py-12">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          发现兴趣，交换旅行
        </h1>
        <p className="mt-4 max-w-xl text-center text-lg text-zinc-600 dark:text-zinc-400">
          基于兴趣活动发现附近换房机会，让旅行更有意义
        </p>
        <div className="mt-10 flex w-full justify-center">
          <SearchBar />
        </div>
        <div className="mt-8 flex gap-4">
          <Link
            href="/listings"
            className="rounded-full border border-zinc-300 px-6 py-2 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            浏览全部
          </Link>
          <Link
            href="/events"
            className="rounded-full border border-zinc-300 px-6 py-2 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            热门活动
          </Link>
        </div>
      </section>

      <section className="border-t border-zinc-200 py-12 dark:border-zinc-800">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">推荐房源</h2>
          <Link href="/listings" className="text-sm text-[#4A90E2] hover:underline">
            查看全部
          </Link>
        </div>
        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="aspect-[4/3] animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-700"
              />
            ))}
          </div>
        ) : data && data.items.length > 0 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.slice(0, 6).map((l) => (
              <ListingCard key={l.id} l={l} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-zinc-300 py-12 text-center text-zinc-500 dark:border-zinc-600 dark:text-zinc-400">
            暂无推荐房源，
            <Link href="/listings/new" className="text-[#4A90E2] hover:underline">
              发布第一个
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
