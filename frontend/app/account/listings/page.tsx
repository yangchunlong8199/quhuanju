"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { getMyListings, deleteListing, type Listing } from "@/lib/listings-api";

export default function AccountListingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    getMyListings(token)
      .then((res) => setListings(res.items))
      .catch(() => setListings([]))
      .finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async (id: number) => {
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    if (!confirm("确定要删除此房源吗？")) return;
    setDeletingId(id);
    try {
      await deleteListing(token, id);
      setListings((prev) => prev.filter((l) => l.id !== id));
    } catch {
      alert("删除失败");
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <Link href="/account" className="text-sm text-[#4A90E2] hover:underline">
        ← 返回个人中心
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">我的房源</h1>
      <Link
        href="/listings/new"
        className="mt-4 inline-block rounded-lg bg-[#4A90E2] px-4 py-2 text-sm font-medium text-white hover:bg-[#3a7bc8]"
      >
        发布新房源
      </Link>

      {loading ? (
        <div className="mt-6 h-32 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-700" />
      ) : listings.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-zinc-300 py-12 text-center text-zinc-500 dark:border-zinc-600 dark:text-zinc-400">
          还没有发布房源
          <Link href="/listings/new" className="ml-2 text-[#4A90E2] hover:underline">
            去发布
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {listings.map((listing) => (
            <div
              key={listing.id}
              className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-800 sm:flex-row"
            >
              <Link
                href={`/listings/${listing.id}`}
                className="block aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-zinc-200 sm:w-48 dark:bg-zinc-700"
              >
                {listing.coverImageUrl ? (
                  <img
                    src={listing.coverImageUrl}
                    alt={listing.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-zinc-400 text-sm">
                    暂无图片
                  </div>
                )}
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <Link
                    href={`/listings/${listing.id}`}
                    className="font-medium text-zinc-900 hover:text-[#4A90E2] dark:text-zinc-50"
                  >
                    {listing.title}
                  </Link>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    {listing.city}
                    {listing.district ? ` · ${listing.district}` : ""}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                    {listing.bedroomCount} 卧 · {listing.maxGuests} 人
                    {!listing.isAvailable && <span className="ml-2 text-amber-600">已下线</span>}
                  </p>
                </div>
                <div className="mt-2 flex gap-2">
                  <Link
                    href={`/listings/${listing.id}/edit`}
                    className="rounded border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-700"
                  >
                    编辑
                  </Link>
                  <button
                    onClick={() => handleDelete(listing.id)}
                    disabled={deletingId === listing.id}
                    className="rounded border border-red-200 px-3 py-1 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    {deletingId === listing.id ? "删除中…" : "删除"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
