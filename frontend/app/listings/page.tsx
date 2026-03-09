"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getListings, type Listing, type ListingsQuery } from "@/lib/listings-api";

const PROPERTY_OPTIONS = [
  { value: "", label: "全部房型" },
  { value: "apartment", label: "公寓" },
  { value: "house", label: "独栋房屋" },
  { value: "villa", label: "别墅" },
  { value: "loft", label: "Loft" },
];

const ROOM_OPTIONS = [
  { value: "", label: "全部" },
  { value: "entire_home", label: "整套" },
  { value: "private_room", label: "独立房间" },
  { value: "shared_room", label: "合住" },
];

function ListingCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
      <div className="aspect-[4/3] animate-pulse bg-zinc-200 dark:bg-zinc-700" />
      <div className="p-4">
        <div className="h-5 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
        <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      </div>
    </div>
  );
}

function ListingsContent() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<{
    items: Listing[];
    meta: { page: number; limit: number; total: number };
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    city: searchParams.get("city") || "",
    guests: searchParams.get("guests") || "",
    propertyType: searchParams.get("propertyType") || "",
    roomType: searchParams.get("roomType") || "",
    checkin: searchParams.get("checkin") || "",
    checkout: searchParams.get("checkout") || "",
    minBedrooms: searchParams.get("minBedrooms") || "",
    sort: searchParams.get("sort") || "created_at",
    page: parseInt(searchParams.get("page") || "1", 10),
  });

  const updateUrl = useCallback((f: typeof filters) => {
    const q = new URLSearchParams();
    if (f.city) q.set("city", f.city);
    if (f.guests && parseInt(f.guests, 10) > 0) q.set("guests", f.guests);
    if (f.propertyType) q.set("propertyType", f.propertyType);
    if (f.roomType) q.set("roomType", f.roomType);
    if (f.checkin) q.set("checkin", f.checkin);
    if (f.checkout) q.set("checkout", f.checkout);
    if (f.minBedrooms && parseInt(f.minBedrooms, 10) > 0) q.set("minBedrooms", f.minBedrooms);
    if (f.sort && f.sort !== "created_at") q.set("sort", f.sort);
    if (f.page > 1) q.set("page", String(f.page));
    const url = q.toString() ? `?${q.toString()}` : window.location.pathname;
    window.history.replaceState(null, "", url);
  }, []);

  useEffect(() => {
    const q: ListingsQuery = {
      page: filters.page,
      limit: 20,
      sort: filters.sort || "created_at",
    };
    if (filters.city) q.city = filters.city;
    if (filters.guests) {
      const g = parseInt(filters.guests, 10);
      if (g > 0) q.guests = g;
    }
    if (filters.propertyType) q.propertyType = filters.propertyType;
    if (filters.roomType) q.roomType = filters.roomType;
    if (filters.checkin) q.checkin = filters.checkin;
    if (filters.checkout) q.checkout = filters.checkout;
    if (filters.minBedrooms) {
      const m = parseInt(filters.minBedrooms, 10);
      if (m > 0) q.minBedrooms = m;
    }

    setLoading(true);
    getListings(q)
      .then((res) => setData({ items: res.items, meta: res.meta }))
      .catch(() => setData({ items: [], meta: { page: 1, limit: 20, total: 0 } }))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => {
    setFilters((prev) => {
      const next = { ...prev };
      next.city = searchParams.get("city") || "";
      next.guests = searchParams.get("guests") || "";
      next.propertyType = searchParams.get("propertyType") || "";
      next.roomType = searchParams.get("roomType") || "";
      next.checkin = searchParams.get("checkin") || "";
      next.checkout = searchParams.get("checkout") || "";
      next.minBedrooms = searchParams.get("minBedrooms") || "";
      next.sort = searchParams.get("sort") || "created_at";
      next.page = parseInt(searchParams.get("page") || "1", 10);
      return next;
    });
  }, [searchParams]);

  const applyFilter = (key: keyof typeof filters, value: string | number) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key !== "page") next.page = 1;
      updateUrl(next);
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">找房</h1>
        <Link
          href="/listings/new"
          className="shrink-0 rounded-lg bg-[#4A90E2] px-4 py-2 text-sm font-medium text-white hover:bg-[#3a7bc8]"
        >
          发布房源
        </Link>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="w-full shrink-0 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900 lg:w-64">
          <h2 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-zinc-50">筛选</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">城市</label>
              <input
                type="text"
                value={filters.city}
                onChange={(e) => applyFilter("city", e.target.value)}
                placeholder="如：北京"
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">
                入住/退房
              </label>
              <input
                type="date"
                value={filters.checkin}
                onChange={(e) => applyFilter("checkin", e.target.value)}
                className="mb-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              />
              <input
                type="date"
                value={filters.checkout}
                onChange={(e) => applyFilter("checkout", e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">人数</label>
              <input
                type="number"
                min={0}
                value={filters.guests}
                onChange={(e) => applyFilter("guests", e.target.value)}
                placeholder="0 为不限"
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">
                最少卧室
              </label>
              <input
                type="number"
                min={0}
                value={filters.minBedrooms}
                onChange={(e) => applyFilter("minBedrooms", e.target.value)}
                placeholder="0 为不限"
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">房型</label>
              <select
                value={filters.propertyType}
                onChange={(e) => applyFilter("propertyType", e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              >
                {PROPERTY_OPTIONS.map((o) => (
                  <option key={o.value || "all"} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">
                出租类型
              </label>
              <select
                value={filters.roomType}
                onChange={(e) => applyFilter("roomType", e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              >
                {ROOM_OPTIONS.map((o) => (
                  <option key={o.value || "all"} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400">排序</label>
              <select
                value={filters.sort}
                onChange={(e) => applyFilter("sort", e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              >
                <option value="created_at">最新发布</option>
                <option value="view_count">浏览最多</option>
                <option value="updated_at">最近更新</option>
              </select>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </div>
          ) : data && data.items.length > 0 ? (
            <>
              <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
                共 {data.meta.total} 个房源
              </p>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {data.items.map((listing) => (
                  <Link
                    key={listing.id}
                    href={`/listings/${listing.id}`}
                    className="overflow-hidden rounded-xl border border-zinc-200 bg-white transition-shadow hover:shadow-md dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    <div className="aspect-[4/3] bg-zinc-200 dark:bg-zinc-700">
                      {listing.coverImageUrl ? (
                        <img
                          src={listing.coverImageUrl}
                          alt={listing.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-zinc-400">
                          暂无图片
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h2 className="font-medium text-zinc-900 dark:text-zinc-50 line-clamp-1">
                        {listing.title}
                      </h2>
                      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                        {listing.city}
                        {listing.district ? ` · ${listing.district}` : ""}
                      </p>
                      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                        {listing.bedroomCount} 卧 · {listing.bedCount} 床 · 最多 {listing.maxGuests}{" "}
                        人
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
              {data.meta.total > data.meta.limit && (
                <div className="mt-6 flex justify-center gap-2">
                  <button
                    onClick={() => applyFilter("page", filters.page - 1)}
                    disabled={filters.page <= 1}
                    className="rounded-lg border border-zinc-300 px-4 py-2 text-sm disabled:opacity-50 dark:border-zinc-600"
                  >
                    上一页
                  </button>
                  <span className="flex items-center px-4 text-sm text-zinc-600 dark:text-zinc-400">
                    第 {filters.page} 页 / 共 {Math.ceil(data.meta.total / data.meta.limit)} 页
                  </span>
                  <button
                    onClick={() => applyFilter("page", filters.page + 1)}
                    disabled={filters.page >= Math.ceil(data.meta.total / data.meta.limit)}
                    className="rounded-lg border border-zinc-300 px-4 py-2 text-sm disabled:opacity-50 dark:border-zinc-600"
                  >
                    下一页
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-zinc-300 py-16 text-center text-zinc-500 dark:border-zinc-600 dark:text-zinc-400">
              暂无房源
              <Link href="/listings/new" className="ml-2 text-[#4A90E2] hover:underline">
                发布第一个
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <ListingsContent />
    </Suspense>
  );
}
