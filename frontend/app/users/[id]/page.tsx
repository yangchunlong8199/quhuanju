"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getUser, getUserListings, getUserReviews, type UserProfile } from "@/lib/users-api";
import type { Listing } from "@/lib/listings-api";
import type { Review } from "@/lib/reviews-api";

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? parseInt(params.id, 10) : NaN;
  const [user, setUser] = useState<UserProfile | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isNaN(id)) {
      router.replace("/");
      return;
    }
  }, [id, router]);

  useEffect(() => {
    if (isNaN(id)) return;
    Promise.all([
      getUser(id),
      getUserListings(id).then((r) => r.items),
      getUserReviews(id, { limit: 10 }).then((r) => r.items),
    ])
      .then(([u, l, r]) => {
        setUser(u);
        setListings(l);
        setReviews(r);
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (isNaN(id)) return null;
  if (loading) return <div className="mx-auto max-w-4xl px-4 py-8">加载中…</div>;
  if (!user)
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 text-center">
        <p className="text-zinc-500">用户不存在</p>
        <Link href="/" className="mt-4 block text-[#4A90E2] hover:underline">
          返回首页
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-700 dark:bg-zinc-800">
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-700" />
          <div>
            <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
              {user.displayName}
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              信任分 {user.trustScore} · {user.reviewCount} 条评价
            </p>
            {user.interestTags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {user.interestTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-zinc-100 px-3 py-0.5 text-sm dark:bg-zinc-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            {user.bio && <p className="mt-2 text-zinc-600 dark:text-zinc-400">{user.bio}</p>}
          </div>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">TA 的房源</h2>
        {listings.length === 0 ? (
          <p className="mt-2 text-zinc-500">暂无房源</p>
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
                  <p className="text-sm text-zinc-500">{l.city}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">收到的评价</h2>
        {reviews.length === 0 ? (
          <p className="mt-2 text-zinc-500">暂无评价</p>
        ) : (
          <div className="mt-4 space-y-4">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800"
              >
                <div className="flex items-center gap-2">
                  <span className="text-amber-400">{"★".repeat(Math.round(r.overallRating))}</span>
                  <span className="text-sm text-zinc-500">
                    {new Date(r.createdAt).toLocaleDateString("zh-CN")}
                  </span>
                </div>
                {r.content && <p className="mt-2 text-zinc-700 dark:text-zinc-300">{r.content}</p>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
